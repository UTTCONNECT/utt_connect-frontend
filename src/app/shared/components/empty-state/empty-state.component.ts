import { Component, input } from '@angular/core';
import { IconsModule } from '../../ui/icons.module';

@Component({
  selector: 'app-empty-state',
  imports: [IconsModule],
  template: `
    <div class="empty">
      <lucide-icon name="inbox" [size]="34" />
      <h2>{{ title() }}</h2>
      @if (message()) {
        <p>{{ message() }}</p>
      }
      <div>
        <ng-content />
      </div>
    </div>
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly message = input('');
}
