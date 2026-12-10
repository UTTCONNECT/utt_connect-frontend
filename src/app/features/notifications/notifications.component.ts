import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AppNotification } from '../../core/models';
import { NotificationsService } from '../../core/services/notifications.service';
import { apiErrorMessage } from '../../core/utils/api-error.util';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { IconsModule } from '../../shared/ui/icons.module';
import { PageHeadingComponent } from '../../shared/ui/page-heading/page-heading.component';

@Component({
  selector: 'app-notifications',
  imports: [IconsModule, TimeAgoPipe, PageHeadingComponent],
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  private readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router);

  readonly items = signal<AppNotification[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly marking = signal(false);
  readonly unread = signal(0);

  ngOnInit(): void {
    this.load();
  }

  retry(): void {
    this.load();
  }

  markAll(): void {
    if (this.marking() || this.unread() === 0) {
      return;
    }

    this.marking.set(true);
    this.notifications
      .markAllRead()
      .pipe(finalize(() => this.marking.set(false)))
      .subscribe({
        next: () => {
          this.items.update((items) =>
            items.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })),
          );
          this.unread.set(0);
        },
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'No pudimos marcar las notificaciones.'));
        },
      });
  }

  open(item: AppNotification): void {
    if (!item.readAt) {
      this.notifications.markRead(item.id).subscribe({
        next: () => {
          this.items.update((items) =>
            items.map((current) =>
              current.id === item.id ? { ...current, readAt: new Date().toISOString() } : current,
            ),
          );
          this.unread.update((count) => Math.max(0, count - 1));
        },
        error: () => undefined,
      });
    }

    const conversationId =
      typeof item.data?.['conversationId'] === 'string' ? item.data['conversationId'] : null;

    if (conversationId) {
      void this.router.navigate(['/mensajes', conversationId]);
    }
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');

    this.notifications
      .list({ limit: 50 })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          this.items.set(result.data);
          this.unread.set(result.data.filter((item) => !item.readAt).length);
        },
        error: (error: unknown) => {
          this.items.set([]);
          this.unread.set(0);
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar las notificaciones. Intenta de nuevo.'),
          );
        },
      });
  }
}
