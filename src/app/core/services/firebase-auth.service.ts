import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Auth } from 'firebase/auth';
import { environment } from '../../../environments/environment';

/**
 * Envoltorio del SDK cliente de Firebase Auth.
 *
 * El backend genera y envía el enlace mágico con Firebase Admin. El frontend
 * solo completa el enlace (`signInWithEmailLink`) para obtener un ID token y
 * canjearlo por la sesión de la API.
 *
 * El SDK se carga de forma diferida para que el bundle inicial no incluya
 * Firebase y para que el renderizado en servidor (SSR) no lo ejecute.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly browser = isPlatformBrowser(this.platformId);
  private authPromise: Promise<Auth> | null = null;

  get isConfigured(): boolean {
    const config = environment.firebase;
    return Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
  }

  async isSignInWithEmailLink(url: string): Promise<boolean> {
    const { isSignInWithEmailLink } = await import('firebase/auth');
    const auth = await this.getAuth();
    return isSignInWithEmailLink(auth, url);
  }

  /** Completa el enlace y devuelve el ID token de Firebase. */
  async signInWithEmailLink(email: string, href: string): Promise<string> {
    const { signInWithEmailLink } = await import('firebase/auth');
    const auth = await this.getAuth();
    const credential = await signInWithEmailLink(auth, email, href);
    return credential.user.getIdToken();
  }

  async signOut(): Promise<void> {
    if (!this.browser) {
      return;
    }
    const { signOut } = await import('firebase/auth');
    const auth = await this.getAuth();
    await signOut(auth);
  }

  private getAuth(): Promise<Auth> {
    if (!this.browser) {
      return Promise.reject(new Error('Firebase Auth solo está disponible en el navegador.'));
    }
    if (!this.isConfigured) {
      return Promise.reject(
        new Error(
          'Firebase no está configurado. Agrega las credenciales web en src/environments/environment.development.ts.',
        ),
      );
    }
    if (!this.authPromise) {
      this.authPromise = this.initialize().catch((error: unknown) => {
        this.authPromise = null;
        throw error;
      });
    }
    return this.authPromise;
  }

  private async initialize(): Promise<Auth> {
    const [appModule, authModule] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
    ]);
    const app =
      appModule.getApps().length > 0
        ? appModule.getApps()[0]
        : appModule.initializeApp(environment.firebase);
    const auth = authModule.getAuth(app);
    await authModule.setPersistence(auth, authModule.browserLocalPersistence);
    return auth;
  }
}
