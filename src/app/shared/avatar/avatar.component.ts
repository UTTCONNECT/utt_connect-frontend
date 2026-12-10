import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { getInitials } from '../../core/utils/initials.util';

type AvatarSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-avatar',
  template: `
    <span
      class="avatar"
      [attr.data-size]="size()"
      role="img"
      [attr.aria-label]="'Foto de perfil de ' + (name() || email() || 'usuario')"
    >
      {{ initials() }}
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      .avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        background: linear-gradient(135deg, var(--primary-bright), var(--primary-strong));
        color: #fff;
        font-weight: 700;
        letter-spacing: 0.02em;
        user-select: none;
        box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.7);
      }

      .avatar[data-size='sm'] {
        width: 2.25rem;
        height: 2.25rem;
        font-size: 0.75rem;
      }

      .avatar[data-size='md'] {
        width: 2.75rem;
        height: 2.75rem;
        font-size: 0.9375rem;
      }

      .avatar[data-size='lg'] {
        width: 5rem;
        height: 5rem;
        font-size: 1.75rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  readonly name = input<string | null | undefined>(null);
  readonly email = input<string | null | undefined>(null);
  readonly size = input<AvatarSize>('md');

  readonly initials = computed(() => getInitials(this.name(), this.email()));
}
