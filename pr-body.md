## Resumen

Implementa el frontend completo de **UTT Connect** en Angular 21: muro
institucional de avisos y directorio de departamentos, con diseño
mobile-first basado en el Figma, autenticación por enlace mágico y PWA.

## Alcance

### Muro de avisos

- Feed paginado con búsqueda y filtro por departamento.
- Tarjeta de aviso con departamento, autor y tiempo relativo.
- Detalle del aviso con adjuntos y metadatos de publicación.
- Crear/editar aviso con validación y adjuntos por URL pública (≤ 10 MB).
- Edición para autor o moderador (`avisos.moderar`) y archivado.

### Departamentos

- Directorio con búsqueda, filtro de inactivos y paginación.
- Detalle con gestores asignados y avisos recientes.
- Alta, edición y archivado (`departamentos.gestionar`).
- Asignación/remoción de gestores por UUID.

### Autenticación y seguridad

- Enlace mágico: `POST /auth/magic-link` → `/auth/callback` → Identity
  Toolkit → `POST /auth/verify`.
- Fallback para pegar un `idToken` manualmente.
- JWT persistido con `SessionStore` y adjuntado por `authInterceptor`.
- Guardas `authGuard` y `permissionGuard` por permiso.
- `GET /auth/me` para refrescar roles/permisos al iniciar.

### UI/UX

- Tema verde institucional con Tailwind 4 y tokens `brand`.
- Layout responsive con sidebar en escritorio y navegación inferior en móvil.
- Componentes compartidos: avatar, spinner, paginación, empty state y adjuntos.
- Pipes `timeAgo` y `fileSize` en español (`es-MX`).

### PWA

- `manifest.webmanifest`, icono SVG y service worker propio.
- Registro del service worker solo en producción; el API nunca se cachea.

## Pruebas y validaciones

- `npm run build` ✅
- `npm test` ✅ — 8 archivos, 23 pruebas
- `npx prettier --check` ✅
- Revisión visual con datos mock en escritorio y móvil (390 px), sin errores de
  consola.

## Notas de implementación

- Las rutas se renderizan en cliente (`app.routes.server.ts`) para evitar que
  el SSR llame al backend durante el build.
- El backend no expone subida de archivos: los adjuntos se envían como URL
  pública y se validan contra el límite de 10 MB.
- `environment.firebaseApiKey` puede quedar vacío; el callback usa la `apiKey`
  incluida en el enlace de Firebase.
- No se versionan `.env`, credenciales ni `node_modules` (se amplió
  `.gitignore`).

## Cómo probar

```bash
npm install
npm start        # http://localhost:4200
npm test
npm run build
```
