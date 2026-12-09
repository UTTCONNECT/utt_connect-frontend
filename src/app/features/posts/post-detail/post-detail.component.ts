import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Announcement } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ChatService } from '../../../core/services/chat.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import { AttachmentListComponent } from '../../../shared/components/attachment-list/attachment-list.component';
import { IconsModule } from '../../../shared/ui/icons.module';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';
import { AnnouncementService } from '../announcement.service';

@Component({
  selector: 'app-post-detail',
  imports: [RouterLink, DatePipe, AttachmentListComponent, IconsModule, TimeAgoPipe],
  templateUrl: './post-detail.component.html',
})
export class PostDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly announcements = inject(AnnouncementService);
  private readonly chat = inject(ChatService);
  readonly auth = inject(AuthService);

  readonly post = signal<Announcement | null>(null);
  readonly loading = signal(true);
  readonly archiving = signal(false);
  readonly contacting = signal(false);
  readonly error = signal('');
  readonly actionError = signal('');

  readonly canModify = computed(() => {
    const post = this.post();
    const user = this.auth.user();
    if (!post || !user) {
      return false;
    }

    return post.authorUserId === user.id || this.auth.hasPermission('avisos.moderar');
  });

  readonly canContact = computed(
    () => this.auth.hasPermission('chat.iniciar') || this.auth.isManager(),
  );

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      void this.router.navigateByUrl('/muro');
      return;
    }

    this.load(id);
  }

  contact(): void {
    const post = this.post();
    if (!post || this.contacting()) {
      return;
    }

    this.actionError.set('');
    this.contacting.set(true);

    this.chat
      .startConversation({ departmentId: post.departmentId, title: post.title })
      .pipe(finalize(() => this.contacting.set(false)))
      .subscribe({
        next: (conversation) => {
          void this.router.navigate(['/mensajes', conversation.id]);
        },
        error: (error: unknown) => {
          this.actionError.set(
            apiErrorMessage(error, 'No pudimos abrir la conversación con el departamento.'),
          );
        },
      });
  }

  archive(): void {
    const post = this.post();
    if (!post) {
      return;
    }

    const confirmed =
      typeof window === 'undefined' ||
      window.confirm(
        '¿Archivar este aviso? Dejará de mostrarse en el muro, pero no se borrará de la base de datos.',
      );

    if (!confirmed) {
      return;
    }

    this.archiving.set(true);
    this.actionError.set('');

    this.announcements
      .remove(post.id)
      .pipe(finalize(() => this.archiving.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/muro');
        },
        error: (error: unknown) => {
          this.actionError.set(apiErrorMessage(error, 'No pudimos archivar el aviso.'));
        },
      });
  }

  private load(id: string): void {
    this.loading.set(true);
    this.error.set('');

    this.announcements
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (post) => this.post.set(post),
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(
              error,
              'No pudimos cargar este aviso. Puede que ya no esté disponible.',
            ),
          );
        },
      });
  }
}
