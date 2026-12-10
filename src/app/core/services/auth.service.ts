import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { catchError, finalize, map, Observable, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthSession,
  Authorization,
  MagicLinkResult,
  ROLE_BY_CODE,
  SystemRoleCode,
  UserListItem,
  labelForRole,
} from '../models';
import { SessionStore } from './session-store.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(SessionStore);

  readonly session = this.store.session;
  readonly user = this.store.user;
  readonly roles = this.store.roles;
  readonly permissions = this.store.permissions;
  readonly isAuthenticated = computed(() => Boolean(this.store.accessToken()));
  readonly displayName = computed(
    () => this.store.user()?.displayName ?? this.store.user()?.email ?? '',
  );
  readonly primaryRole = computed<SystemRoleCode>(() => {
    const roles = this.store.roles();
    if (roles.includes('administrador')) {
      return 'administrador';
    }
    if (roles.includes('departamento')) {
      return 'departamento';
    }
    return 'lector';
  });
  readonly roleLabel = computed(() => labelForRole(this.primaryRole()));
  readonly isAdmin = computed(() => this.primaryRole() === 'administrador');
  readonly isManager = computed(
    () => this.primaryRole() === 'administrador' || this.primaryRole() === 'departamento',
  );

  requestMagicLink(email: string): Observable<MagicLinkResult> {
    return this.http.post<MagicLinkResult>(`${environment.apiUrl}/auth/magic-link`, {
      email,
    });
  }

  loginWithIdToken(idToken: string): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.apiUrl}/auth/verify`, { idToken })
      .pipe(tap((session) => this.store.set(session)));
  }

  verifyMagicLink(payload: { token: string; correlationId: string; email: string }): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.apiUrl}/auth/verify`, payload)
      .pipe(tap((session) => this.store.set(session)));
  }

  setSession(session: AuthSession): void {
    this.store.set(session);
  }

  refresh(): Observable<Authorization> {
    const current = this.store.session();
    if (!current) {
      return throwError(() => new Error('No hay una sesión activa'));
    }

    return this.http.get<Authorization>(`${environment.apiUrl}/auth/me`).pipe(
      tap((authorization) =>
        this.store.patch({
          user: authorization.user,
          roles: authorization.roles,
          permissions: authorization.permissions,
        }),
      ),
    );
  }

  updateDisplayName(displayName: string): Observable<UserListItem> {
    return this.http.patch<UserListItem>(`${environment.apiUrl}/users/me`, { displayName }).pipe(
      tap((user) => {
        const current = this.store.user();
        if (current) {
          this.store.patch({
            user: { ...current, displayName: user.displayName },
          });
        }
      }),
    );
  }

  logout(): Observable<void> {
    if (!this.store.accessToken()) {
      this.store.clear();
      return of(void 0);
    }

    return this.http.post<void>(`${environment.apiUrl}/auth/logout`, {}).pipe(
      map(() => void 0),
      catchError(() => of(void 0)),
      finalize(() => this.store.clear()),
    );
  }

  hasRole(roleCode: string): boolean {
    return this.store.roles().includes(roleCode);
  }

  hasPermission(permission: string | null | undefined): boolean {
    return permission ? this.store.hasPermission(permission) : false;
  }

  hasAnyPermission(permissions: readonly string[]): boolean {
    return permissions.some((permission) => this.hasPermission(permission));
  }

  roleFromCode(code: string | null | undefined): SystemRoleCode {
    return ROLE_BY_CODE[code ?? ''] ?? 'lector';
  }
}
