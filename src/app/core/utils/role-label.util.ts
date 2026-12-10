const ROLE_LABELS: Record<string, string> = {
  student: 'Estudiante',
  alumno: 'Estudiante',
  estudiante: 'Estudiante',
  teacher: 'Docente',
  docente: 'Docente',
  profesor: 'Docente',
  admin: 'Administrador',
  administrador: 'Administrador',
  superadmin: 'Superadministrador',
  control_escolar: 'Control Escolar',
  servicios_escolares: 'Servicios Escolares',
  staff: 'Personal',
  personal: 'Personal',
};

const ENTITY_LABELS: Record<string, string> = {
  usuarios: 'Usuarios',
  avisos: 'Avisos',
  chat: 'Chat',
  canales: 'Canales',
  reportes: 'Reportes',
  roles: 'Roles',
  permisos: 'Permisos',
  auditoria: 'Auditoría',
  notificaciones: 'Notificaciones',
  sesiones: 'Sesiones',
};

function humanize(value: string): string {
  return value
    .replace(/[._-]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^./, (letter) => letter.toUpperCase());
}

/** Convierte el código de un rol en una etiqueta legible. */
export function describeRole(code: string): string {
  const normalized = code.trim().toLowerCase();
  return ROLE_LABELS[normalized] ?? humanize(normalized);
}

/** Convierte un permiso tipo `avisos.publicar` en "Avisos: publicar". */
export function describePermission(code: string): string {
  const normalized = code.trim().toLowerCase();
  const [entity, ...rest] = normalized.split('.');
  if (rest.length === 0) {
    return humanize(normalized);
  }
  const entityLabel = ENTITY_LABELS[entity] ?? humanize(entity);
  return `${entityLabel}: ${rest.join(' ')}`;
}
