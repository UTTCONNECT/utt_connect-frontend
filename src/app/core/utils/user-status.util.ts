export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface UserStatusDescriptor {
  label: string;
  tone: StatusTone;
  description: string;
}

const STATUSES: Record<string, UserStatusDescriptor> = {
  pending: {
    label: 'Pendiente',
    tone: 'warning',
    description: 'Tu correo institucional aún no ha sido verificado.',
  },
  active: {
    label: 'Activa',
    tone: 'success',
    description: 'Puedes usar todos los servicios de UTT Connect.',
  },
  suspended: {
    label: 'Suspendida',
    tone: 'danger',
    description: 'Tu cuenta está suspendida temporalmente. Contacta a Control Escolar.',
  },
  disabled: {
    label: 'Deshabilitada',
    tone: 'danger',
    description: 'Tu cuenta está deshabilitada. Contacta a Control Escolar.',
  },
};

/** Traduce el `statusCode` del backend a texto y tono para la interfaz. */
export function describeUserStatus(status: string | null | undefined): UserStatusDescriptor {
  const key = (status ?? '').trim().toLowerCase();
  return (
    STATUSES[key] ?? {
      label: status?.trim() || 'Desconocido',
      tone: 'neutral',
      description: 'No pudimos reconocer el estado de tu cuenta.',
    }
  );
}
