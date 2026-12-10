import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthSession } from '../models';
import { AuthService } from './auth.service';

function buildToken(): string {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return `header.${payload}.signature`;
}

const session: AuthSession = {
  accessToken: buildToken(),
  tokenType: 'Bearer',
  expiresIn: '1h',
  user: {
    id: 'user-1',
    email: 'meredith@utt.edu.mx',
    displayName: 'Meredith',
    status: 'active',
    emailVerifiedAt: '2026-01-01T12:00:00.000Z',
  },
  roles: ['departamento'],
  permissions: ['avisos.crear', 'chat.iniciar'],
};

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('solicita un enlace mágico', () => {
    service.requestMagicLink('meredith@utt.edu.mx').subscribe((result) => {
      expect(result.correlationId).toBe('correlation-1');
    });

    const request = http.expectOne(`${environment.apiUrl}/auth/magic-link`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'meredith@utt.edu.mx' });
    request.flush({
      correlationId: 'correlation-1',
      expiresAt: '2026-01-01T12:15:00.000Z',
    });
  });

  it('guarda la sesión al verificar el idToken', () => {
    service.loginWithIdToken('firebase-id-token').subscribe((result) => {
      expect(result.user.email).toBe('meredith@utt.edu.mx');
    });

    const request = http.expectOne(`${environment.apiUrl}/auth/verify`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ idToken: 'firebase-id-token' });
    request.flush(session);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.user()?.displayName).toBe('Meredith');
    expect(service.hasPermission('avisos.crear')).toBe(true);
    expect(service.hasPermission('auditoria.ver')).toBe(false);
    expect(localStorage.getItem('utt-connect.session')).toContain('meredith@utt.edu.mx');
  });

  it('refresca roles y permisos desde /auth/me', () => {
    service.loginWithIdToken('firebase-id-token').subscribe();
    http.expectOne(`${environment.apiUrl}/auth/verify`).flush(session);

    service.refresh().subscribe((authorization) => {
      expect(authorization.permissions).toEqual(['avisos.moderar']);
    });

    const request = http.expectOne(`${environment.apiUrl}/auth/me`);
    expect(request.request.method).toBe('GET');
    request.flush({
      user: session.user,
      roles: ['administrador'],
      permissions: ['avisos.moderar'],
    });

    expect(service.roles()).toEqual(['administrador']);
    expect(service.hasPermission('avisos.moderar')).toBe(true);
  });

  it('limpia la sesión aunque el logout falle en el backend', () => {
    service.loginWithIdToken('firebase-id-token').subscribe();
    http.expectOne(`${environment.apiUrl}/auth/verify`).flush(session);

    service.logout().subscribe();

    const request = http.expectOne(`${environment.apiUrl}/auth/logout`);
    expect(request.request.method).toBe('POST');
    request.flush({ message: 'Sesión ya revocada' }, { status: 500, statusText: 'Server Error' });

    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('utt-connect.session')).toBeNull();
  });
});
