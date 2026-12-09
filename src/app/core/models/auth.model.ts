export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  status: string;
  emailVerifiedAt: string | null;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresIn: string;
  user: AuthUser;
  roles: string[];
  permissions: string[];
}

export interface Authorization {
  user: AuthUser;
  roles: string[];
  permissions: string[];
}

export interface MagicLinkResult {
  correlationId: string;
  expiresAt: string;
  devLink?: string;
}
