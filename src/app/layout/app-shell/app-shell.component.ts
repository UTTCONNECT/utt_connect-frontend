import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { IconsModule } from '../../shared/ui/icons.module';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  exact: boolean;
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconsModule],
  templateUrl: './app-shell.component.html',
})
export class AppShellComponent {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  readonly initials = computed(() => {
    const name = this.auth.displayName().trim();
    if (!name) {
      return 'UT';
    }

    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('');
  });

  readonly nav = computed<NavItem[]>(() => {
    if (this.auth.isAdmin()) {
      return [
        { path: '/muro', label: 'Publicaciones', icon: 'layout-dashboard', exact: true },
        { path: '/departamentos', label: 'Departamentos', icon: 'building-2', exact: false },
        { path: '/cuentas', label: 'Cuentas', icon: 'users', exact: false },
        { path: '/auditoria', label: 'Auditoría', icon: 'shield-check', exact: false },
      ];
    }

    if (this.auth.isManager()) {
      return [
        { path: '/muro', label: 'Avisos', icon: 'layout-dashboard', exact: true },
        { path: '/mensajes', label: 'Mensajes', icon: 'message-circle', exact: false },
        { path: '/departamentos', label: 'Directorio', icon: 'building-2', exact: false },
        { path: '/perfil', label: 'Mi perfil', icon: 'user-cog', exact: false },
      ];
    }

    return [
      { path: '/muro', label: 'Avisos', icon: 'layout-dashboard', exact: true },
      { path: '/mensajes', label: 'Mensajes', icon: 'message-circle', exact: false },
      { path: '/departamentos', label: 'Directorio', icon: 'building-2', exact: false },
    ];
  });

  logout(): void {
    this.auth.logout().subscribe(() => {
      void this.router.navigateByUrl('/');
    });
  }
}
