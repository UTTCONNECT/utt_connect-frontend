import { Component, input } from '@angular/core';
import { AnnouncementAttachment } from '../../../core/models';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import { IconsModule } from '../../ui/icons.module';

@Component({
  selector: 'app-attachment-list',
  imports: [FileSizePipe, IconsModule],
  template: `
    @if (attachments().length > 0) {
      <div class="attachment-list">
        @for (attachment of attachments(); track attachment.url) {
          <a
            [href]="attachment.url"
            target="_blank"
            rel="noopener noreferrer"
            class="attachment"
          >
            <lucide-icon name="file-text" [size]="20" />
            <span>
              <b>{{ attachment.name || nameFromUrl(attachment.url) }}</b>
              <small>
                {{ attachment.size ? (attachment.size | fileSize) + ' · ' : '' }}Adjunto
              </small>
            </span>
            <lucide-icon name="download" [size]="18" />
          </a>
        }
      </div>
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
