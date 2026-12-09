# UTT Connect — Frontend

Aplicación web mobile-first para el **Muro institucional** y el **Directorio de
departamentos** de la Universidad Tecnológica de Tijuana. Construida con
**Angular 21** (standalone, signals y control flow) y **Tailwind CSS 4**.

## Requisitos

- Node.js 20+ (probado con Node 24).
- Backend de UTT Connect disponible en `http://localhost:3000`.

## Configuración

El endpoint del API y la API key de Firebase viven en
`src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  firebaseApiKey: '',
};
```

> No se versionan `.env`, credenciales ni `node_modules`. La `apiKey` de
> Firebase puede omitirse: el callback de autenticación la toma de la URL que
> genera el enlace mágico.

## Scripts

```bash
npm install       # instala dependencias
npm start         # servidor de desarrollo en http://localhost:4200
npm run build     # build de producción
npm test          # pruebas unitarias (Vitest)
```

## Autenticación

El acceso usa **enlace mágico**:

1. `POST /auth/magic-link` solicita el enlace para un correo institucional.
2. El enlace de Firebase regresa a `/auth/callback`.
3. El callback intercambia el `oobCode` con Identity Toolkit y valida el
   `idToken` contra `POST /auth/verify`.
4. El JWT se guarda con `SessionStore` y se adjunta en cada petición mediante
   `authInterceptor`.
5. `AuthService.refresh()` consulta `GET /auth/me` para mantener roles y
   permisos al día.

También existe un campo de respaldo para pegar un `idToken` manualmente, útil
mientras se configura Firebase.

## Estructura

```
src/app/
  core/           modelos, servicios, guardas, interceptores y utilidades
  features/
    auth/         login y callback del enlace mágico
    posts/        muro: feed, tarjeta, detalle y formulario de avisos
    departments/  directorio: lista, tarjeta, detalle y formulario
  layout/         shell con navegación y cabecera
  shared/         componentes y pipes reutilizables
```

En la interfaz los avisos del backend (`announcements`) se muestran como
publicaciones del muro.

## Funcionalidad

### Muro

- Feed paginado con búsqueda y filtro por departamento.
- Crear y editar avisos con adjuntos por URL pública (máximo **10 MB** por
  archivo).
- Detalle del aviso, edición para autor/moderador y archivado.

### Departamentos

- Directorio con búsqueda, filtro de inactivos y paginación.
- Detalle con gestores asignados y avisos recientes.
- Alta, edición y archivado (solo con permiso `departamentos.gestionar`).
- Asignación y remoción de gestores por UUID.

## PWA

La app incluye `public/manifest.webmanifest` y un service worker propio
(`public/sw.js`) que cachea el shell y deja pasar sin caché las peticiones al
API. El service worker se registra solo en producción.

## Permisos

La UI respeta los permisos que entrega el backend:

- `avisos.crear` — publicar avisos.
- `avisos.moderar` — editar/archivar avisos de terceros.
- `departamentos.gestionar` — CRUD de departamentos y gestores.

## Notas

- Las rutas se renderizan en cliente (`app.routes.server.ts`) para evitar que
  el SSR consulte el backend durante el build.
- Los adjuntos se envían como URL pública; el backend no expone subida de
  archivos, por lo que no se aceptan `blob:` ni data URLs.
