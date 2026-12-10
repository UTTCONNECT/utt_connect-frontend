import { HttpErrorResponse } from '@angular/common/http';
import { extractApiError } from './api-error.util';

function httpError(status: number, body: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({
    status,
    statusText: 'Error',
    error: body,
  });
}

describe('extractApiError', () => {
  it('usa el mensaje string de NestJS', () => {
    expect(extractApiError(httpError(400, { message: 'Correo inválido' }))).toBe('Correo inválido');
  });

  it('une los mensajes de validación en arreglo', () => {
    expect(
      extractApiError(httpError(400, { message: ['El correo es obligatorio', 'Dominio ajeno'] })),
    ).toBe('El correo es obligatorio Dominio ajeno');
  });

  it('explica cuando no hay conexión', () => {
    expect(extractApiError(httpError(0))).toContain('No se pudo conectar');
  });

  it('traduce los códigos relevantes del backend', () => {
    expect(extractApiError(httpError(401))).toContain('sesión expiró');
    expect(extractApiError(httpError(403))).toContain('permiso');
    expect(extractApiError(httpError(409))).toContain('2 sesiones');
    expect(extractApiError(httpError(429))).toContain('Demasiados intentos');
  });

  it('usa el mensaje de un Error local y el fallback', () => {
    expect(extractApiError(new Error('Fallo local'))).toBe('Fallo local');
    expect(extractApiError({}, 'Mensaje alterno')).toBe('Mensaje alterno');
  });
});
