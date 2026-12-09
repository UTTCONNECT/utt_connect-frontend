export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export interface AnnouncementAttachment {
  url: string;
  name?: string;
  mimeType?: string;
  size?: number;
}

export interface Announcement {
  id: string;
  departmentId: string;
  departmentName: string | null;
  authorUserId: string;
  authorName: string | null;
  title: string;
  body: string;
  attachments: AnnouncementAttachment[];
  publishedAt: string;
  updatedAt: string;
}

export interface AnnouncementQuery {
  search?: string;
  departmentId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface AnnouncementPayload {
  departmentId: string;
  title: string;
  body: string;
  attachments?: AnnouncementAttachment[];
}
