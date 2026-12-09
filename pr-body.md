# Rediseño completo de UTT Connect (Angular 21)

Implementa la réplica del prototipo de UTT Connect y conecta cada pantalla con los servicios reales del backend, con navegación y permisos derivados del JWT.

## Qué incluye

- **Sistema de diseño**: tokens del prototipo, tipografía Inter, iconos Lucide, paleta verde/vino, fondo `#f5f7f8`, estilos mobile-first y componentes compartidos (`brand`, `page-heading`, `notification-bell`, `empty-state`, `attachment-list`, `pagination`).
- **Landing pública** con hero, vista previa tipo teléfono, FAQ interactivo y footer.
- **Autenticación con enlace mágico**: login, registro, recuperación, enlace enviado, enlace expirado, acceso confirmado y callback de Firebase. Sin contraseñas, códigos de 6 dígitos ni recuperación por contraseña.
- **Shell por rol** (`administrador`, `departamento`/Gestor, `lector`) con navegación lateral, barra inferior móvil, sesión y cierre de sesión.
- **Muro de avisos**: búsqueda, filtro por departamento y fecha, paginación, tarjetas de aviso, adjuntos por URL, acciones de edición/archivo y botón "Contactar" que abre un chat.
- **Detalle y editor de avisos** con validaciones, contador de caracteres y adjuntos por URL (límite 10 MB).
- **Departamentos**: directorio, detalle, avisos del área, gestores asignados y CRUD para administradores.
- **Cuentas**: búsqueda, filtro por estado y rol, activar/suspender, eliminar, asignar/revocar roles y consultar permisos.
- **Auditoría**: métricas reales, filtros por tipo de evento y resultado, tabla paginada y exportación CSV.
- **Mensajería y chat**: bandeja de conversaciones, mensajes REST + WebSocket (`chat:join`, `chat:message`), envío, marcado de lectura y adjuntos por URL.
- **Perfil**: edición de nombre visible y listado de publicaciones propias.
- **Centro de notificaciones** (`/notifications`) y campana con contador de no leídas.

## Alineación con el backend

- Roles: `lector`, `departamento`, `administrador`.
- Permisos usados por las guardas y la UI: `avisos.crear`, `avisos.moderar`, `chat.iniciar`, `departamentos.gestionar`, `usuarios.gestionar`, `auditoria.ver`.
- Endpoints reales de `announcements`, `departments`, `chat`, `notifications`, `users`, `rbac` y `audit`.
- Los adjuntos se manejan por URL pública porque el backend no expone subida de archivos.
- Las cuentas se crean al verificar el enlace mágico; no existe `POST /users`.

## Verificación

- `npm run build` ✅
- `npm test -- --watch=false` ✅ (23 pruebas)
- `npx prettier --check` sobre los archivos modificados ✅
- Revisión visual del landing, login y muro en el navegador, sin errores de consola.
