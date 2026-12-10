import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import type {
  AuthSession,
  MeResponse,
  StoredSession,
  UserProfile,
  UsersMeResponse,
} from '../models/auth.models';
import { AuthApiService } from './auth-api.service';
import { AuthService } from './auth.service';
import { FirebaseAuthService } from './firebase-auth.service';
import { SessionStorageService } from './session-storage.service';

const authUser = {
  id: 'user-1',
  email: 'alumno@uttcampus.edu.mx',
  displayName: 'Alumno UTT',
  status: 'active',
  emailVerifiedAt: '2026-01-01T00:00:00.000Z',
};

const authSession: AuthSession = {
  accessToken: 'jwt-token',
  tokenType: 'Bearer',
  expiresIn: '1h',
  user: authUser,
  roles: ['student'],
  permissions: ['avisos.ver'],
};

const profile: UserProfile = {
  id: authUser.id,
  email: authUser.email,
  displayName: authUser.displayName,
  statusCode: 'active',
  emailVerifiedAt: authUser.emailVerifiedAt,
  lastLoginAt: '2026-02-01T10:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-02-01T10:00:00.000Z',
};

function createService() {
  const sessionSignal = signal<StoredSession | null>(null);
  const pendingEmailSignal = signal<string | null>(null);

  const api = {
    requestMagicLink: vi.fn(),
    verify: vi.fn(),
    me: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
  };

  const storage = {
    session: sessionSignal.asReadonly(),
    token: () => sessionSignal()?.accessToken ?? null,
    pendingEmail: pendingEmailSignal.asReadonly(),
    saveSession: vi.fn((session: Omit<StoredSession, 'savedAt'>) => {
      const stored: StoredSession = {
        ...session,
        savedAt: '2026-01-01T00:00:00.000Z',
      };
      sessionSignal.set(stored);
      return stored;
    }),
    updateUser: vi.fn((user, roles, permissions) => {
      const current = sessionSignal();
      if (current) {
        sessionSignal.set({ ...current, user, roles, permissions });
      }
    }),
    clearSession: vi.fn(() => sessionSignal.set(null)),
    setPendingEmail: vi.fn((email: string) => pendingEmailSignal.set(email)),
    clearPendingEmail: vi.fn(() => pendingEmailSignal.set(null)),
  };

  const firebase = {
    signOut: vi.fn().mockResolvedValue(undefined),
  };

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      AuthService,
      { provide: AuthApiService, useValue: api },
      { provide: SessionStorageService, useValue: storage },
      { provide: FirebaseAuthService, useValue: firebase },
    ],
  });

  return {
    service: TestBed.inject(AuthService),
    api,
    storage,
    firebase,
    sessionSignal,
  };
}

describe('AuthService', () => {
  it('solicita el enlace con el correo normalizado y lo recuerda', async () => {
    const { service, api, storage } = createService();
    api.requestMagicLink.mockReturnValue(
      of({ correlationId: 'c1', expiresAt: '2026-01-01T00:15:00.000Z' }),
    );

    const result = await service.requestMagicLink('  Alumno@UTTCampus.edu.mx ');

    expect(api.requestMagicLink).toHaveBeenCalledWith('alumno@uttcampus.edu.mx');
    expect(storage.setPendingEmail).toHaveBeenCalledWith('alumno@uttcampus.edu.mx');
    expect(result.correlationId).toBe('c1');
  });

  it('canjea el ID token y guarda la sesión', async () => {
    const { service, api, storage, sessionSignal } = createService();
    api.verify.mockReturnValue(of(authSession));

    await service.completeMagicLink('firebase-id-token');

    expect(api.verify).toHaveBeenCalledWith('firebase-id-token');
    expect(sessionSignal()?.accessToken).toBe('jwt-token');
    expect(service.isAuthenticated()).toBe(true);
    expect(storage.clearPendingEmail).toHaveBeenCalled();
  });

  it('expone roles, permisos y nombre desde la sesión', async () => {
    const { service, api } = createService();
    api.verify.mockReturnValue(of(authSession));
    await service.completeMagicLink('token');

    expect(service.roles()).toEqual(['student']);
    expect(service.permissions()).toEqual(['avisos.ver']);
    expect(service.displayName()).toBe('Alumno UTT');
    expect(service.hasRole('student')).toBe(true);
    expect(service.hasPermission('avisos.ver')).toBe(true);
    expect(service.hasRole('admin')).toBe(false);
  });

  it('actualiza el usuario local al editar el nombre', async () => {
    const { service, api, storage, sessionSignal } = createService();
    api.verify.mockReturnValue(of(authSession));
    await service.completeMagicLink('token');
    api.updateProfile.mockReturnValue(of({ ...profile, displayName: 'Ana López' }));

    const updated = await service.updateDisplayName('Ana López');

    expect(api.updateProfile).toHaveBeenCalledWith('Ana López');
    expect(sessionSignal()?.user.displayName).toBe('Ana López');
    expect(updated.displayName).toBe('Ana López');
    expect(storage.updateUser).toHaveBeenCalled();
  });

  it('actualiza la sesión desde /auth/me', async () => {
    const { service, api, sessionSignal } = createService();
    api.verify.mockReturnValue(of(authSession));
    await service.completeMagicLink('token');
    const me: MeResponse = {
      user: { ...authUser, displayName: 'Nombre Nuevo' },
      roles: ['student', 'delegate'],
      permissions: ['avisos.ver', 'avisos.publicar'],
    };
    api.me.mockReturnValue(of(me));

    await service.refreshSession();

    expect(sessionSignal()?.user.displayName).toBe('Nombre Nuevo');
    expect(sessionSignal()?.roles).toEqual(['student', 'delegate']);
  });

  it('obtiene el perfil completo desde /users/me', async () => {
    const { service, api } = createService();
    const response: UsersMeResponse = {
      user: profile,
      roles: ['student'],
      permissions: ['avisos.ver'],
    };
    api.getProfile.mockReturnValue(of(response));

    await expect(service.getProfile()).resolves.toEqual(response);
  });

  it('cierra sesión en API y Firebase, y limpia el estado local', async () => {
    const { service, api, storage, firebase } = createService();
    api.verify.mockReturnValue(of(authSession));
    await service.completeMagicLink('token');
    api.logout.mockReturnValue(of(undefined));

    await service.logout();

    expect(api.logout).toHaveBeenCalled();
    expect(firebase.signOut).toHaveBeenCalled();
    expect(storage.clearSession).toHaveBeenCalled();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('limpia la sesión local aunque falle el logout remoto', async () => {
    const { service, api, storage } = createService();
    api.verify.mockReturnValue(of(authSession));
    await service.completeMagicLink('token');
    api.logout.mockReturnValue(throwError(() => new Error('sin red')));

    await service.logout();

    expect(storage.clearSession).toHaveBeenCalled();
    expect(service.isAuthenticated()).toBe(false);
  });
});
