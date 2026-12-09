import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AvatarComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mobileMenuOpen = signal(false);
  readonly canPublish = computed(
    () => this.auth.hasPermission('avisos.crear') || this.auth.hasPermission('avisos.moderar'),
  );
  readonly canManageDepartments = computed(() =>
    this.auth.hasPermission('departamentos.gestionar'),
  );
  readonly year = new Date().getFullYear();

  closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  logout(): void {
    this.auth.logout().subscribe({
      complete: () => {
        this.closeMenu();
        void this.router.navigateByUrl('/muro');
      },
    });
  }
}
