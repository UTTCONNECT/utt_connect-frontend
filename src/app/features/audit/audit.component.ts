import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuditEvent, AuditEventType } from '../../core/models';
import { AuditService } from '../../core/services/audit.service';
import { apiErrorMessage } from '../../core/utils/api-error.util';
import { IconsModule } from '../../shared/ui/icons.module';
import { NotificationBellComponent } from '../../shared/ui/notification-bell/notification-bell.component';
import { PageHeadingComponent } from '../../shared/ui/page-heading/page-heading.component';

type SuccessFilter = 'all' | 'true' | 'false';

@Component({
  selector: 'app-audit',
  imports: [FormsModule, DatePipe, IconsModule, PageHeadingComponent, NotificationBellComponent],
  templateUrl: './audit.component.html',
})
export class AuditComponent implements OnInit {
  private readonly audit = inject(AuditService);

  readonly events = signal<AuditEvent[]>([]);
  readonly types = signal<AuditEventType[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly eventTypeCode = signal('');
  readonly successFilter = signal<SuccessFilter>('all');
  readonly page = signal(1);
  readonly total = signal(0);
  readonly totalPages = signal(0);
  readonly limit = 20;

  readonly metrics = computed(() => {
    const list = this.events();
    return {
      total: this.total(),
      succeeded: list.filter((event) => event.succeeded).length,
      failed: list.filter((event) => !event.succeeded).length,
    };
  });

  ngOnInit(): void {
    this.loadTypes();
    this.load();
  }

  onTypeChange(value: string): void {
    this.eventTypeCode.set(value);
    this.page.set(1);
    this.load();
  }

  onSuccessChange(value: string): void {
    this.successFilter.set(value === 'true' || value === 'false' ? value : 'all');
    this.page.set(1);
    this.load();
  }

  goToPage(page: number): void {
    const target = Math.min(Math.max(page, 1), Math.max(this.totalPages(), 1));
    if (target === this.page()) {
      return;
    }
    this.page.set(target);
    this.load();
  }

  retry(): void {
    this.load();
  }

  exportCsv(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const header = 'Evento,Fecha y hora,Actor,Recurso,IP,Resultado';
    const rows = this.events().map((event) =>
      [
        event.eventTypeCode,
        new Date(event.occurredAt).toISOString(),
        event.actorUserId ?? '—',
        [event.resourceType, event.resourceId].filter(Boolean).join(':') || '—',
        event.sourceIp ?? '—',
        event.succeeded ? 'Correcto' : 'Rechazado',
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    );

    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'auditoria-utt.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  shortId(id: string | null | undefined): string {
    if (!id) {
      return '—';
    }
    return id.length > 10 ? `${id.slice(0, 8)}…` : id;
  }

  private loadTypes(): void {
    this.audit.listEventTypes().subscribe({
      next: (result) => this.types.set(result.data),
      error: () => this.types.set([]),
    });
  }

  private load(): void {
    this.loading.set(true);
    this.error.set('');

    const success = this.successFilter();

    this.audit
      .listEvents({
        eventTypeCode: this.eventTypeCode() || undefined,
        succeeded: success === 'all' ? undefined : success === 'true',
        page: this.page(),
        limit: this.limit,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          this.events.set(result.data);
          this.total.set(result.total);
          this.totalPages.set(result.totalPages);
        },
        error: (error: unknown) => {
          this.events.set([]);
          this.total.set(0);
          this.totalPages.set(0);
          this.error.set(
            apiErrorMessage(error, 'No pudimos cargar la auditoría. Intenta de nuevo.'),
          );
        },
      });
  }
}
