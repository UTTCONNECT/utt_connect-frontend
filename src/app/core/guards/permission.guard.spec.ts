import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { permissionGuard } from './permission.guard';
import { AuthService } from '../services/auth.service';

describe('permissionGuard', () => {
  const auth = { isAuthenticated: vi.fn(), hasPermission: vi.fn() };
  const router = { createUrlTree: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    router.createUrlTree.mockReturnValue('tree');
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('permite el acceso cuando el usuario tiene el permiso', () => {
    auth.isAuthenticated.mockReturnValue(true);
    auth.hasPermission.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() => permissionGuard('avisos.crear')({} as never, {} as never));

    expect(result).toBe(true);
    expect(router.createUrlTree).not.toHaveBeenCalled();
  });

  it('redirige al login si no hay sesión', () => {
    auth.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() => permissionGuard('avisos.crear')({} as never, {} as never));

    expect(result).toBe('tree');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
  });

  it('redirige al muro cuando falta el permiso', () => {
    auth.isAuthenticated.mockReturnValue(true);
    auth.hasPermission.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() => permissionGuard('avisos.crear')({} as never, {} as never));

    expect(result).toBe('tree');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/muro'], {
      queryParams: { denied: '1' },
    });
  });
});
