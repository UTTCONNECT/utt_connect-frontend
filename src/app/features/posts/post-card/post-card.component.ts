import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Announcement } from '../../../core/models';
import { FileSizePipe } from '../../../shared/pipes/file-size.pipe';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';
import { IconsModule } from '../../../shared/ui/icons.module';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink, IconsModule, TimeAgoPipe, FileSizePipe],
  template: `
    <article class="post-card">
      <div class="post-meta">
        <span class="department-icon">
          <lucide-icon name="building-2" [size]="19" />
        </span>
        <div>
          <strong>{{ post().departmentName || 'Departamento' }}</strong>
          <small>
            {{ post().authorName || 'Comunidad UTT' }} · {{ post().publishedAt | timeAgo }}
          </small>
        </div>
        <span class="badge">Oficial</span>
        @if (canManagePost()) {
          <div class="post-menu">
            <button
              type="button"
              class="icon-btn"
              aria-label="Editar aviso"
              (click)="edit.emit(post())"
            >
              <lucide-icon name="edit-3" [size]="17" />
            </button>
            <button
              type="button"
              class="icon-btn danger"
              aria-label="Archivar aviso"
              (click)="remove.emit(post())"
            >
              <lucide-icon name="trash-2" [size]="17" />
            </button>
          </div>
        }
      </div>

      <h2>
        <a [routerLink]="['/muro', post().id]">{{ post().title }}</a>
      </h2>
      <p>{{ excerpt() }}</p>

      @if (attachment(); as file) {
        <a class="attachment" [href]="file.url" target="_blank" rel="noopener noreferrer">
          <lucide-icon name="file-text" [size]="20" />
          <span>
            <b>{{ file.name || nameFromUrl(file.url) }}</b>
            <small> {{ file.size ? (file.size | fileSize) + ' · ' : '' }}Adjunto </small>
          </span>
          <lucide-icon name="download" [size]="18" />
        </a>
      }

      <div class="post-actions">
        <a class="btn btn-ghost" [routerLink]="['/muro', post().id]">Ver más</a>
        @if (canContact()) {
          <button
            type="button"
            class="btn btn-secondary"
            [disabled]="contacting()"
            (click)="contact.emit(post())"
          >
            <lucide-icon name="message-circle" [size]="17" />
            {{ contacting() ? 'Abriendo…' : 'Contactar' }}
          </button>
        }
      </div>
    </article>
  `,
})
export class PostCardComponent {
  readonly post = input.required<Announcement>();
  readonly canManage = input(false);
  readonly currentUserId = input<string | null>(null);
  readonly canContact = input(false);
  readonly contacting = input(false);

  readonly edit = output<Announcement>();
  readonly remove = output<Announcement>();
  readonly contact = output<Announcement>();

  readonly canManagePost = computed(() => this.canManage() && !!this.currentUserId() && this.post().authorUserId === this.currentUserId());

  readonly excerpt = computed(() => {
    const body = this.post().body.replace(/\s+/g, ' ').trim();
    return body.length > 190 ? `${body.slice(0, 190).trimEnd()}…` : body;
  });

  readonly attachment = computed(() => this.post().attachments?.[0] ?? null);

  nameFromUrl(url: string): string {
    try {
      const parsed = new URL(url);
      const last = parsed.pathname.split('/').filter(Boolean).pop();
      return last ? decodeURIComponent(last) : parsed.hostname;
    } catch {
      return url;
    }
  }
}
