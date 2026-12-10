import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { safeReturnUrl, saveMagicLinkFlow } from '../../../core/utils/magic-link-flow.util';
import { institutionalEmailValidator } from '../../../core/validators/institutional-email.validator';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, BrandComponent, IconsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(FormBuilder);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email, institutionalEmailValidator]],
  });
  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly error = signal('');

  private readonly returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      void this.router.navigateByUrl(this.returnUrl);
    }
  }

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
            returnUrl: this.returnUrl,
            devLink: result.devLink,
          });
          void this.router.navigateByUrl('/acceso/enviado');
        },
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(error, 'No pudimos enviar el enlace de acceso. Intenta de nuevo.'),
          );
        },
      });
  }
}
