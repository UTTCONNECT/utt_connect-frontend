interface JwtPayload {
  exp?: number;
  iat?: number;
  sub?: string;
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return atob(padded);
}

/** Decodifica el payload de un JWT sin validar la firma. */
export function decodeJwtPayload(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }
  try {
    const parsed = JSON.parse(decodeBase64Url(parts[1])) as unknown;
    return typeof parsed === 'object' && parsed !== null ? (parsed as JwtPayload) : null;
  } catch {
    return null;
  }
}

/**
 * Indica si el token ya expiró. Se aplica un margen de 30 segundos para no
 * usar un token que está a punto de vencer.
 */
export function isTokenExpired(token: string, skewSeconds = 30): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') {
    return false;
  }
  return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}
