import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { safeReturnUrl, saveMagicLinkFlow } from '../../../core/utils/magic-link-flow.util';
import { institutionalEmailValidator } from '../../../core/validators/institutional-email.validator';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, BrandComponent, IconsModule],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  readonly form = this.formBuilder.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(160)]],
    email: ['', [Validators.required, Validators.email, institutionalEmailValidator]],
    accepted: [false, [Validators.requiredTrue]],
  });
  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly error = signal('');

  submit(): void {
    this.submitted.set(true);
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const email = raw.email.trim().toLowerCase();
    this.loading.set(true);

    this.auth
      .requestMagicLink(email)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          saveMagicLinkFlow({
            email,
            returnUrl: safeReturnUrl('/muro'),
            devLink: result.devLink,
            displayName: raw.fullName.trim(),
          });
          void this.router.navigateByUrl('/acceso/enviado');
        },
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(
              error,
              'No pudimos iniciar tu registro. Verifica tu correo e intenta de nuevo.',
            ),
          );
        },
      });
  }
}
