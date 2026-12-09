export const USER_STATUSES = ['pending', 'active', 'suspended', 'disabled'] as const;

export type UserStatusCode = (typeof USER_STATUSES)[number];

export type SystemRoleCode = 'lector' | 'departamento' | 'administrador';

export const ROLE_LABELS: Record<SystemRoleCode, string> = {
  lector: 'Lector',
  departamento: 'Gestor',
  administrador: 'Administrador',
};

export const ROLE_BY_CODE: Record<string, SystemRoleCode> = {
  lector: 'lector',
  departamento: 'departamento',
  administrador: 'administrador',
};

export interface UserListItem {
  id: string;
  email: string;
  displayName: string | null;
  statusCode: UserStatusCode;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface UserQuery {
  search?: string;
  status?: UserStatusCode;
  page?: number;
  limit?: number;
}

export interface Role {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSystem?: boolean;
  grantedAt?: string;
  expiresAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Permission {
  id: string;
  code: string;
  description: string;
  createdAt?: string;
}

export interface UserAuthorization {
  user: UserListItem;
  roles: string[];
  permissions: string[];
}

export function labelForRole(code: string | null | undefined): string {
  if (!code) {
    return 'Lector';
  }

  return ROLE_LABELS[code as SystemRoleCode] ?? code;
}

export function labelForStatus(status: string | null | undefined): string {
  switch (status) {
    case 'active':
      return 'Activa';
    case 'suspended':
      return 'Suspendida';
    case 'disabled':
      return 'Desactivada';
    case 'pending':
      return 'Pendiente';
    default:
      return status ?? 'Desconocido';
  }
}
