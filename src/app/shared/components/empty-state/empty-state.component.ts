import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div
      class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center"
    >
      <div class="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          class="h-7 w-7"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M4.5 6.75A2.25 2.25 0 0 1 6.75 4.5h10.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25H6.75a2.25 2.25 0 0 1-2.25-2.25V6.75Z"
          />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M8.25 9h7.5M8.25 12h7.5M8.25 15h4.5"
          />
        </svg>
      </div>
      <h2 class="text-lg font-bold text-slate-900">{{ title() }}</h2>
      @if (message()) {
        <p class="mt-2 max-w-md text-sm leading-6 text-slate-500">
          {{ message() }}
        </p>
      }
      <div class="mt-6">
        <ng-content />
      </div>
    </div>
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly message = input('');
}
