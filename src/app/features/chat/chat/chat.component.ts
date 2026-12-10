import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, Subscription } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ChatAttachment, ChatMessage, Conversation } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ChatService } from '../../../core/services/chat.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { IconsModule } from '../../../shared/ui/icons.module';

const URL_PATTERN = /^https?:\/\/\S+$/i;

@Component({
  selector: 'app-chat',
  imports: [FormsModule, RouterLink, DatePipe, IconsModule],
  templateUrl: './chat.component.html',
})
export class ChatComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly chat = inject(ChatService);
  private readonly http = inject(HttpClient);
  readonly auth = inject(AuthService);

  @ViewChild('chatBody') chatBody?: ElementRef<HTMLDivElement>;

  readonly conversation = signal<Conversation | null>(null);
  readonly messages = signal<ChatMessage[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly sending = signal(false);
  readonly sendError = signal('');
  readonly draft = signal('');
  readonly attachmentOpen = signal(false);
  readonly uploading = signal(false);
  readonly pendingAttachment = signal<ChatAttachment | null>(null);

  private conversationId = '';
  private messageSubscription: Subscription | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      void this.router.navigateByUrl('/mensajes');
      return;
    }

    this.conversationId = id;
    this.connect();
    this.loadConversation();
    this.loadMessages();
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  title(): string {
    const conversation = this.conversation();
    if (!conversation) {
      return 'Conversación';
    }

    const userId = this.auth.user()?.id;
    if (this.auth.isManager() && conversation.createdBy !== userId) {
      return (
        conversation.createdByName ||
        conversation.createdByEmail ||
        conversation.title ||
        'Estudiante'
      );
    }

    return conversation.departmentName || conversation.title || 'Conversación';
  }

  readonly canReply = computed(() => {
    const conversation = this.conversation();
    const user = this.auth.user();
    if (!conversation || !user) {
      return true;
    }

    if (conversation.createdBy === user.id || !this.auth.isManager()) {
      return true;
    }

    return !conversation.assignedTo || conversation.assignedTo === user.id;
  });

  readonly repliedByOther = computed(() => {
    const conversation = this.conversation();
    const user = this.auth.user();
    if (!conversation || !user) {
      return false;
    }

    if (conversation.createdBy === user.id || !this.auth.isManager()) {
      return false;
    }

    return Boolean(conversation.assignedTo) && conversation.assignedTo !== user.id;
  });

  readonly assignedToLabel = computed(() => {
    const conversation = this.conversation();
    return conversation?.assignedToName || conversation?.assignedToEmail || 'otro gestor';
  });

  isMine(message: ChatMessage): boolean {
    return message.senderUserId === this.auth.user()?.id;
  }

  onDraft(value: string): void {
    this.draft.set(value);
  }

  toggleAttachment(): void {
    this.attachmentOpen.update((open) => !open);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.sendError.set('');
    const fd = new FormData();
    fd.append('file', file);
    this.http.post<{url:string; name:string; size:number; mimeType?:string}>(`${environment.apiUrl}/uploads`, fd).subscribe({
      next: (res) => {
        this.pendingAttachment.set({ url: res.url, name: res.name || file.name, size: res.size, mimeType: res.mimeType });
        this.uploading.set(false);
        input.value = '';
      },
      error: () => {
        this.sendError.set('No se pudo subir el archivo.');
        this.uploading.set(false);
        input.value = '';
      }
    });
  }

  removeAttachment(): void {
    this.pendingAttachment.set(null);
  }

  canSend(): boolean {
    return !this.sending() && !this.uploading() && (this.draft().trim().length > 0 || !!this.pendingAttachment());
  }

  send(): void {
    if (!this.canSend()) {
      return;
    }

    const body = this.draft().trim() || (this.pendingAttachment() ? 'Archivo adjunto' : '');
    const attachment = this.pendingAttachment();
    const attachments: ChatAttachment[] | undefined = attachment ? [attachment] : undefined;

    this.sendError.set('');
    this.sending.set(true);

    this.chat
      .send(this.conversationId, { body, attachments })
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: (message) => {
          this.appendMessage(message);
          this.draft.set('');
          this.pendingAttachment.set(null);
          this.attachmentOpen.set(false);
          this.chat.markRead(this.conversationId).subscribe({ error: () => undefined });
          this.scrollToBottom();
        },
        error: (error: unknown) => {
          this.sendError.set(apiErrorMessage(error, 'No pudimos enviar el mensaje.'));
          this.loadConversation();
        },
      });
  }

  onEnter(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key === 'Enter' && !keyboardEvent.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  attachmentLabel(): string {
    return this.pendingAttachment()?.name ?? '';
  }

  fileName(attachment: ChatAttachment): string {
    if (attachment.name) {
      return attachment.name;
    }

    try {
      const parsed = new URL(attachment.url);
      return decodeURIComponent(
        parsed.pathname.split('/').filter(Boolean).pop() || parsed.hostname,
      );
    } catch {
      return attachment.url;
    }
  }

  validAttachment(): ChatAttachment | null {
    return this.pendingAttachment();
  }

  private connect(): void {
    const token = this.auth.session()?.accessToken;
    if (token) {
      this.chat.connect(token);
    }
    this.chat.joinConversation(this.conversationId);

    this.messageSubscription = this.chat.messages$.subscribe((message) => {
      if (message.conversationId === this.conversationId) {
        this.appendMessage(message);
        this.chat.markRead(this.conversationId).subscribe({ error: () => undefined });
        this.scrollToBottom();
      }
    });
  }

  private loadConversation(): void {
    this.chat.listConversations().subscribe({
      next: (conversations) => {
        const found = conversations.find((item) => item.id === this.conversationId) ?? null;
        this.conversation.set(found);
      },
      error: () => this.conversation.set(null),
    });
  }

  private loadMessages(): void {
    this.loading.set(true);
    this.error.set('');

    this.chat
      .listMessages(this.conversationId, { limit: 100 })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          const ascending = [...result.data].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
          );
          this.messages.set(ascending);
          this.chat.markRead(this.conversationId).subscribe({ error: () => undefined });
          this.scrollToBottom();
        },
        error: (error: unknown) => {
          this.messages.set([]);
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar la conversación. Intenta de nuevo.'),
          );
        },
      });
  }

  private appendMessage(message: ChatMessage): void {
    this.messages.update((messages) =>
      messages.some((item) => item.id === message.id) ? messages : [...messages, message],
    );
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const element = this.chatBody?.nativeElement;
      if (element) {
        element.scrollTop = element.scrollHeight;
      }
    }, 60);
  }
}
