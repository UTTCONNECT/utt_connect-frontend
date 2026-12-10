import { decodeJwtPayload, isTokenExpired } from './jwt.util';

function fakeToken(payload: Record<string, unknown>): string {
  const encoded = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `header.${encoded}.signature`;
}

describe('jwt.util', () => {
  it('decodifica el payload sin validar la firma', () => {
    const token = fakeToken({ sub: 'user-1', exp: 1234567890 });
    expect(decodeJwtPayload(token)).toMatchObject({
      sub: 'user-1',
      exp: 1234567890,
    });
  });

  it('devuelve null para tokens inválidos', () => {
    expect(decodeJwtPayload('no-es-un-jwt')).toBeNull();
    expect(decodeJwtPayload('a.b.c')).toBeNull();
  });

  it('detecta tokens expirados con margen de seguridad', () => {
    const now = Math.floor(Date.now() / 1000);
    expect(isTokenExpired(fakeToken({ exp: now + 3600 }))).toBe(false);
    expect(isTokenExpired(fakeToken({ exp: now - 1 }))).toBe(true);
    expect(isTokenExpired(fakeToken({ exp: now + 10 }))).toBe(true);
  });

  it('no marca como expirado un token sin exp', () => {
    expect(isTokenExpired(fakeToken({ sub: 'x' }))).toBe(false);
  });
});
