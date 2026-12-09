import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuditEvent, AuditEventType, AuditQuery, PaginatedResult } from '../models';
import { toHttpParams } from '../utils/http-params.util';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/audit`;

  listEvents(query: AuditQuery = {}): Observable<PaginatedResult<AuditEvent>> {
    return this.http.get<PaginatedResult<AuditEvent>>(`${this.baseUrl}/events`, {
      params: toHttpParams({
        eventTypeCode: query.eventTypeCode,
        actorUserId: query.actorUserId,
        succeeded: query.succeeded,
        from: query.from,
        to: query.to,
        page: query.page,
        limit: query.limit,
      }),
    });
  }

  listEventTypes(): Observable<PaginatedResult<AuditEventType>> {
    return this.http.get<PaginatedResult<AuditEventType>>(`${this.baseUrl}/event-types`, {
      params: toHttpParams({ limit: 100 }),
    });
  }
}
