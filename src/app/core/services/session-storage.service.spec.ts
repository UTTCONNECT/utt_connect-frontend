import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import type { AuthUser } from '../models/auth.models';
import {
  PENDING_EMAIL_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  SessionStorageService,
} from './session-storage.service';

const user: AuthUser = {
  id: 'user-1',
  email: 'alumno@uttcampus.edu.mx',
  displayName: 'Alumno UTT',
  status: 'active',
  emailVerifiedAt: '2026-01-01T00:00:00.000Z',
};

function fakeToken(expSecondsFromNow: number): string {
  const payload = btoa(
    JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + expSecondsFromNow }),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `header.${payload}.signature`;
}

function createService(): SessionStorageService {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
  });
  return TestBed.inject(SessionStorageService);
}

describe('SessionStorageService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('inicia sin sesión ni correo pendiente', () => {
    const service = createService();
    expect(service.session()).toBeNull();
    expect(service.token()).toBeNull();
    expect(service.pendingEmail()).toBeNull();
  });

  it('guarda la sesión en memoria y localStorage', () => {
    const service = createService();
    service.saveSession({
      accessToken: fakeToken(3600),
      user,
      roles: ['student'],
      permissions: ['avisos.ver'],
    });

    expect(service.session()?.user).toEqual(user);
    expect(service.token()).not.toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toContain('accessToken');
  });

  it('restaura una sesión válida al crear el servicio', () => {
    const first = createService();
    first.saveSession({
      accessToken: fakeToken(3600),
      user,
      roles: ['student'],
      permissions: [],
    });

    const second = createService();
    expect(second.session()?.user.email).toBe(user.email);
    expect(second.session()?.roles).toEqual(['student']);
  });

  it('descarta sesiones expiradas o corruptas', () => {
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        accessToken: fakeToken(-120),
        user,
        roles: [],
        permissions: [],
      }),
    );
    expect(createService().session()).toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();

    localStorage.setItem(SESSION_STORAGE_KEY, '{no-es-json');
    expect(createService().session()).toBeNull();
  });

  it('actualiza el usuario conservando el token y los permisos', () => {
    const service = createService();
    service.saveSession({
      accessToken: fakeToken(3600),
      user,
      roles: ['student'],
      permissions: ['avisos.ver'],
    });

    service.updateUser({ ...user, displayName: 'Nuevo Nombre' }, ['student'], ['avisos.ver']);

    expect(service.session()?.user.displayName).toBe('Nuevo Nombre');
    expect(service.session()?.permissions).toEqual(['avisos.ver']);
  });

  it('guarda y limpia el correo pendiente del enlace mágico', () => {
    const service = createService();
    service.setPendingEmail('  Alumno@UTTCampus.edu.mx ');
    expect(service.pendingEmail()).toBe('alumno@uttcampus.edu.mx');
    expect(localStorage.getItem(PENDING_EMAIL_STORAGE_KEY)).toBe('alumno@uttcampus.edu.mx');

    service.clearPendingEmail();
    expect(service.pendingEmail()).toBeNull();
    expect(localStorage.getItem(PENDING_EMAIL_STORAGE_KEY)).toBeNull();
  });

  it('limpia la sesión', () => {
    const service = createService();
    service.saveSession({
      accessToken: fakeToken(3600),
      user,
      roles: [],
      permissions: [],
    });

    service.clearSession();

    expect(service.session()).toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
