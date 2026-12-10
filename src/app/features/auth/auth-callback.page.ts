import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { FirebaseAuthService } from '../../core/services/firebase-auth.service';
import { SessionStorageService } from '../../core/services/session-storage.service';
import { extractApiError } from '../../core/utils/api-error.util';
import { describeAllowedEmailDomains, normalizeEmail } from '../../core/utils/email-domain.util';
import { describeFirebaseAuthError } from '../../core/utils/firebase-error.util';
import { institutionalEmailValidator } from '../../core/validators/institutional-email.validator';

type CallbackStatus = 'checking' | 'needs-email' | 'processing' | 'success' | 'error';

@Component({
  selector: 'app-auth-callback-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth-callback.page.html',
  styleUrl: './auth-callback.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthCallbackPage implements OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly firebase = inject(FirebaseAuthService);
  private readonly storage = inject(SessionStorageService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly allowedDomains = describeAllowedEmailDomains(environment.allowedEmailDomains);

  protected readonly status = signal<CallbackStatus>('checking');
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly emailLabel = signal<string | null>(null);

  protected readonly emailControl = this.fb.control(this.storage.pendingEmail() ?? '', {
    validators: [
      Validators.required,
      Validators.email,
      institutionalEmailValidator(environment.allowedEmailDomains),
    ],
  });

  private readonly href =
    isPlatformBrowser(this.platformId) && typeof window !== 'undefined' ? window.location.href : '';
  private redirectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      void this.initialize();
    } else {
      this.status.set('error');
      this.errorMessage.set('Este enlace debe abrirse en el navegador para completar el acceso.');
    }
  }

  ngOnDestroy(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }
  }

  protected get showEmailError(): boolean {
    return this.emailControl.invalid && this.emailControl.touched;
  }

  protected get emailErrorMessage(): string {
    if (this.emailControl.hasError('required')) {
      return 'Escribe el correo con el que solicitaste el enlace.';
    }
    if (this.emailControl.hasError('institutionalEmail')) {
      return `Usa un correo ${this.allowedDomains}.`;
    }
    if (this.emailControl.hasError('email')) {
      return 'El correo no tiene un formato válido.';
    }
    return 'Revisa tu correo e inténtalo de nuevo.';
  }

  protected async submitEmail(): Promise<void> {
    if (this.status() === 'processing') {
      return;
    }
    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      return;
    }
    await this.completeWithEmail(normalizeEmail(this.emailControl.value));
  }

  private async initialize(): Promise<void> {
    if (this.auth.isAuthenticated()) {
      this.status.set('success');
      this.scheduleRedirect();
      return;
    }

    try {
      const isEmailLink = await this.firebase.isSignInWithEmailLink(this.href);
      if (!isEmailLink) {
        this.status.set('error');
        this.errorMessage.set(
          'Este enlace no es válido o ya fue utilizado. Solicita uno nuevo desde la pantalla de inicio de sesión.',
        );
        return;
      }

      const pendingEmail = this.storage.pendingEmail();
      if (pendingEmail) {
        this.emailLabel.set(pendingEmail);
        await this.completeWithEmail(pendingEmail);
      } else {
        this.status.set('needs-email');
      }
    } catch (error) {
      this.status.set('error');
      this.errorMessage.set(describeFirebaseAuthError(error));
    }
  }

  private async completeWithEmail(email: string): Promise<void> {
    this.errorMessage.set(null);
    this.emailLabel.set(email);
    this.status.set('processing');

    try {
      const idToken = await this.firebase.signInWithEmailLink(email, this.href);
      await this.auth.completeMagicLink(idToken);
      this.status.set('success');
      this.scheduleRedirect();
    } catch (error) {
      try {
        await this.firebase.signOut();
      } catch {
        // Sin sesión de Firebase activa: nada que cerrar.
      }

      this.status.set('error');
      this.errorMessage.set(
        error instanceof HttpErrorResponse
          ? extractApiError(error)
          : describeFirebaseAuthError(error),
      );
    }
  }

  private scheduleRedirect(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }
    this.redirectTimer = setTimeout(() => {
      void this.router.navigateByUrl('/perfil', { replaceUrl: true });
    }, 900);
  }
}
