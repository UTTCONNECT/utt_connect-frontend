import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard, guestGuard, safeReturnUrl } from './auth.guard';

const route = {} as ActivatedRouteSnapshot;

function setup(authenticated: boolean) {
  const router = {
    createUrlTree: vi.fn((commands: unknown[], extras: unknown) => ({
      commands,
      extras,
    })),
  };

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      { provide: Router, useValue: router },
      { provide: AuthService, useValue: { isAuthenticated: () => authenticated } },
    ],
  });

  return router;
}

describe('authGuard', () => {
  it('permite el acceso cuando hay sesión', () => {
    setup(true);
    const result = TestBed.runInInjectionContext(() =>
      authGuard(route, { url: '/perfil' } as RouterStateSnapshot),
    );
    expect(result).toBe(true);
  });

  it('redirige a login conservando la ruta solicitada', () => {
    const router = setup(false);
    TestBed.runInInjectionContext(() =>
      authGuard(route, { url: '/perfil' } as RouterStateSnapshot),
    );

    expect(router.createUrlTree).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/perfil' },
    });
  });
});

describe('guestGuard', () => {
  it('permite ver login sin sesión', () => {
    setup(false);
    expect(TestBed.runInInjectionContext(() => guestGuard(route, {} as RouterStateSnapshot))).toBe(
      true,
    );
  });

  it('manda al perfil si ya hay sesión', () => {
    const router = setup(true);
    TestBed.runInInjectionContext(() => guestGuard(route, {} as RouterStateSnapshot));

    expect(router.createUrlTree).toHaveBeenCalledWith(['/perfil']);
  });
});

describe('safeReturnUrl', () => {
  it('acepta rutas internas', () => {
    expect(safeReturnUrl('/perfil')).toBe('/perfil');
    expect(safeReturnUrl(' /perfil?tab=datos ')).toBe('/perfil?tab=datos');
  });

  it('rechaza valores vacíos, externos o protocol-relative', () => {
    expect(safeReturnUrl(null)).toBe('/perfil');
    expect(safeReturnUrl('https://evil.example')).toBe('/perfil');
    expect(safeReturnUrl('//evil.example')).toBe('/perfil');
    expect(safeReturnUrl('')).toBe('/perfil');
  });
});
