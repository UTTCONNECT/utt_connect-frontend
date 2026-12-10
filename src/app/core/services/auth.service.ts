import { computed, inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { MagicLinkResponse, UserProfile, UsersMeResponse } from '../models/auth.models';
import { normalizeEmail } from '../utils/email-domain.util';
import { AuthApiService } from './auth-api.service';
import { FirebaseAuthService } from './firebase-auth.service';
import { SessionStorageService } from './session-storage.service';

/**
 * Estado de autenticación de la aplicación, expuesto como signals.
 *
 * La sesión vive en `SessionStorageService` para que el interceptor HTTP pueda
 * leerla sin provocar dependencias circulares con `HttpClient`.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApiService);
  private readonly storage = inject(SessionStorageService);
  private readonly firebase = inject(FirebaseAuthService);

  readonly session = this.storage.session;
  readonly user = computed(() => this.session()?.user ?? null);
  readonly roles = computed(() => this.session()?.roles ?? []);
  readonly permissions = computed(() => this.session()?.permissions ?? []);
  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly displayName = computed(() => {
    const user = this.user();
    return (user?.displayName?.trim() || user?.email || '').trim();
  });

  hasRole(role: string): boolean {
    return this.roles().includes(role);
  }

  hasPermission(permission: string): boolean {
    return this.permissions().includes(permission);
  }

  async requestMagicLink(email: string): Promise<MagicLinkResponse> {
    const normalized = normalizeEmail(email);
    const response = await firstValueFrom(this.api.requestMagicLink(normalized));
    this.storage.setPendingEmail(normalized);
    return response;
  }

  /**
   * Canjea el ID token de Firebase por la sesión JWT del backend.
   * Un 409 aquí significa que se alcanzó el límite de sesiones activas.
   */
  async completeMagicLink(idToken: string): Promise<void> {
    const result = await firstValueFrom(this.api.verify(idToken));
    this.storage.saveSession({
      accessToken: result.accessToken,
      user: result.user,
      roles: result.roles ?? [],
      permissions: result.permissions ?? [],
    });
    this.storage.clearPendingEmail();
  }

  async refreshSession(): Promise<void> {
    const result = await firstValueFrom(this.api.me());
    this.storage.updateUser(result.user, result.roles ?? [], result.permissions ?? []);
  }

  getProfile(): Promise<UsersMeResponse> {
    return firstValueFrom(this.api.getProfile());
  }

  async updateDisplayName(displayName: string): Promise<UserProfile> {
    const profile = await firstValueFrom(this.api.updateProfile(displayName));
    const current = this.session();
    if (current) {
      this.storage.updateUser(
        {
          ...current.user,
          displayName: profile.displayName,
          status: profile.statusCode,
          emailVerifiedAt: profile.emailVerifiedAt,
        },
        current.roles,
        current.permissions,
      );
    }
    return profile;
  }

  /**
   * Revoca la sesión en el backend y limpia el estado local. Si la API falla,
   * la sesión local se limpia de todos modos para no dejar al usuario atrapado.
   */
  async logout(): Promise<void> {
    if (this.session()) {
      try {
        await firstValueFrom(this.api.logout());
      } catch {
        // La sesión local se elimina aunque el backend no responda.
      }
    }
    try {
      await this.firebase.signOut();
    } catch {
      // Firebase puede no estar configurado o no tener usuario activo.
    }
    this.storage.clearSession();
  }
}
