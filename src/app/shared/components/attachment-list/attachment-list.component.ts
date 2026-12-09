import { Component, input } from '@angular/core';
import { AnnouncementAttachment } from '../../../core/models';
import { FileSizePipe } from '../../pipes/file-size.pipe';

@Component({
  selector: 'app-attachment-list',
  imports: [FileSizePipe],
  template: `
    @if (attachments().length > 0) {
      <ul class="space-y-2">
        @for (attachment of attachments(); track attachment.url; let index = $index) {
          <li>
            <a
              [href]="attachment.url"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-brand-200 hover:bg-brand-50/40"
            >
              <span
                class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  class="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.12 2.122l7.81-7.81"
                  />
                </svg>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold text-slate-700">
                  {{ attachment.name || nameFromUrl(attachment.url) }}
                </span>
                <span class="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span>Adjunto {{ index + 1 }}</span>
                  @if (attachment.size) {
                    <span aria-hidden="true">·</span>
                    <span>{{ attachment.size | fileSize }}</span>
                  }
                </span>
              </span>
              <span
                class="text-xs font-bold text-brand-700 opacity-0 transition group-hover:opacity-100"
              >
                Abrir
              </span>
            </a>
          </li>
        }
      </ul>
    }
  `,
})
export class AttachmentListComponent {
  readonly attachments = input.required<AnnouncementAttachment[]>();

  nameFromUrl(url: string): string {
    try {
      const parsed = new URL(url);
      const lastSegment = parsed.pathname.split('/').filter(Boolean).pop();
      return lastSegment ? decodeURIComponent(lastSegment) : parsed.hostname;
    } catch {
      return url;
    }
  }
}
