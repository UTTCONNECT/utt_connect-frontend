import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserListItem, UserStatusCode } from '../models';
import { toHttpParams } from '../utils/http-params.util';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  list(
    query: {
      search?: string;
      status?: UserStatusCode;
      page?: number;
      limit?: number;
    } = {},
  ): Observable<{
    data: UserListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.http.get<{
      data: UserListItem[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(this.baseUrl, {
      params: toHttpParams({
        search: query.search,
        status: query.status,
        page: query.page,
        limit: query.limit,
      }),
    });
  }

  create(payload: { email: string; displayName?: string; roleCode?: string; departmentId?: string }): Observable<UserListItem> {
    return this.http.post<UserListItem>(this.baseUrl, payload);
  }

  updateMe(displayName: string): Observable<UserListItem> {
    return this.http.patch<UserListItem>(`${this.baseUrl}/me`, { displayName });
  }

  updateStatus(id: string, statusCode: UserStatusCode): Observable<UserListItem> {
    return this.http.patch<UserListItem>(`${this.baseUrl}/${id}/status`, {
      statusCode,
    });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
