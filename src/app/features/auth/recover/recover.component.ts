import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { saveMagicLinkFlow } from '../../../core/utils/magic-link-flow.util';
import { institutionalEmailValidator } from '../../../core/validators/institutional-email.validator';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';

@Component({
  selector: 'app-recover',
  imports: [ReactiveFormsModule, RouterLink, BrandComponent, IconsModule],
  templateUrl: './recover.component.html',
})
export class RecoverComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, institutionalEmailValidator]],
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

    const email = this.form.controls.email.value.trim().toLowerCase();
    this.loading.set(true);

    this.auth
      .requestMagicLink(email)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          saveMagicLinkFlow({
            email,
            returnUrl: '/muro',
            devLink: result.devLink,
            recovery: true,
          });
          void this.router.navigateByUrl('/acceso/enviado');
        },
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(
              error,
              'No pudimos enviar el enlace de recuperación. Intenta de nuevo.',
            ),
          );
        },
      });
  }
}
