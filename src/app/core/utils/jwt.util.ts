interface JwtPayload {
  exp?: number;
  iat?: number;
  sub?: string;
  email?: string;
  roles?: string[];
}

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return atob(padded);
}

/**
 * Decodifica el payload de un JWT sin validar la firma. La firma siempre
 * la valida el backend; aquí solo se usa para saber si la sesión expiró.
 */
export function decodeJwtPayload(token: string): JwtPayload | null {
  const segment = token.split('.')[1];
  if (!segment) {
    return null;
  }

  try {
    return JSON.parse(decodeBase64Url(segment)) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, clockSkewSeconds = 30): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) {
    return false;
  }

  return payload.exp * 1000 <= Date.now() + clockSkewSeconds * 1000;
}
