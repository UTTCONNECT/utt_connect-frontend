import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MagicLinkResult } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { institutionalEmailValidator } from '../../../core/validators/institutional-email.validator';

const MAGIC_EMAIL_KEY = 'utt-connect.magic-email';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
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
  readonly magicLink = signal<MagicLinkResult | null>(null);

  private readonly returnUrl = this.safeReturnUrl(
    this.route.snapshot.queryParamMap.get('returnUrl'),
  );

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      void this.router.navigateByUrl(this.returnUrl);
    }
  }

  submit(): void {
    this.submitted.set(true);
    this.error.set('');
    this.magicLink.set(null);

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
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem(MAGIC_EMAIL_KEY, email);
            sessionStorage.setItem('utt-connect.return-url', this.returnUrl);
          }
          this.magicLink.set(result);
        },
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(error, 'No pudimos enviar el enlace de acceso. Intenta de nuevo.'),
          );
        },
      });
  }

  private safeReturnUrl(candidate: string | null): string {
    if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//')) {
      return '/muro';
    }

    return candidate;
  }
}
