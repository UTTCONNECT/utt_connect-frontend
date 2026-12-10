export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  status: string;
  emailVerifiedAt: string | null;
}

export interface AuthSession {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: AuthUser;
  roles: string[];
  permissions: string[];
}

export interface MeResponse {
  user: AuthUser;
  roles: string[];
  permissions: string[];
}

export interface MagicLinkResponse {
  correlationId: string;
  expiresAt: string;
  /** Solo se devuelve fuera de producción para pruebas locales. */
  devLink?: string;
}

/**
 * `GET /users/me` devuelve la entidad completa, que usa `statusCode`
 * (a diferencia de `/auth/me`, que normaliza el campo a `status`).
 */
export interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  statusCode: string;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UsersMeResponse {
  user: UserProfile;
  roles: string[];
  permissions: string[];
}

export interface StoredSession {
  accessToken: string;
  user: AuthUser;
  roles: string[];
  permissions: string[];
  /** Marca de tiempo (ISO) en la que se guardó la sesión. */
  savedAt: string;
}
