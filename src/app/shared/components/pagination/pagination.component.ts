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
  if (current - 1 > 1) {
    pages.add(current - 1);
  }
  if (current + 1 < total) {
    pages.add(current + 1);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const items: PageItem[] = [];

  sorted.forEach((page, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && page - previous > 1) {
      items.push({ label: '…', value: null, active: false });
    }
    items.push({ label: String(page), value: page, active: page === current });
  });

  return items;
}

@Component({
  selector: 'app-pagination',
  template: `
    @if (items().length > 0) {
      <nav class="pagination" aria-label="Paginación">
        <button
          type="button"
          class="btn btn-ghost"
          [disabled]="page() <= 1"
          (click)="go(page() - 1)"
        >
          Anterior
        </button>

        @for (item of items(); track $index) {
          @if (item.value === null) {
            <span class="pagination-gap">{{ item.label }}</span>
          } @else {
            <button
              type="button"
              class="pagination-page"
              [class.active]="item.active"
              [attr.aria-current]="item.active ? 'page' : null"
              (click)="go(item.value)"
            >
              {{ item.label }}
            </button>
          }
        }

        <button
          type="button"
          class="btn btn-ghost"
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
