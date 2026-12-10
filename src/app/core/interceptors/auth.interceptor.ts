import { inject, PLATFORM_ID } from '@angular/core';
import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SessionStorageService } from '../services/session-storage.service';

function isApiRequest(url: string): boolean {
  return url.startsWith(environment.apiUrl);
}

function isPublicAuthCall(url: string): boolean {
  return url.includes('/auth/verify') || url.includes('/auth/magic-link');
}

/**
 * Adjunta el JWT a las llamadas a nuestra API y, ante un 401, limpia la sesión
 * y regresa a la pantalla de inicio de sesión conservando la ruta solicitada.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const storage = inject(SessionStorageService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  const token = storage.token();
  const authenticatedRequest =
    token && isApiRequest(request.url)
      ? request.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
        })
      : request;

  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      const isUnauthorized = error instanceof HttpErrorResponse && error.status === 401;

      if (isUnauthorized && isApiRequest(request.url) && !isPublicAuthCall(request.url)) {
        storage.clearSession();

        if (isPlatformBrowser(platformId)) {
          const currentUrl = router.url;
          const isAuthScreen =
            currentUrl.startsWith('/login') || currentUrl.startsWith('/auth/callback');
          if (!isAuthScreen) {
            void router
              .navigate(['/login'], {
                queryParams: currentUrl && currentUrl !== '/' ? { returnUrl: currentUrl } : {},
              })
              .catch(() => undefined);
          }
        }
      }

      return throwError(() => error);
    }),
  );
};
