export interface Department {
  id: string;
  name: string;
  description: string;
  logoUrl: string | null;
  contactEmail: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface DepartmentManager {
  id: string;
  email: string;
  displayName: string | null;
}

export interface DepartmentQuery {
  search?: string;
  includeInactive?: boolean;
  page?: number;
  limit?: number;
}

export interface DepartmentPayload {
  name: string;
  description?: string;
  logoUrl?: string;
  contactEmail?: string;
  isActive?: boolean;
}
