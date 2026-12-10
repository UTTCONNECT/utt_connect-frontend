# Croquis interactivo de la universidad en la landing

Agrega el croquis del campus UTT a la página pública, con un diseño alineado al sistema visual de UTT Connect y adaptado a móvil y escritorio.

## Qué incluye

- **Nueva sección "Croquis de la universidad"** entre el hero y las preguntas frecuentes.
- **Mapa SVG interactivo** con los 16 edificios y áreas del campus: Pesados 1–4, Docentes A–D, Vinculación, Rectoría, CADI, Poliforum, Biblioteca, Cafetería, Edificio Sur y Cancha Deportiva.
- **Panel de detalle** que muestra categoría, nombre y descripción del edificio seleccionado.
- **Selección por teclado** (Enter y barra espaciadora) y botón de acceso directo desde el hero.
- **Selector "Ir directamente a"** para saltar a cualquier edificio.
- **Diseño responsive**: el mapa se desplaza horizontalmente en móvil con una pista visual, y el panel pasa debajo del mapa.
- **Estilos alineados al prototipo**: tipografía Inter, tarjetas redondeadas, paleta verde/vino y estados de selección con contorno vino.

## Verificación

- `npm run build` ✅
- `npm test -- --watch=false` ✅ (28 pruebas)
- `npx prettier --check` ✅
- Revisión visual en navegador del croquis, selección de edificios, selector directo y estados activos ✅

## Nota

También se actualizó la prueba del validador de correo para reflejar los dominios permitidos actuales (`utt.edu.mx`, `uttcampus.edu.mx` y `gmail.com`), que ya estaba fallando en `master`.
