import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AppNotification } from '../../../core/models';
import { NotificationsService } from '../../../core/services/notifications.service';
import { IconsModule } from '../icons.module';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';

@Component({
  selector: 'app-notification-bell',
  imports: [IconsModule, TimeAgoPipe, RouterLink],
  template: `
    <div class="notification-wrap">
      <button
        type="button"
        class="icon-btn"
        aria-label="Notificaciones"
        [attr.aria-expanded]="open()"
        (click)="toggle()"
      >
        <lucide-icon name="bell" [size]="20" />
        @if (unread() > 0) {
          <span class="dot"></span>
        }
      </button>

      @if (open()) {
        <div class="notifications">
          <div class="notif-head">
            <strong>Notificaciones</strong>
            <a class="text-link" routerLink="/notifications" (click)="close()">Ver todas</a>
          </div>

          @if (unread() > 0) {
            <button type="button" class="text-link notif-mark" (click)="markAll()">
              Marcar todas como leídas
            </button>
          }
          @if (loading()) {
            <p class="notif-empty">Cargando…</p>
          } @else if (items().length === 0) {
            <p class="notif-empty">Sin notificaciones por ahora.</p>
          } @else {
            @for (item of items(); track item.id) {
              <button
                type="button"
                class="notif-item"
                [class.unread]="!item.readAt"
                (click)="openItem(item)"
              >
                <strong>{{ item.title }}</strong>
                <span>{{ item.body }}</span>
                <small>{{ item.createdAt | timeAgo }}</small>
              </button>
            }
          }
        </div>
      }
    </div>
  `,
})
export class NotificationBellComponent implements OnInit {
  private readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);

  readonly open = signal(false);
  readonly loading = signal(false);
  readonly items = signal<AppNotification[]>([]);
  readonly unread = signal(0);

  ngOnInit(): void {
    this.notifications.unreadCount().subscribe({
      next: (result) => this.unread.set(result.unread),
      error: () => this.unread.set(0),
    });
  }

  toggle(): void {
    const next = !this.open();
    this.open.set(next);

    if (next) {
      this.load();
    }
  }

  close(): void {
    this.open.set(false);
  }

  markAll(): void {
    this.notifications.markAllRead().subscribe({
      next: () => {
        this.unread.set(0);
        this.items.update((items) =>
          items.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })),
        );
      },
    });
  }

  openItem(item: AppNotification): void {
    if (!item.readAt) {
      this.notifications.markRead(item.id).subscribe({
        next: () => {
          this.unread.update((count) => Math.max(0, count - 1));
          this.items.update((items) =>
            items.map((current) =>
              current.id === item.id ? { ...current, readAt: new Date().toISOString() } : current,
            ),
          );
        },
      });
    }

    const conversationId =
      typeof item.data?.['conversationId'] === 'string' ? item.data['conversationId'] : null;

    if (conversationId) {
      this.open.set(false);
      void this.router.navigate(['/mensajes', conversationId]);
    }
  }

  private load(): void {
    this.loading.set(true);
    this.notifications
      .list({ limit: 8 })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => this.items.set(result.data),
        error: () => this.items.set([]),
      });
  }
}
