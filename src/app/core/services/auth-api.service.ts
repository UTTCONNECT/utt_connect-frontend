import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  AuthSession,
  MagicLinkResponse,
  MeResponse,
  UserProfile,
  UsersMeResponse,
} from '../models/auth.models';

/**
 * Cliente HTTP de los endpoints de autenticación y perfil del backend NestJS.
 * No conoce el almacenamiento de la sesión: eso lo resuelve `AuthService`.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl.replace(/\/+$/, '');

  requestMagicLink(email: string): Observable<MagicLinkResponse> {
    return this.http.post<MagicLinkResponse>(`${this.baseUrl}/auth/magic-link`, {
      email,
    });
  }

  verify(idToken: string): Observable<AuthSession> {
    return this.http.post<AuthSession>(`${this.baseUrl}/auth/verify`, {
      idToken,
    });
  }

  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.baseUrl}/auth/me`);
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/auth/logout`, null);
  }

  getProfile(): Observable<UsersMeResponse> {
    return this.http.get<UsersMeResponse>(`${this.baseUrl}/users/me`);
  }

  updateProfile(displayName: string): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.baseUrl}/users/me`, {
      displayName,
    });
  }
}
