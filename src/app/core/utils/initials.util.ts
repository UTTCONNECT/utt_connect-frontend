/**
 * Devuelve hasta dos iniciales para el avatar. Si no hay nombre usa la parte
 * local del correo y, como último recurso, "UT".
 */
export function getInitials(displayName: string | null | undefined, email?: string | null): string {
  const name = (displayName ?? '').trim();
  if (name.length > 0) {
    const parts = name.split(/\s+/).filter((part) => part.length > 0);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  const localPart = (email ?? '').split('@')[0].replace(/[^a-zA-Z0-9]/g, '');

  return (localPart.slice(0, 2) || 'UT').toUpperCase();
}
