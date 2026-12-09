import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-heading',
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{ eyebrow() }}</span>
        <h1>{{ title() }}</h1>
        <p>{{ description() }}</p>
      </div>
      <div class="heading-actions">
        <ng-content />
      </div>
    </div>
  `,
})
export class PageHeadingComponent {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly description = input('');
}
