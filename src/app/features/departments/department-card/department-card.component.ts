import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Department } from '../../../core/models';

@Component({
  selector: 'app-department-card',
  imports: [RouterLink],
  template: `
    <article
      class="card group h-full p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5 sm:p-6"
    >
      <a
        [routerLink]="['/departamentos', department().id]"
        class="flex h-full flex-col rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        [attr.aria-label]="'Ver departamento ' + department().name"
      >
        <div class="flex items-start justify-between gap-4">
          @if (department().logoUrl) {
            <img
              [src]="department().logoUrl"
              [alt]="department().name"
              class="h-14 w-14 rounded-2xl border border-slate-100 object-cover"
              loading="lazy"
            />
          } @else {
            <span
              class="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-lg font-extrabold text-brand-800"
            >
              {{ initials() }}
            </span>
          }

          <span
            class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
            [class.bg-emerald-50]="department().isActive"
            [class.text-emerald-700]="department().isActive"
            [class.bg-slate-100]="!department().isActive"
            [class.text-slate-500]="!department().isActive"
          >
            <span
              class="h-1.5 w-1.5 rounded-full"
              [class.bg-emerald-500]="department().isActive"
              [class.bg-slate-400]="!department().isActive"
            ></span>
            {{ department().isActive ? 'Activo' : 'Inactivo' }}
          </span>
        </div>

        <h2
          class="mt-5 line-clamp-2 text-lg font-extrabold leading-snug tracking-tight text-slate-900 transition group-hover:text-brand-800"
        >
          {{ department().name }}
        </h2>

        <p class="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
          {{ department().description || 'Sin descripción por el momento.' }}
        </p>

        <div class="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span class="min-w-0 truncate text-xs font-medium text-slate-400">
            {{ department().isActive ? 'Departamento activo' : 'Departamento inactivo' }}
          </span>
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
export class DepartmentCardComponent {
  readonly department = input.required<Department>();

  readonly initials = computed(() => {
    const words = this.department().name.trim().split(/\s+/).filter(Boolean).slice(0, 2);

    return words.map((word) => word[0]?.toUpperCase() ?? '').join('') || 'UTT';
  });
}
