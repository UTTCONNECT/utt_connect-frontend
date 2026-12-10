import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { readMagicLinkFlow } from '../../../core/utils/magic-link-flow.util';
import { BrandComponent } from '../../../shared/ui/brand/brand.component';
import { IconsModule } from '../../../shared/ui/icons.module';

@Component({
  selector: 'app-magic-success',
  imports: [RouterLink, BrandComponent, IconsModule],
  templateUrl: './magic-success.component.html',
})
export class MagicSuccessComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly authenticated = signal(false);

  ngOnInit(): void {
    if (!this.auth.isAuthenticated()) {
      return;
    }

    this.authenticated.set(true);
    const returnUrl = readMagicLinkFlow()?.returnUrl ?? '/muro';

    this.timer = setTimeout(() => {
      void this.router.navigateByUrl(returnUrl, { replaceUrl: true });
    }, 1400);
  }

  goNow(): void {
    const returnUrl = readMagicLinkFlow()?.returnUrl ?? '/muro';
    void this.router.navigateByUrl(returnUrl, { replaceUrl: true });
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  }
}
