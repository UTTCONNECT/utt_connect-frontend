import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-brand',
  imports: [RouterLink],
  template: `
    <a class="brand" routerLink="/" aria-label="UTT Connect, ir al inicio">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="10" fill="url(#brand-gradient)" />
          <path
            d="M10.5 10.5v6.25a5.5 5.5 0 0 0 11 0V10.5"
            stroke="#ffffff"
            stroke-width="2.6"
            stroke-linecap="round"
          />
          <circle cx="21.5" cy="10.5" r="1.9" fill="#9fe3d3" />
          <defs>
            <linearGradient
              id="brand-gradient"
              x1="0"
              y1="0"
              x2="32"
              y2="32"
              gradientUnits="userSpaceOnUse"
            >
              <stop stop-color="#1f9f86" />
              <stop offset="1" stop-color="#145e56" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span class="brand-copy">
        <span class="brand-name">UTT Connect</span>
        <span class="brand-tagline">Comunidad universitaria</span>
      </span>
    </a>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.7rem;
        color: var(--heading);
        text-decoration: none;
        border-radius: 0.75rem;
      }

      .brand:hover {
        color: var(--heading);
      }

      .brand-mark {
        display: inline-flex;
        width: 2.5rem;
        height: 2.5rem;
        flex: 0 0 auto;
        filter: drop-shadow(0 6px 12px rgba(25, 116, 106, 0.25));
      }

      .brand-mark svg {
        width: 100%;
        height: 100%;
      }

      .brand-copy {
        display: flex;
        flex-direction: column;
        line-height: 1.1;
      }

      .brand-name {
        font-size: 1.0625rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }

      .brand-tagline {
        color: var(--muted);
        font-size: 0.6875rem;
        font-weight: 500;
        letter-spacing: 0.01em;
      }

      @media (max-width: 639px) {
        .brand-tagline {
          display: none;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandComponent {}
