import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { AuthUser, StoredSession } from '../models/auth.models';
import { isTokenExpired } from '../utils/jwt.util';

export const SESSION_STORAGE_KEY = 'utt-connect.session.v1';
export const PENDING_EMAIL_STORAGE_KEY = 'utt-connect.pending-email.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseStoredSession(raw: string | null): StoredSession | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return null;
    }
    const token = parsed['accessToken'];
    const user = parsed['user'];
    const roles = parsed['roles'];
    const permissions = parsed['permissions'];
    if (
      typeof token !== 'string' ||
      token.length === 0 ||
      !isRecord(user) ||
      typeof user['id'] !== 'string' ||
      typeof user['email'] !== 'string' ||
      !Array.isArray(roles) ||
      !Array.isArray(permissions)
    ) {
      return null;
    }
    if (isTokenExpired(token)) {
      return null;
    }
    return {
      accessToken: token,
      user: user as unknown as AuthUser,
      roles: roles.filter((role): role is string => typeof role === 'string'),
      permissions: permissions.filter(
        (permission): permission is string => typeof permission === 'string',
      ),
      savedAt: typeof parsed['savedAt'] === 'string' ? parsed['savedAt'] : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/**
 * Persiste la sesión y el correo pendiente del enlace mágico en
 * `localStorage`, de forma segura para SSR y para navegadores que bloquean
 * el almacenamiento.
 */
@Injectable({ providedIn: 'root' })
export class SessionStorageService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly browser = isPlatformBrowser(this.platformId);

  private readonly state = signal<StoredSession | null>(this.readSession());
  private readonly pendingEmailState = signal<string | null>(this.readPendingEmail());

  readonly session = this.state.asReadonly();
  readonly pendingEmail = this.pendingEmailState.asReadonly();
  readonly token = computed(() => this.state()?.accessToken ?? null);

  constructor() {
    if (this.browser && typeof window !== 'undefined') {
      window.addEventListener('storage', this.onStorageChange);
    }
  }

  saveSession(session: Omit<StoredSession, 'savedAt'>): StoredSession {
    const stored: StoredSession = {
      ...session,
      savedAt: new Date().toISOString(),
    };
    this.state.set(stored);
    this.writeRaw(SESSION_STORAGE_KEY, JSON.stringify(stored));
    return stored;
  }

  updateUser(user: AuthUser, roles: string[], permissions: string[]): void {
    const current = this.state();
    if (!current) {
      return;
    }
    this.saveSession({
      accessToken: current.accessToken,
      user,
      roles,
      permissions,
    });
  }

  clearSession(): void {
    this.state.set(null);
    this.removeRaw(SESSION_STORAGE_KEY);
  }

  setPendingEmail(email: string): void {
    const normalized = email.trim().toLowerCase();
    this.pendingEmailState.set(normalized);
    this.writeRaw(PENDING_EMAIL_STORAGE_KEY, normalized);
  }

  clearPendingEmail(): void {
    this.pendingEmailState.set(null);
    this.removeRaw(PENDING_EMAIL_STORAGE_KEY);
  }

  private readonly onStorageChange = (event: StorageEvent): void => {
    if (event.key !== SESSION_STORAGE_KEY) {
      return;
    }
    const next = parseStoredSession(event.newValue);
    this.state.set(next);
  };

  private readSession(): StoredSession | null {
    const raw = this.readRaw(SESSION_STORAGE_KEY);
    const session = parseStoredSession(raw);
    if (raw && !session) {
      this.removeRaw(SESSION_STORAGE_KEY);
    }
    return session;
  }

  private readPendingEmail(): string | null {
    return this.readRaw(PENDING_EMAIL_STORAGE_KEY);
  }

  private readRaw(key: string): string | null {
    if (!this.browser) {
      return null;
    }
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeRaw(key: string, value: string): void {
    if (!this.browser) {
      return;
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // El almacenamiento puede estar bloqueado; la sesión sigue en memoria.
    }
  }

  private removeRaw(key: string): void {
    if (!this.browser) {
      return;
    }
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Sin almacenamiento disponible: nada que limpiar.
    }
  }
}
