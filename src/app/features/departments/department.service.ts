import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Department,
  DepartmentManager,
  DepartmentPayload,
  DepartmentQuery,
  PaginatedResult,
} from '../../core/models';
import { toHttpParams } from '../../core/utils/http-params.util';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/departments`;

  listMine(): Observable<Department[]> {
    return this.http.get<Department[]>(`${this.baseUrl}/mine`);
  }

  list(query: DepartmentQuery = {}): Observable<PaginatedResult<Department>> {
    return this.http.get<PaginatedResult<Department>>(this.baseUrl, {
      params: toHttpParams({
        search: query.search,
        includeInactive: query.includeInactive,
        page: query.page,
        limit: query.limit,
      }),
    });
  }

  get(id: string): Observable<Department> {
    return this.http.get<Department>(`${this.baseUrl}/${id}`);
  }

  create(payload: DepartmentPayload): Observable<Department> {
    return this.http.post<Department>(this.baseUrl, payload);
  }

  update(id: string, payload: Partial<DepartmentPayload>): Observable<Department> {
    return this.http.patch<Department>(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  listManagers(id: string): Observable<DepartmentManager[]> {
    return this.http.get<DepartmentManager[]>(`${this.baseUrl}/${id}/managers`);
  }

  assignManager(id: string, userId: string): Observable<DepartmentManager[]> {
    return this.http.post<DepartmentManager[]>(`${this.baseUrl}/${id}/managers`, {
      userId,
    });
  }

  removeManager(id: string, userId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/managers/${userId}`);
  }
}
