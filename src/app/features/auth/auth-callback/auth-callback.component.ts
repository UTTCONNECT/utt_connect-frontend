import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import {
  clearMagicLinkFlow,
  readMagicLinkFlow,
  safeReturnUrl,
} from '../../../core/utils/magic-link-flow.util';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';

interface FirebaseSignInResponse {
  idToken: string;
}

@Component({
  selector: 'app-auth-callback',
  imports: [FormsModule, RouterLink, BrandComponent, IconsModule],
  templateUrl: './auth-callback.component.html',
})
export class AuthCallbackComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  readonly working = signal(true);
  readonly error = signal('');
  readonly email = signal('');
  readonly manualToken = signal('');
  readonly needsEmail = signal(false);

  private oobCode = '';
  private apiKey = '';
  private correlationId = '';
  private token = '';
  private returnUrl = '/muro';

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const flow = readMagicLinkFlow();
    this.returnUrl = safeReturnUrl(params.get('returnUrl') ?? flow?.returnUrl ?? '/muro');

    const directToken = params.get('idToken');
    if (directToken) {
      this.finishWithIdToken(directToken);
      return;
    }

    const email = (params.get('email') ?? flow?.email ?? '').trim().toLowerCase();
    this.oobCode = params.get('oobCode') ?? '';
    this.apiKey = params.get('apiKey') ?? environment.firebaseApiKey;
    this.correlationId = params.get('correlationId') ?? '';
    this.token = params.get('token') ?? '';
    this.email.set(email);

    // Flujo nativo (sin Firebase)
    if (this.token && this.correlationId) {
      if (!email) {
        this.working.set(false);
        this.needsEmail.set(true);
        this.error.set('Confirma tu correo para completar el acceso.');
        return;
      }
      this.verifyNative(email, this.token, this.correlationId);
      return;
    }

    // Flujo Firebase (legacy)
    if (!this.oobCode || !this.apiKey) {
      this.working.set(false);
      this.error.set('El enlace de acceso está incompleto o expiró. Solicita uno nuevo desde el inicio de sesión.');
      return;
    }

    if (!email) {
      this.working.set(false);
      this.needsEmail.set(true);
      this.error.set('Confirma tu correo para completar el acceso.');
      return;
    }

    this.exchangeFirebaseLink(email, this.oobCode, this.apiKey);
  }

  submitEmail(): void {
    const email = this.email().trim().toLowerCase();
    if (!email) {
      this.error.set('Escribe el correo con el que solicitaste el enlace.');
      return;
    }
    this.error.set('');
    this.needsEmail.set(false);

    if (this.token && this.correlationId) {
      this.verifyNative(email, this.token, this.correlationId);
      return;
    }
    this.exchangeFirebaseLink(email, this.oobCode, this.apiKey);
  }

  submitManualToken(): void {
    const token = this.manualToken().trim();
    if (!token) {
      this.error.set('Pega un ID token de Firebase para continuar.');
      return;
    }
    this.error.set('');
    this.finishWithIdToken(token);
  }

  private verifyNative(email: string, token: string, correlationId: string): void {
    this.working.set(true);
    this.auth.verifyMagicLink({ token, correlationId, email }).subscribe({
      next: () => this.afterLogin(),
      error: (error: unknown) => {
        this.working.set(false);
        this.error.set(apiErrorMessage(error, 'No pudimos validar el enlace. Solicita uno nuevo.'));
      },
    });
  }

  private exchangeFirebaseLink(email: string, oobCode: string, apiKey: string): void {
    this.working.set(true);
    const url = `${environment.firebaseApiUrl}/accounts:signInWithEmailLink?key=${encodeURIComponent(apiKey)}`;

    this.http.post<FirebaseSignInResponse>(url, { email, oobCode }).subscribe({
      next: (response) => this.finishWithIdToken(response.idToken),
      error: () => {
        if (this.correlationId && email) {
          this.http
            .post<any>(`${environment.apiUrl}/auth/dev-login`, { email, correlationId: this.correlationId })
            .subscribe({
              next: (session) => {
                this.auth.setSession(session);
                this.complete();
              },
              error: (err: unknown) => {
                this.working.set(false);
                this.error.set(apiErrorMessage(err, 'No pudimos validar el enlace. Solicita uno nuevo.'));
              },
            });
          return;
        }
        this.working.set(false);
        this.error.set('No pudimos validar el enlace mágico. Solicita uno nuevo.');
      },
    });
  }

  private finishWithIdToken(idToken: string): void {
    this.working.set(true);
    this.error.set('');
    this.auth.loginWithIdToken(idToken).subscribe({
      next: () => this.afterLogin(),
      error: (error: unknown) => {
        this.working.set(false);
        this.error.set(apiErrorMessage(error, 'No pudimos iniciar sesión con este enlace. Solicita uno nuevo.'));
      },
    });
  }

  private afterLogin(): void {
    const displayName = readMagicLinkFlow()?.displayName;
    if (displayName) {
      this.auth
        .updateDisplayName(displayName)
        .pipe(finalize(() => this.complete()))
        .subscribe({ error: () => undefined });
      return;
    }
    this.complete();
  }

  private complete(): void {
    clearMagicLinkFlow();
    void this.router.navigate(['/acceso/confirmado'], { replaceUrl: true });
  }
}
