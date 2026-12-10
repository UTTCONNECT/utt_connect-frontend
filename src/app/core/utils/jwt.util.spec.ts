import { decodeJwtPayload, isTokenExpired } from './jwt.util';

function tokenWithPayload(payload: Record<string, unknown>): string {
  const encoded = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return `header.${encoded}.signature`;
}

describe('jwt.util', () => {
  it('decodifica el payload de un JWT', () => {
    const token = tokenWithPayload({ sub: 'user-1', roles: ['lector'] });

    expect(decodeJwtPayload(token)).toMatchObject({
      sub: 'user-1',
      roles: ['lector'],
    });
  });

  it('devuelve null si el token no tiene payload válido', () => {
    expect(decodeJwtPayload('solo-header')).toBeNull();
    expect(decodeJwtPayload('header.no-es-base64.signature')).toBeNull();
  });

  it('detecta tokens expirados', () => {
    const expired = tokenWithPayload({
      exp: Math.floor(Date.now() / 1000) - 120,
    });
    const valid = tokenWithPayload({
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    expect(isTokenExpired(expired)).toBe(true);
    expect(isTokenExpired(valid)).toBe(false);
  });

  it('considera válido un token sin exp', () => {
    expect(isTokenExpired(tokenWithPayload({ sub: 'user-1' }))).toBe(false);
  });
});
