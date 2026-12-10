import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { safeReturnUrl } from '../../core/guards/auth.guard';
import { AuthService } from '../../core/services/auth.service';
import { describeAllowedEmailDomains, normalizeEmail } from '../../core/utils/email-domain.util';
import { extractApiError } from '../../core/utils/api-error.util';
import { institutionalEmailValidator } from '../../core/validators/institutional-email.validator';

type LoginStep = 'email' | 'sent';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.page.html',
  styleUrl: './login.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage implements OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly allowedDomains = describeAllowedEmailDomains(environment.allowedEmailDomains);
  protected readonly ttlMinutes = environment.magicLinkTtlMinutes;

  protected readonly step = signal<LoginStep>('email');
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly sentTo = signal<string | null>(null);
  protected readonly devLink = signal<string | null>(null);
  protected readonly cooldown = signal(0);

  protected readonly returnUrl = computed(() =>
    safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')),
  );

  protected readonly emailControl = this.fb.control('', {
    validators: [
      Validators.required,
      Validators.email,
      institutionalEmailValidator(environment.allowedEmailDomains),
    ],
  });

  private cooldownTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.emailControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.errorMessage.set(null));

    effect(() => {
      if (
        isPlatformBrowser(this.platformId) &&
        this.auth.isAuthenticated() &&
        this.step() === 'email'
      ) {
        void this.router.navigateByUrl(this.returnUrl());
      }
    });
  }

  ngOnDestroy(): void {
    this.stopCooldown();
  }

  protected get showEmailError(): boolean {
    return this.emailControl.invalid && this.emailControl.touched;
  }

  protected get emailErrorMessage(): string {
    if (this.emailControl.hasError('required')) {
      return 'Escribe tu correo institucional.';
    }
    if (this.emailControl.hasError('institutionalEmail')) {
      return `Usa un correo ${this.allowedDomains}.`;
    }
    if (this.emailControl.hasError('email')) {
      return 'El correo no tiene un formato válido.';
    }
    return 'Revisa tu correo e inténtalo de nuevo.';
  }

  protected async submit(event?: Event): Promise<void> {
    event?.preventDefault();
    if (this.submitting()) {
      return;
    }
    this.errorMessage.set(null);

    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      return;
    }

    const email = normalizeEmail(this.emailControl.value);
    this.submitting.set(true);
    try {
      const response = await this.auth.requestMagicLink(email);
      this.sentTo.set(email);
      this.devLink.set(response.devLink ?? null);
      this.step.set('sent');
      this.startCooldown();
    } catch (error) {
      this.errorMessage.set(
        extractApiError(
          error,
          'No pudimos enviar el enlace. Revisa tu conexión e inténtalo de nuevo.',
        ),
      );
    } finally {
      this.submitting.set(false);
    }
  }

  protected async resend(): Promise<void> {
    if (this.submitting() || this.cooldown() > 0) {
      return;
    }
    const email = this.sentTo();
    if (!email) {
      return;
    }

    this.errorMessage.set(null);
    this.submitting.set(true);
    try {
      const response = await this.auth.requestMagicLink(email);
      this.devLink.set(response.devLink ?? null);
      this.startCooldown();
    } catch (error) {
      this.errorMessage.set(
        extractApiError(error, 'No pudimos reenviar el enlace. Inténtalo de nuevo.'),
      );
    } finally {
      this.submitting.set(false);
    }
  }

  protected useAnotherEmail(): void {
    const previous = this.sentTo();
    this.step.set('email');
    this.sentTo.set(null);
    this.devLink.set(null);
    this.errorMessage.set(null);
    this.emailControl.setValue(previous ?? '');
    this.emailControl.markAsPristine();
    this.emailControl.markAsUntouched();
    this.stopCooldown();
  }

  private startCooldown(seconds = 30): void {
    this.stopCooldown();
    this.cooldown.set(seconds);
    this.cooldownTimer = setInterval(() => {
      const next = this.cooldown() - 1;
      if (next <= 0) {
        this.stopCooldown();
      } else {
        this.cooldown.set(next);
      }
    }, 1000);
  }

  private stopCooldown(): void {
    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
      this.cooldownTimer = null;
    }
    this.cooldown.set(0);
  }
}
