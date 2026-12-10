import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'UTT Connect · Comunidad universitaria',
    loadComponent: () => import('./features/home/home.page').then((module) => module.HomePage),
  },
  {
    path: 'login',
    title: 'Iniciar sesión · UTT Connect',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.page').then((module) => module.LoginPage),
  },
  {
    path: 'auth/callback',
    title: 'Validando acceso · UTT Connect',
    loadComponent: () =>
      import('./features/auth/auth-callback.page').then((module) => module.AuthCallbackPage),
  },
  {
    path: 'perfil',
    title: 'Mi perfil · UTT Connect',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile.page').then((module) => module.ProfilePage),
  },
  {
    path: '**',
    title: 'Página no encontrada · UTT Connect',
    loadComponent: () =>
      import('./features/not-found/not-found.page').then((module) => module.NotFoundPage),
  },
];
