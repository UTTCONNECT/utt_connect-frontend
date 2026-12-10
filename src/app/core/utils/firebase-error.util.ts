interface FirebaseLikeError {
  code?: string;
  message?: string;
}

/**
 * Traduce los códigos de error del SDK de Firebase Auth a mensajes claros en
 * español. El backend valida el token, pero los errores de completar el enlace
 * ocurren en el navegador.
 */
export function describeFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null ? (error as FirebaseLikeError).code : undefined;

  switch (code) {
    case 'auth/expired-action-code':
      return 'El enlace ya expiró. Solicita uno nuevo desde la página de inicio de sesión.';
    case 'auth/invalid-action-code':
      return 'El enlace no es válido o ya fue utilizado. Solicita uno nuevo.';
    case 'auth/invalid-email':
      return 'El correo no tiene un formato válido.';
    case 'auth/user-disabled':
      return 'La cuenta está deshabilitada. Contacta a Control Escolar.';
    case 'auth/network-request-failed':
      return 'No se pudo conectar con Firebase. Revisa tu conexión e inténtalo de nuevo.';
    case 'auth/argument-error':
      return 'El correo no coincide con el enlace. Usa el mismo correo con el que solicitaste el acceso.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.';
    default:
      if (error instanceof Error && error.message.trim().length > 0) {
        return error.message;
      }
      return 'No se pudo completar el inicio de sesión con el enlace. Inténtalo de nuevo.';
  }
}
