export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationQuery {
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface UnreadCount {
  unread: number;
}
