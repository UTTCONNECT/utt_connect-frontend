export interface ChatAttachment {
  url: string;
  name?: string;
  mimeType?: string;
  size?: number;
}

export interface Conversation {
  id: string;
  type: string;
  departmentId: string | null;
  departmentName: string | null;
  title: string | null;
  createdBy: string;
  createdByName?: string | null;
  createdByEmail?: string | null;
  assignedTo?: string | null;
  assignedToName?: string | null;
  assignedToEmail?: string | null;
  createdAt: string;
  updatedAt: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unread: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderDisplayName?: string | null;
  senderEmail?: string | null;
  body: string;
  attachments: ChatAttachment[];
  createdAt: string;
  editedAt: string | null;
  deletedAt: string | null;
}

export interface StartConversationPayload {
  departmentId: string;
  title?: string;
}

export interface SendMessagePayload {
  body: string;
  attachments?: ChatAttachment[];
}
