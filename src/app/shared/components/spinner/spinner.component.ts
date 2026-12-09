import { Component, input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  template: `
    <span class="inline-flex items-center gap-2 text-sm font-medium text-slate-500" role="status">
      <span
        class="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700"
        aria-hidden="true"
      ></span>
      {{ label() }}
    </span>
  `,
})
export class SpinnerComponent {
  readonly label = input('Cargando…');
}
