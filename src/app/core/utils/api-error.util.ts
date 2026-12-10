import { HttpErrorResponse } from '@angular/common/http';

interface ApiErrorBody {
  message?: string | string[];
  error?: string;
}

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Inténtalo de nuevo.';

/**
 * Convierte un error de la API (NestJS) en un mensaje legible para la persona.
 */
export function extractApiError(error: unknown, fallback: string = DEFAULT_MESSAGE): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
    }

    const body = error.error as ApiErrorBody | string | null;
    if (typeof body === 'string') {
      if (body.trim().length > 0) {
        return body;
      }
    } else {
      const message = body?.message;
      if (Array.isArray(message) && message.length > 0) {
        return message.join(' ');
      }
      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }

    if (error.status === 401) {
      return 'Tu sesión expiró. Inicia sesión de nuevo.';
    }
    if (error.status === 403) {
      return 'No tienes permiso para realizar esta acción.';
    }
    if (error.status === 409) {
      return 'Límite de 2 sesiones activas alcanzado. Cierra sesión en otro dispositivo e inténtalo de nuevo.';
    }
    if (error.status === 429) {
      return 'Demasiados intentos. Espera un minuto antes de volver a intentarlo.';
    }

    return error.statusText || fallback;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
