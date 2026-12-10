import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <div class="container-page">
        <div class="not-found-card panel">
          <span class="not-found-code">404</span>
          <span class="eyebrow">Página no encontrada</span>
          <h1>Esta página no existe.</h1>
          <p class="lead">
            Puede que el enlace haya cambiado o que ya no esté disponible. Vuelve al inicio para
            seguir explorando UTT Connect.
          </p>
          <div class="not-found-actions">
            <a class="btn btn-primary btn-lg" routerLink="/">Volver al inicio</a>
            <a class="btn btn-ghost" routerLink="/login">Iniciar sesión</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .not-found {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 60vh;
        padding-block: 3rem;
      }

      .not-found-card {
        width: 100%;
        max-width: 34rem;
        margin-inline: auto;
        padding: 2.5rem 1.5rem;
        text-align: center;
      }

      .not-found-code {
        display: block;
        color: var(--primary-tint-strong);
        font-size: clamp(4rem, 12vw, 6rem);
        font-weight: 800;
        letter-spacing: -0.05em;
        line-height: 1;
        margin-bottom: 0.5rem;
      }

      .not-found-card .eyebrow {
        justify-content: center;
      }

      .not-found-card h1 {
        font-size: clamp(1.6rem, 4vw, 2.1rem);
        letter-spacing: -0.03em;
        margin: 0.7rem 0 0.7rem;
      }

      .not-found-card .lead {
        font-size: 0.95rem;
      }

      .not-found-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.6rem;
        margin-top: 1.5rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
