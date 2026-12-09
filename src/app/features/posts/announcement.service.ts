import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Announcement,
  AnnouncementPayload,
  AnnouncementQuery,
  PaginatedResult,
} from '../../core/models';
import { toHttpParams } from '../../core/utils/http-params.util';

@Injectable({ providedIn: 'root' })
export class AnnouncementService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/announcements`;

  list(query: AnnouncementQuery = {}): Observable<PaginatedResult<Announcement>> {
    return this.http.get<PaginatedResult<Announcement>>(this.baseUrl, {
      params: toHttpParams({
        search: query.search,
        departmentId: query.departmentId,
        from: query.from,
        to: query.to,
        page: query.page,
        limit: query.limit,
      }),
    });
  }

  get(id: string): Observable<Announcement> {
    return this.http.get<Announcement>(`${this.baseUrl}/${id}`);
  }

  create(payload: AnnouncementPayload): Observable<Announcement> {
    return this.http.post<Announcement>(this.baseUrl, payload);
  }

  update(id: string, payload: Partial<AnnouncementPayload>): Observable<Announcement> {
    return this.http.patch<Announcement>(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
