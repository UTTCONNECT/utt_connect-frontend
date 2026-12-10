import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProfilePage } from './profile.page';
import { AuthService } from '../../core/services/auth.service';
import type { UserProfile, UsersMeResponse } from '../../core/models/auth.models';

const profileUser: UserProfile = {
  id: 'user-1',
  email: 'alumno@uttcampus.edu.mx',
  displayName: 'Alumno UTT',
  statusCode: 'active',
  emailVerifiedAt: '2026-01-01T00:00:00.000Z',
  lastLoginAt: '2026-02-01T10:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-02-01T10:00:00.000Z',
};

const profileResponse: UsersMeResponse = {
  user: profileUser,
  roles: ['student'],
  permissions: ['avisos.ver'],
};

function setup(overrides: Partial<Record<string, unknown>> = {}) {
  const auth = {
    getProfile: vi.fn().mockResolvedValue(profileResponse),
    updateDisplayName: vi.fn().mockResolvedValue({ ...profileUser, displayName: 'Ana López' }),
    logout: vi.fn().mockResolvedValue(undefined),
    user: () => ({
      id: profileUser.id,
      email: profileUser.email,
      displayName: profileUser.displayName,
      status: profileUser.statusCode,
      emailVerifiedAt: profileUser.emailVerifiedAt,
    }),
    roles: () => ['student'],
    permissions: () => ['avisos.ver'],
    ...overrides,
  };
  const router = { navigateByUrl: vi.fn().mockResolvedValue(true) };

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [ProfilePage],
    providers: [
      { provide: AuthService, useValue: auth },
      { provide: Router, useValue: router },
    ],
  });

  const fixture = TestBed.createComponent(ProfilePage);
  fixture.detectChanges();
  return { fixture, auth, router };
}

async function render(fixture: ReturnType<typeof setup>['fixture']) {
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('ProfilePage', () => {
  it('carga y muestra los datos del perfil', async () => {
    const { fixture, auth } = setup();
    await render(fixture);

    expect(auth.getProfile).toHaveBeenCalled();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Alumno UTT');
    expect(text).toContain('alumno@uttcampus.edu.mx');
    expect(text).toContain('Estudiante');
    expect(text).toContain('Activa');
    expect(text).toContain('Verificado');
  });

  it('guarda el nuevo nombre y confirma el cambio', async () => {
    const { fixture, auth } = setup();
    await render(fixture);

    const input = fixture.nativeElement.querySelector('#display-name') as HTMLInputElement;
    input.value = 'Ana López';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(auth.updateDisplayName).toHaveBeenCalledWith('Ana López');
    expect(fixture.nativeElement.textContent).toContain('Tu nombre se actualizó correctamente');
    expect(fixture.nativeElement.textContent).toContain('Ana López');
  });

  it('cierra sesión y navega al login', async () => {
    const { fixture, auth, router } = setup();
    await render(fixture);

    const logoutButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((button) => button.textContent?.includes('Cerrar sesión'));
    expect(logoutButton).toBeTruthy();

    logoutButton?.click();
    await fixture.whenStable();

    expect(auth.logout).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login', {
      replaceUrl: true,
    });
  });

  it('muestra un error recuperable si falla la carga', async () => {
    const { fixture } = setup({
      getProfile: vi
        .fn()
        .mockRejectedValue(
          new HttpErrorResponse({ status: 500, statusText: 'Error del servidor' }),
        ),
    });

    await render(fixture);

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Error del servidor');
    expect(text).toContain('Reintentar');
  });
});
