import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandComponent } from '../brand/brand.component';

@Component({
  selector: 'app-site-footer',
  imports: [BrandComponent, RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container-page footer-grid">
        <div class="footer-brand">
          <app-brand />
          <p>
            El espacio digital de la comunidad de la Universidad Tecnológica de Tula-Tepeji: avisos,
            servicios y comunicación en un solo lugar.
          </p>
        </div>

        <nav class="footer-column" aria-label="Plataforma">
          <h2>Plataforma</h2>
          <a routerLink="/">Inicio</a>
          <a routerLink="/" fragment="avisos">Avisos</a>
          <a routerLink="/" fragment="preguntas">Preguntas frecuentes</a>
        </nav>

        <nav class="footer-column" aria-label="Tu cuenta">
          <h2>Tu cuenta</h2>
          <a routerLink="/login">Iniciar sesión</a>
          <a routerLink="/perfil">Mi perfil</a>
        </nav>

        <div class="footer-column">
          <h2>Contacto</h2>
          <p class="footer-note">Control Escolar</p>
          <a href="mailto:control.escolar@utt.edu.mx">control.escolar@utt.edu.mx</a>
          <p class="footer-note">Soporte técnico</p>
          <a href="mailto:soporte@utt.edu.mx">soporte@utt.edu.mx</a>
        </div>
      </div>

      <div class="container-page footer-bottom">
        <p>© {{ year }} UTT Connect. Todos los derechos reservados.</p>
        <p>Hecho para la comunidad de la UTT.</p>
      </div>
    </footer>
  `,
  styles: [
    `
      :host {
        display: block;
        margin-top: auto;
      }

      .site-footer {
        border-top: 1px solid var(--border-soft);
        background: var(--surface);
        padding-top: 3rem;
      }

      .footer-grid {
        display: grid;
        gap: 2rem;
        padding-bottom: 2.5rem;
      }

      .footer-brand {
        display: grid;
        gap: 1rem;
        max-width: 22rem;
      }

      .footer-brand p {
        color: var(--muted);
        font-size: 0.875rem;
        line-height: 1.7;
      }

      .footer-column {
        display: grid;
        align-content: start;
        gap: 0.55rem;
      }

      .footer-column h2 {
        color: var(--heading);
        font-size: 0.8125rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        margin-bottom: 0.25rem;
        text-transform: uppercase;
      }

      .footer-column a {
        color: var(--muted-strong);
        font-size: 0.875rem;
        overflow-wrap: anywhere;
      }

      .footer-column a:hover {
        color: var(--primary);
      }

      .footer-note {
        color: var(--muted);
        font-size: 0.75rem;
        margin-top: 0.35rem;
      }

      .footer-bottom {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 1rem;
        justify-content: space-between;
        border-top: 1px solid var(--border-soft);
        padding-block: 1.25rem;
      }

      .footer-bottom p {
        color: var(--muted);
        font-size: 0.75rem;
      }

      @media (min-width: 640px) {
        .footer-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 1024px) {
        .footer-grid {
          grid-template-columns: 1.6fr repeat(3, minmax(0, 1fr));
          gap: 3rem;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooterComponent {
  protected readonly year = new Date().getFullYear();
}
