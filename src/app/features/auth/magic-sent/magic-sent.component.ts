import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { apiErrorMessage } from '../../../core/utils/api-error.util';
import {
  MagicLinkFlow,
  readMagicLinkFlow,
  saveMagicLinkFlow,
} from '../../../core/utils/magic-link-flow.util';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';

@Component({
  selector: 'app-magic-sent',
  imports: [RouterLink, BrandComponent, IconsModule],
  templateUrl: './magic-sent.component.html',
})
export class MagicSentComponent {
  private readonly auth = inject(AuthService);

  readonly flow = signal<MagicLinkFlow | null>(readMagicLinkFlow());
  readonly resent = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');

  resend(): void {
    const current = this.flow();
    if (!current?.email || this.loading()) {
      return;
    }

    this.error.set('');
    this.loading.set(true);

    this.auth
      .requestMagicLink(current.email)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          const updated = { ...current, devLink: result.devLink };
          this.flow.set(updated);
          saveMagicLinkFlow(updated);
          this.resent.set(true);
        },
        error: (error: unknown) => {
          this.error.set(
            apiErrorMessage(error, 'No pudimos reenviar el enlace. Intenta de nuevo.'),
          );
        },
      });
  }
}
