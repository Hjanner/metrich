# MetricH Frontend

Interfaz web minimalista para consultar y visualizar estadísticas de Instagram con lenguaje natural. Los datos provienen de Google Sheets (hojas `post_detalle` y `resumen_tipo`) y un backend en n8n.

- Webhook n8n: https://hahernan.app.n8n.cloud/webhook/26c1bbdf-d007-4784-a830-ad3ddaeb8a3d
- Tecnologías: HTML5, CSS3, JavaScript (ES Modules), Chart.js (CDN)

## Estructura

- `index.html`: Estructura, SEO básico, accesibilidad, contenedores de UI.
- `styles.css`: Estilos modernos, responsive-first, paleta neutra con acento azul.
- `app.js`: Lógica de consultas, renderizado de KPIs, tablas, gráficos e historial.

## Uso local

Solo necesitas servir archivos estáticos (o abrir `index.html` directamente en tu navegador). Si tu navegador bloquea CORS o fetch de HTTPs, usa un servidor estático simple.

- Opción simple (VSCode/IDE): Live Server / Go Live
- Node (opcional): `npx serve .` o `npx http-server .`

Luego abre `index.html`.

## Flujo de la app

1. El usuario escribe una pregunta en `query-input` y envía el formulario.
2. `app.js` envía un POST JSON `{ query: string }` al webhook de n8n.
3. Respuesta esperada (flexible):
   - `resumen_tipo`: Array con agregados por tipo (campos como `tipo`, `count`, `total_*`, `avg_*`, `fecha_reporte`).
   - `post_detalle`: Array con filas detalladas (campos como `Fecha`, `Tipo`, `Alcance`, `Likes`, `Comentarios`, `Shares`, `Engagement`, `Link`, `ID`).
4. La app calcula KPIs totales, renderiza:
   - Tarjetas KPI.
   - Gráficos: barras (alcance por tipo) y línea (evolución por fecha usando `post_detalle`).
   - Tablas accesibles con encabezados fijos.
5. Se guarda el historial de consultas en `localStorage` para reuso rápido.

La app maneja diferencias de mayúsculas/minúsculas en nombres de campos y valores numéricos con formato.

## Personalización

- Cambia la paleta en `:root` de `styles.css`.
- Ajusta `WEBHOOK_URL` en `app.js` si tu endpoint cambia.
- Agrega más gráficos creando datasets en `renderCharts()`.

## Accesibilidad y SEO

- Etiquetas `aria-*`, `aria-live` para estados, `caption` en tablas, `label` visualmente oculto.
- Metadatos en `<head>` y soporte para `prefers-color-scheme`.

## Producción

- Archivos estáticos listos para CDN.
- Puedes integrar en Netlify/Vercel como sitio estático.

## Notas de integración n8n

- Asegúrate de que el webhook acepte `POST` con `Content-Type: application/json`.
- Devuelve JSON con al menos uno de los arrays: `resumen_tipo` o `post_detalle`.
- Si expones KPIs o series temporales personalizadas, la app es tolerante y usará `post_detalle`/`resumen_tipo` para derivarlas si faltan.
