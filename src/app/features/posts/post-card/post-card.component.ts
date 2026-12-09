import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Announcement } from '../../../core/models';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink, AvatarComponent, TimeAgoPipe],
  template: `
    <article
      class="card group h-full p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5 sm:p-6"
    >
      <a
        [routerLink]="['/muro', post().id]"
        class="flex h-full flex-col rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        [attr.aria-label]="'Leer aviso: ' + post().title"
      >
        <div class="flex items-center justify-between gap-3">
          <span
            class="inline-flex max-w-[70%] items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800"
          >
            <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"></span>
            <span class="truncate">{{ post().departmentName || 'Departamento' }}</span>
          </span>
          <span class="shrink-0 text-[11px] font-medium text-slate-400">
            {{ post().publishedAt | timeAgo }}
          </span>
        </div>

        <h2
          class="mt-4 line-clamp-2 text-lg font-extrabold leading-snug tracking-tight text-slate-900 transition group-hover:text-brand-800"
        >
          {{ post().title }}
        </h2>

        <p class="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
          {{ excerpt() }}
        </p>

        <div class="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div class="flex min-w-0 items-center gap-2.5">
            <app-avatar [name]="post().authorName || 'UTT'" />
            <div class="min-w-0">
              <p class="truncate text-xs font-bold text-slate-700">
                {{ post().authorName || 'Comunidad UTT' }}
              </p>
              @if (post().attachments.length > 0) {
                <p class="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    class="h-3 w-3"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.12 2.122l7.81-7.81"
                    />
                  </svg>
                  {{ post().attachments.length }} adjunto{{
                    post().attachments.length === 1 ? '' : 's'
                  }}
                </p>
              }
            </div>
          </div>

          <span
            class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-brand-700 group-hover:text-white"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="h-4 w-4"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M13.5 5.25 20.25 12l-6.75 6.75M20.25 12H3.75"
              />
            </svg>
          </span>
        </div>
      </a>
    </article>
  `,
})
export class PostCardComponent {
  readonly post = input.required<Announcement>();

  readonly excerpt = computed(() => {
    const body = this.post().body.replace(/\s+/g, ' ').trim();
    return body.length > 170 ? `${body.slice(0, 170).trimEnd()}…` : body;
  });
}
