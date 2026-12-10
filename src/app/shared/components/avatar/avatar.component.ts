import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  template: `
    @if (src()) {
      <img
        [src]="src()"
        [alt]="name()"
        class="h-11 w-11 rounded-2xl object-cover ring-2 ring-white"
        loading="lazy"
      />
    } @else {
      <span
        class="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100 text-sm font-bold text-brand-800 ring-2 ring-white"
        [attr.aria-label]="name()"
      >
        {{ initials() }}
      </span>
    }
  `,
})
export class AvatarComponent {
  readonly name = input('');
  readonly src = input<string | null>(null);

  readonly initials = computed(() => {
    const words = this.name().trim().split(/\s+/).filter(Boolean).slice(0, 2);

    if (words.length === 0) {
      return '?';
    }

    return words.map((word) => word[0]?.toUpperCase() ?? '').join('');
  });
}
