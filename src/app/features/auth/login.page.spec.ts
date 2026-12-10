import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { LoginPage } from './login.page';
import { AuthService } from '../../core/services/auth.service';

function setup(authOverrides: Partial<Record<keyof AuthService, unknown>> = {}) {
  const auth = {
    isAuthenticated: () => false,
    requestMagicLink: vi.fn().mockResolvedValue({
      correlationId: 'corr-1',
      expiresAt: '2026-01-01T00:15:00.000Z',
    }),
    ...authOverrides,
  };

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [LoginPage],
    providers: [
      provideRouter([]),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap({}) } },
      },
      { provide: AuthService, useValue: auth },
    ],
  });

  const fixture = TestBed.createComponent(LoginPage);
  fixture.detectChanges();
  return { fixture, auth };
}

function setEmail(fixture: ReturnType<typeof setup>['fixture'], value: string) {
  const input = fixture.nativeElement.querySelector('#email') as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
}

function submit(fixture: ReturnType<typeof setup>['fixture']) {
  const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
  form.dispatchEvent(new Event('submit'));
}

describe('LoginPage', () => {
  it('muestra el formulario de correo institucional', () => {
    const { fixture } = setup();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Entra con tu correo de la UTT');
    expect(text).toContain('@uttcampus.edu.mx o @utt.edu.mx');
    expect(fixture.nativeElement.querySelector('#email')).toBeTruthy();
  });

  it('valida el dominio antes de llamar a la API', () => {
    const { fixture, auth } = setup();
    setEmail(fixture, 'alguien@gmail.com');

    submit(fixture);
    fixture.detectChanges();

    expect(auth.requestMagicLink).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain(
      'Usa un correo @uttcampus.edu.mx o @utt.edu.mx',
    );
  });

  it('envía el enlace y cambia al estado de confirmación', async () => {
    const { fixture, auth } = setup();
    setEmail(fixture, '  Alumno@UTTCampus.edu.mx ');

    submit(fixture);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(auth.requestMagicLink).toHaveBeenCalledWith('alumno@uttcampus.edu.mx');
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Revisa tu bandeja de entrada');
    expect(text).toContain('alumno@uttcampus.edu.mx');
    fixture.destroy();
  });

  it('muestra el enlace de desarrollo cuando la API lo devuelve', async () => {
    const { fixture } = setup({
      requestMagicLink: vi.fn().mockResolvedValue({
        correlationId: 'corr-1',
        expiresAt: '2026-01-01T00:15:00.000Z',
        devLink: 'https://firebase.example/action?oobCode=abc',
      }),
    });
    setEmail(fixture, 'alumno@utt.edu.mx');

    submit(fixture);
    await fixture.whenStable();
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector(
      'a[href="https://firebase.example/action?oobCode=abc"]',
    ) as HTMLAnchorElement | null;
    expect(link).toBeTruthy();
    fixture.destroy();
  });

  it('muestra el error del backend y permite reintentar', async () => {
    const { fixture } = setup({
      requestMagicLink: vi.fn().mockRejectedValue(new Error('Límite de intentos alcanzado')),
    });
    setEmail(fixture, 'alumno@utt.edu.mx');

    submit(fixture);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Límite de intentos alcanzado');
    expect(fixture.nativeElement.querySelector('#email')).toBeTruthy();
  });
});
