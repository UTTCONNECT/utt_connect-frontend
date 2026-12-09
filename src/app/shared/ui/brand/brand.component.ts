import { Component, input } from '@angular/core';
import { IconsModule } from '../icons.module';

@Component({
  selector: 'app-brand',
  imports: [IconsModule],
  template: `
    <span class="brand-mark">
      <lucide-icon name="graduation-cap" [size]="24" />
    </span>
    <span>
      <strong>UTT Connect</strong>
      @if (!compact()) {
        <small>Comunidad universitaria</small>
      }
    </span>
  `,
  host: {
    class: 'brand',
  },
})
export class BrandComponent {
  readonly compact = input(false);
}
