import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthSession } from '../models';
import { isTokenExpired } from '../utils/jwt.util';

const STORAGE_KEY = 'utt-connect.session';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly state = signal<AuthSession | null>(this.readInitialSession());

  readonly session = this.state.asReadonly();
  readonly accessToken = computed(() => this.state()?.accessToken ?? null);
  readonly user = computed(() => this.state()?.user ?? null);
  readonly roles = computed(() => this.state()?.roles ?? []);
  readonly permissions = computed(() => this.state()?.permissions ?? []);

  set(session: AuthSession): void {
    this.state.set(session);
    this.persist(session);
  }

  patch(changes: Partial<AuthSession>): void {
    const current = this.state();
    if (!current) {
      return;
    }

    const next = { ...current, ...changes };
    this.state.set(next);
    this.persist(next);
  }

  clear(): void {
    this.state.set(null);

    if (this.isBrowser()) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  hasPermission(permission: string): boolean {
    return this.state()?.permissions.includes(permission) ?? false;
  }

  private readInitialSession(): AuthSession | null {
    if (!this.isBrowser()) {
      return null;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed?.accessToken || isTokenExpired(parsed.accessToken)) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }

      return parsed;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  private persist(session: AuthSession): void {
    if (!this.isBrowser()) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }
}
