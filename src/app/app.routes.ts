import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { permissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/public/landing/landing.component').then(
        (module) => module.LandingComponent,
      ),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login.component').then((module) => module.LoginComponent),
  },
  {
    path: 'registro',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (module) => module.RegisterComponent,
      ),
  },
  {
    path: 'recuperar',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/recover/recover.component').then((module) => module.RecoverComponent),
  },
  {
    path: 'acceso/enviado',
    loadComponent: () =>
      import('./features/auth/magic-sent/magic-sent.component').then(
        (module) => module.MagicSentComponent,
      ),
  },
  {
    path: 'acceso/error',
    loadComponent: () =>
      import('./features/auth/magic-error/magic-error.component').then(
        (module) => module.MagicErrorComponent,
      ),
  },
  {
    path: 'acceso/confirmado',
    loadComponent: () =>
      import('./features/auth/magic-success/magic-success.component').then(
        (module) => module.MagicSuccessComponent,
      ),
  },
  {
    path: 'auth/callback',
    loadComponent: () =>
      import('./features/auth/auth-callback/auth-callback.component').then(
        (module) => module.AuthCallbackComponent,
      ),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-shell/app-shell.component').then((module) => module.AppShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'muro' },
      {
        path: 'muro',
        loadComponent: () =>
          import('./features/posts/posts-feed/posts-feed.component').then(
            (module) => module.PostsFeedComponent,
          ),
      },
      {
        path: 'muro/nuevo',
        canActivate: [permissionGuard('avisos.crear')],
        loadComponent: () =>
          import('./features/posts/post-form/post-form.component').then(
            (module) => module.PostFormComponent,
          ),
      },
      {
        path: 'muro/:id/editar',
        canActivate: [permissionGuard('avisos.editar.propios')],
        loadComponent: () =>
          import('./features/posts/post-form/post-form.component').then(
            (module) => module.PostFormComponent,
          ),
      },
      {
        path: 'muro/:id',
        loadComponent: () =>
          import('./features/posts/post-detail/post-detail.component').then(
            (module) => module.PostDetailComponent,
          ),
      },
      {
        path: 'mensajes',
        loadComponent: () =>
          import('./features/chat/messages/messages.component').then(
            (module) => module.MessagesComponent,
          ),
      },
      {
        path: 'mensajes/:id',
        loadComponent: () =>
          import('./features/chat/chat/chat.component').then((module) => module.ChatComponent),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/profile/profile.component').then((module) => module.ProfileComponent),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (module) => module.NotificationsComponent,
          ),
      },
      {
        path: 'departamentos',
        loadComponent: () =>
          import('./features/departments/departments-list/departments-list.component').then(
            (module) => module.DepartmentsListComponent,
          ),
      },
      {
        path: 'departamentos/nuevo',
        canActivate: [permissionGuard('departamentos.gestionar')],
        loadComponent: () =>
          import('./features/departments/department-form/department-form.component').then(
            (module) => module.DepartmentFormComponent,
          ),
      },
      {
        path: 'departamentos/:id/editar',
        canActivate: [permissionGuard('departamentos.gestionar')],
        loadComponent: () =>
          import('./features/departments/department-form/department-form.component').then(
            (module) => module.DepartmentFormComponent,
          ),
      },
      {
        path: 'departamentos/:id',
        loadComponent: () =>
          import('./features/departments/department-detail/department-detail.component').then(
            (module) => module.DepartmentDetailComponent,
          ),
      },
      {
        path: 'cuentas',
        canActivate: [permissionGuard('usuarios.gestionar')],
        loadComponent: () =>
          import('./features/accounts/accounts.component').then(
            (module) => module.AccountsComponent,
          ),
      },
      {
        path: 'auditoria',
        canActivate: [permissionGuard('auditoria.ver')],
        loadComponent: () =>
          import('./features/audit/audit.component').then((module) => module.AuditComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
