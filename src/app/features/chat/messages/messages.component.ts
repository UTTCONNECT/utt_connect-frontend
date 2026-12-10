import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, Subscription } from 'rxjs';
import { ChatMessage, Conversation } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ChatService } from '../../../core/services/chat.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';
import { IconsModule } from '../../../shared/ui/icons.module';
import { NotificationBellComponent } from '../../../shared/ui/notification-bell/notification-bell.component';
import { PageHeadingComponent } from '../../../shared/ui/page-heading/page-heading.component';

@Component({
  selector: 'app-messages',
  imports: [RouterLink, IconsModule, TimeAgoPipe, PageHeadingComponent, NotificationBellComponent],
  templateUrl: './messages.component.html',
})
export class MessagesComponent implements OnInit, OnDestroy {
  private readonly chat = inject(ChatService);
  readonly auth = inject(AuthService);

  readonly conversations = signal<Conversation[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  private messageSubscription: Subscription | null = null;

  readonly headings = computed(() => {
    if (this.auth.isAdmin()) {
      return {
        eyebrow: 'Mensajería del sistema',
        title: 'Conversaciones',
        description: 'Supervisa las conversaciones abiertas con los departamentos.',
      };
    }
    if (this.auth.isManager()) {
      return {
        eyebrow: 'Solicitudes de la comunidad',
        title: 'Bandeja de atención',
        description: 'Responde y da seguimiento a las solicitudes recibidas.',
      };
    }
    return {
      eyebrow: 'Mensajería privada',
      title: 'Chats con departamentos',
      description: 'Conversaciones privadas con áreas de la universidad.',
    };
  });

  ngOnInit(): void {
    this.connect();
    this.load();
    this.messageSubscription = this.chat.messages$.subscribe((message) => {
      this.applyIncoming(message);
    });
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  retry(): void {
    this.load();
  }

  titleFor(conversation: Conversation): string {
    const userId = this.auth.user()?.id;
    if (this.auth.isManager() && conversation.createdBy !== userId) {
      return (
        conversation.createdByName ||
        conversation.createdByEmail ||
        conversation.title ||
        'Conversación'
      );
    }
    return conversation.departmentName || conversation.title || 'Conversación';
  }

  preview(conversation: Conversation): string {
    return conversation.lastMessage?.trim() || 'Sin mensajes todavía.';
  }

  timestamp(conversation: Conversation): string {
    return conversation.lastMessageAt || conversation.createdAt;
  }

  private connect(): void {
    const token = this.auth.session()?.accessToken;
    if (token) {
      this.chat.connect(token);
    }
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');

    this.chat
      .listConversations()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (conversations) => {
          this.conversations.set(conversations);
        },
        error: (error: unknown) => {
          this.conversations.set([]);
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar las conversaciones. Intenta de nuevo.'),
          );
        },
      });
  }

  private applyIncoming(message: ChatMessage): void {
    this.conversations.update((conversations) =>
      conversations.map((conversation) =>
        conversation.id === message.conversationId
          ? {
              ...conversation,
              lastMessage: message.body,
              lastMessageAt: message.createdAt,
              unread: conversation.unread + 1,
            }
          : conversation,
      ),
    );
  }
}
