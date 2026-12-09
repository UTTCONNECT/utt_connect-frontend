import { HttpErrorResponse } from '@angular/common/http';

interface ApiErrorBody {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

function readBody(error: HttpErrorResponse): ApiErrorBody | null {
  const body: unknown = error.error;
  if (body && typeof body === 'object') {
    return body as ApiErrorBody;
  }

  return null;
}

/**
 * Traduce errores HTTP del backend a un mensaje apto para la interfaz.
 */
export function apiErrorMessage(
  error: unknown,
  fallback = 'Ocurrió un error inesperado. Intenta de nuevo.',
): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Revisa tu conexión.';
  }

  const body = readBody(error);
  const message = body?.message;

  if (Array.isArray(message) && message.length > 0) {
    return message.join('. ');
  }

  if (typeof message === 'string' && message.trim()) {
    return message;
  }

  if (typeof body?.error === 'string' && body.error.trim()) {
    return body.error;
  }

  return fallback;
}
