import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SessionStorageService } from '../services/session-storage.service';
import { authInterceptor } from './auth.interceptor';

function setup(token: string | null = 'jwt-token') {
  const storage = {
    token: () => token,
    clearSession: vi.fn(),
  };
  const router = {
    url: '/perfil',
    navigate: vi.fn().mockResolvedValue(true),
  };

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      { provide: PLATFORM_ID, useValue: 'browser' },
      { provide: SessionStorageService, useValue: storage },
      { provide: Router, useValue: router },
    ],
  });

  return {
    http: TestBed.inject(HttpClient),
    controller: TestBed.inject(HttpTestingController),
    storage,
    router,
  };
}

describe('authInterceptor', () => {
  it('adjunta el Bearer a las llamadas de la API', () => {
    const { http, controller } = setup();
    const url = `${environment.apiUrl}/auth/me`;

    http.get(url).subscribe();
    const request = controller.expectOne(url);

    expect(request.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    request.flush({});
    controller.verify();
  });

  it('no adjunta el token a dominios externos', () => {
    const { http, controller } = setup();

    http.get('https://example.com/data').subscribe();
    const request = controller.expectOne('https://example.com/data');

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
    controller.verify();
  });

  it('ante un 401 limpia la sesión y redirige a login', () => {
    const { http, controller, storage, router } = setup();
    const url = `${environment.apiUrl}/users/me`;

    http.get(url).subscribe({ error: () => undefined });
    const request = controller.expectOne(url);
    request.flush({ message: 'No autorizado' }, { status: 401, statusText: 'Unauthorized' });

    expect(storage.clearSession).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/perfil' },
    });
    controller.verify();
  });

  it('no limpia la sesión si falla /auth/verify', () => {
    const { http, controller, storage } = setup();
    const url = `${environment.apiUrl}/auth/verify`;

    http.post(url, { idToken: 'x' }).subscribe({ error: () => undefined });
    const request = controller.expectOne(url);
    request.flush({ message: 'Token inválido' }, { status: 401, statusText: 'Unauthorized' });

    expect(storage.clearSession).not.toHaveBeenCalled();
    controller.verify();
  });

  it('no redirige si ya está en login', () => {
    const { http, controller, router } = setup();
    router.url = '/login?returnUrl=%2Fperfil';
    const url = `${environment.apiUrl}/auth/me`;

    http.get(url).subscribe({ error: () => undefined });
    controller.expectOne(url).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(router.navigate).not.toHaveBeenCalled();
    controller.verify();
  });
});
