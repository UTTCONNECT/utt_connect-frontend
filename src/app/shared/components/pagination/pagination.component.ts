import { Component, computed, input, output } from '@angular/core';

interface PageItem {
  label: string;
  value: number | null;
  active: boolean;
}

function buildPages(current: number, total: number): PageItem[] {
  if (total <= 1) {
    return [];
  }

  const pages = new Set<number>([1, total, current]);
  for (let offset = 1; offset <= 1; offset += 1) {
    if (current - offset > 1) {
      pages.add(current - offset);
    }
    if (current + offset < total) {
      pages.add(current + offset);
    }
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const items: PageItem[] = [];

  sorted.forEach((page, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && page - previous > 1) {
      items.push({ label: '…', value: null, active: false });
    }
    items.push({
      label: String(page),
      value: page,
      active: page === current,
    });
  });

  return items;
}

@Component({
  selector: 'app-pagination',
  imports: [],
  template: `
    @if (items().length > 0) {
      <nav class="flex flex-wrap items-center justify-center gap-2" aria-label="Paginación">
        <button
          type="button"
          class="btn-ghost h-10 px-3 text-sm"
          [disabled]="page() <= 1"
          (click)="go(page() - 1)"
        >
          Anterior
        </button>

        @for (item of items(); track $index) {
          @if (item.value === null) {
            <span class="px-1 text-sm text-slate-400">{{ item.label }}</span>
          } @else {
            <button
              type="button"
              class="h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition"
              [class.bg-brand-700]="item.active"
              [class.text-white]="item.active"
              [class.hover:bg-brand-600]="item.active"
              [class.text-slate-600]="!item.active"
              [class.hover:bg-brand-50]="!item.active"
              [attr.aria-current]="item.active ? 'page' : null"
              (click)="go(item.value)"
            >
              {{ item.label }}
            </button>
          }
        }

        <button
          type="button"
          class="btn-ghost h-10 px-3 text-sm"
          [disabled]="page() >= totalPages()"
          (click)="go(page() + 1)"
        >
          Siguiente
        </button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  readonly items = computed(() => buildPages(this.page(), this.totalPages()));

  go(next: number): void {
    const target = Math.min(Math.max(next, 1), this.totalPages());
    if (target !== this.page()) {
      this.pageChange.emit(target);
    }
  }
}
