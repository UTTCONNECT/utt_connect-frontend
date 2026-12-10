import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Permission, Role, UserAuthorization } from '../models';

@Injectable({ providedIn: 'root' })
export class RbacService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/rbac`;

  listRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/roles`);
  }

  listPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(`${this.baseUrl}/permissions`);
  }

  listUserRoles(userId: string): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/users/${userId}/roles`);
  }

  getUserAuthorization(userId: string): Observable<UserAuthorization> {
    return this.http.get<UserAuthorization>(`${this.baseUrl}/users/${userId}/authorization`);
  }

  assignRole(userId: string, roleId: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/users/${userId}/roles`, {
      userId,
      roleId,
    });
  }

  revokeRole(userId: string, roleId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/users/${userId}/roles/${roleId}`);
  }
}
