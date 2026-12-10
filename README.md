# UTT Connect · Frontend

Aplicación web y PWA de UTT Connect, construida con **Angular 21**, **Tailwind CSS 4**, **Firebase Authentication (magic link)** y SSR. Este entregable cubre la parte de **autenticación, sesión y perfil base** integrada con la API NestJS de UTT Connect.

## Requisitos

- Node.js 20+ (probado con Node 24)
- npm 11+
- Backend de UTT Connect corriendo (por defecto en `http://localhost:3000`)

## Configuración

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Configura el entorno en `src/environments/environment.development.ts` (desarrollo) o `src/environments/environment.ts` (producción):

   ```ts
   export const environment: AppEnvironment = {
     production: false,
     apiUrl: 'http://localhost:3000',
     allowedEmailDomains: ['uttcampus.edu.mx', 'utt.edu.mx'],
     magicLinkTtlMinutes: 15,
     firebase: {
       apiKey: '<FIREBASE_WEB_API_KEY>',
       authDomain: '<PROYECTO>.firebaseapp.com',
       projectId: '<PROYECTO>',
       appId: '<APP_ID>',
       messagingSenderId: '<SENDER_ID>',
     },
   };
   ```

   Las credenciales web de Firebase no son secretas, pero **no se versionan valores reales**: cada entorno completa las suyas. Deben pertenecer al **mismo proyecto de Firebase** que usa el backend (`FIREBASE_PROJECT_ID` y `FIREBASE_WEB_API_KEY`).

3. En el backend, configura:

   ```env
   FRONTEND_URL=http://localhost:4200
   FIREBASE_PROJECT_ID=<PROYECTO>
   FIREBASE_WEB_API_KEY=<FIREBASE_WEB_API_KEY>
   ALLOWED_EMAIL_DOMAINS=uttcampus.edu.mx,utt.edu.mx
   MAX_ACTIVE_SESSIONS=2
   ```

   El backend construye el `continueUrl` como
   `${FRONTEND_URL}/auth/callback?correlationId=...` y envía el enlace con
   `handleCodeInApp: true`.

## Desarrollo

```bash
npm start        # ng serve en http://localhost:4200
npm test         # pruebas unitarias con Vitest
npm run build    # build de producción + service worker
```

Si Firebase no está configurado, el backend puede devolver `devLink` en
desarrollo; la pantalla de acceso lo muestra como enlace alternativo.

## Flujo de autenticación

1. `/login`: se escribe el correo institucional y se llama a `POST /auth/magic-link`.
2. El backend genera y envía el enlace con Firebase Admin.
3. El enlace regresa a `/auth/callback` con el `oobCode` de Firebase.
4. El frontend completa el enlace con `signInWithEmailLink`, obtiene el ID token
   y lo canjea en `POST /auth/verify` por el JWT de la API.
5. La sesión se guarda en `localStorage` con un token validado y se adjunta a
   las llamadas de la API mediante un interceptor HTTP.
6. `/perfil`: consulta `GET /users/me`, permite editar el nombre
   (`PATCH /users/me`) y cerrar sesión (`POST /auth/logout`).

Reglas de seguridad implementadas en la UI:

- Solo correos de los dominios permitidos.
- El enlace mágico se completa únicamente en el navegador (Firebase se carga de
  forma diferida; SSR no lo ejecuta).
- Ante un `401` se limpia la sesión y se redirige a `/login` conservando la ruta.
- El backend limita a **2 sesiones activas**; el tercer inicio de sesión recibe
  `409 Conflict` y la UI lo explica sin cerrar las sesiones existentes.

## PWA

- `public/manifest.webmanifest` con iconos normales y maskable.
- Service worker generado desde `src/ngsw-config.json` y registrado en
  producción mediante `provideServiceWorker`.
- Instalable en escritorio y móvil; el app shell se precarga y los assets
  estáticos se cachean por demanda.

## Estructura

```text
src/app/
  core/
    guards/          # authGuard, guestGuard y saneado de returnUrl
    interceptors/    # JWT Bearer + manejo de 401
    models/          # contratos de la API
    services/        # AuthService, AuthApiService, FirebaseAuthService, SessionStorageService
    utils/           # correo, fechas, errores, JWT, roles, estados
    validators/      # validación de dominio institucional
  features/
    home/            # landing pública
    auth/            # login y callback del enlace mágico
    profile/         # perfil, roles, edición de nombre y logout
    not-found/
  shared/            # header, footer, marca y avatar
```

## Pruebas y calidad

```bash
npm test
npm run build
npx prettier --check "src/**/*.{ts,html,css}"
```
