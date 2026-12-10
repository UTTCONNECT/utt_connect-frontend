import { HttpClient } from '@angular/common/http';
import { inject, Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ChatMessage,
  Conversation,
  PaginatedResult,
  SendMessagePayload,
  StartConversationPayload,
} from '../../core/models';
import { toHttpParams } from '../../core/utils/http-params.util';

@Injectable({ providedIn: 'root' })
export class ChatService implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/chat`;
  private socket: Socket | null = null;
  private readonly messageEvents = new Subject<ChatMessage>();

  readonly messages$ = this.messageEvents.asObservable();

  listConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.baseUrl}/conversations`);
  }

  startConversation(payload: StartConversationPayload): Observable<Conversation> {
    return this.http.post<Conversation>(`${this.baseUrl}/conversations`, payload);
  }

  listMessages(
    conversationId: string,
    query: { page?: number; limit?: number } = {},
  ): Observable<PaginatedResult<ChatMessage>> {
    return this.http.get<PaginatedResult<ChatMessage>>(
      `${this.baseUrl}/conversations/${conversationId}/messages`,
      {
        params: toHttpParams({ page: query.page, limit: query.limit }),
      },
    );
  }

  send(conversationId: string, payload: SendMessagePayload): Observable<ChatMessage> {
    return this.http.post<ChatMessage>(
      `${this.baseUrl}/conversations/${conversationId}/messages`,
      payload,
    );
  }

  markRead(conversationId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/conversations/${conversationId}/read`, {});
  }

  remove(conversationId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/conversations/${conversationId}`);
  }

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(`${environment.apiUrl}/chat`, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('chat:message', (message: ChatMessage) => {
      this.messageEvents.next(message);
    });
  }

  joinConversation(conversationId: string): void {
    this.socket?.emit('chat:join', { conversationId });
  }

  sendOverSocket(conversationId: string, body: string): void {
    this.socket?.emit('chat:message', { conversationId, body });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
    this.messageEvents.complete();
  }
}
