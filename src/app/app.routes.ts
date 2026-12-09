import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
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
        canActivate: [authGuard, permissionGuard('avisos.crear')],
        loadComponent: () =>
          import('./features/posts/post-form/post-form.component').then(
            (module) => module.PostFormComponent,
          ),
      },
      {
        path: 'muro/:id/editar',
        canActivate: [authGuard],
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
        path: 'departamentos',
        loadComponent: () =>
          import('./features/departments/departments-list/departments-list.component').then(
            (module) => module.DepartmentsListComponent,
          ),
      },
      {
        path: 'departamentos/nuevo',
        canActivate: [authGuard, permissionGuard('departamentos.gestionar')],
        loadComponent: () =>
          import('./features/departments/department-form/department-form.component').then(
            (module) => module.DepartmentFormComponent,
          ),
      },
      {
        path: 'departamentos/:id/editar',
        canActivate: [authGuard, permissionGuard('departamentos.gestionar')],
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
    ],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((module) => module.LoginComponent),
  },
  {
    path: 'auth/callback',
    loadComponent: () =>
      import('./features/auth/auth-callback/auth-callback.component').then(
        (module) => module.AuthCallbackComponent,
      ),
  },
  { path: '**', redirectTo: 'muro' },
];
