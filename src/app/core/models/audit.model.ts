export interface AuditEvent {
  id: string;
  occurredAt: string;
  eventTypeCode: string;
  actorUserId: string | null;
  subjectUserId: string | null;
  magicLinkRequestId?: string | null;
  correlationId?: string | null;
  resourceType: string | null;
  resourceId: string | null;
  sourceIp: string | null;
  userAgent: string | null;
  succeeded: boolean;
  payload?: Record<string, unknown>;
}

export interface AuditEventType {
  code: string;
  description: string;
}

export interface AuditQuery {
  eventTypeCode?: string;
  actorUserId?: string;
  succeeded?: boolean;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}
