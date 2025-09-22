Aquí tienes tu archivo ya ajustado al **formato estándar de un README.md**, con una estructura clara, títulos consistentes, secciones ordenadas y bloques de código bien definidos:

```markdown
# MetricH Frontend (v6.0)

Interfaz web minimalista para consultar y visualizar estadísticas de **Instagram** con lenguaje natural.  
Los datos provienen de **Google Sheets** y un backend en **n8n**, con soporte para datos demográficos y respuestas conversacionales.

---

## 🚀 Nuevas Funcionalidades

### ✅ Implementado
- **Respuestas tipo ChatBot**: Cards con mensajes conversacionales que resumen los resultados.
- **Datos Demográficos**: Tablas y gráficos para distribución de audiencia por edad y género.
- **Tablas Especializadas**: Tabla específica para datos demográficos con totales y porcentajes.
- **Gráfico Demográfico**: Gráfico de barras apiladas para visualizar distribución por género y edad.
- **Mensajes de Texto**: Soporte para respuestas que solo contengan texto.

### 🔮 Preparado para Futuro
- **Container de Imágenes**: Placeholder preparado para mostrar gráficos generados por IA.

---

## 📊 Tipos de Datos Soportados

### 1. Posts de Instagram
- **Campos**: Fecha, Tipo, Alcance, Likes, Comentarios, Shares, Engagement, Link, ID.
- **Visualización**: KPIs, gráficos de evolución temporal y por tipo, tabla detallada.

### 2. Resúmenes Agregados
- **Campos**: Tipo, Count, Totales y Promedios de métricas, Fecha de reporte.
- **Visualización**: Tabla de resumen, gráficos comparativos.

### 3. Datos Demográficos (Nuevo)
- **Campos**: Edad, Masculino (m), Femenino (f), No especificado (u), Total.
- **Visualización**: Tabla con porcentajes, gráfico de barras apiladas por género.
- **Características**: Incluye fila de totales y cálculo automático de porcentajes.

### 4. Mensajes de Texto
- **Respuestas conversacionales** del asistente IA.
- **Visualización**: Card estilo chat con formato mejorado.

---

## 🛠️ Estructura Técnica

```

├── index.html          # Estructura HTML con nuevos containers
├── styles.css          # Estilos CSS con nuevas clases para chat y demográficos
├── app.js              # Lógica JavaScript expandida
└── README.md           # Esta documentación

````

---

## 🔗 Endpoints y Configuración

```javascript
// URLs de webhook configurables en app.js
const WEBHOOK_URL = "https://hahernan.app.n8n.cloud/webhook-test/metrich-produccion";
````

---

## 📋 Formato de Datos Esperados

### Ejemplo JSON Completo

```json
{
  "resumen_tipo": [
    {
      "tipo": "Reel",
      "count": 25,
      "total_alcance": 150000,
      "total_likes": 12000,
      "avg_engagement": 480
    }
  ],
  "post_detalle": [
    {
      "Fecha": "2025-01-15",
      "Tipo": "Reel", 
      "Alcance": 25640,
      "Likes": 3120,
      "Comentarios": 145,
      "Engagement": 3263,
      "Link": "https://instagram.com/reel/ABC123"
    }
  ],
  "datos_demograficos": [
    {
      "row_number": 2,
      "edad": "18-24",
      "m": 113,
      "f": 330, 
      "u": 47,
      "total": 490
    }
  ],
  "message": "Texto opcional del asistente para explicar los resultados"
}
```

### Respuesta Solo Texto

```json
{
  "message": "No se encontraron datos para el período solicitado. Intenta ajustar las fechas.",
  "type": "text_response"
}
```

---

## 🎨 Nuevos Elementos de UI

### Response Card (ChatBot Style)

* Bubble design con gradiente azul.
* Header con la consulta original.
* Body con mensaje formateado (soporta **markdown**).
* Footer con timestamp.
* Botón de minimizar/expandir.

### Demographics Table

* Cálculo automático de porcentajes.
* Fila de totales destacada.
* Colores diferenciados para mejor legibilidad.

### Demographics Chart

* **Tipo**: Gráfico de barras apiladas (Chart.js).
* **Colores**: Azul (M), Amarillo (F), Gris (No especificado).
* Tooltips con totales y leyenda arriba.

### Image Placeholder

* Border dashed con ícono y texto explicativo.
* Preparado para futuras imágenes generadas por IA.

---

## 🚀 Uso y Ejemplos

### Consultas Soportadas

```bash
# Posts e engagement
"¿Cuál fue el post con más alcance esta semana?"
"Dame el promedio de likes por tipo de contenido"

# Datos demográficos  
"¿Cómo se distribuye mi audiencia por edad y género?"
"Muéstrame los datos demográficos de los usuarios"

# Combinadas
"Análisis completo: posts del mes y datos de audiencia"
```

### Respuestas del Sistema

* **Con datos**: KPIs, gráficos, tablas + mensaje explicativo.
* **Solo texto**: Únicamente response card.
* **Error**: Status + debug panel.

---

## 🔧 Instalación y Desarrollo

### Requisitos

* Servidor web estático (opcional).
* Conexión a internet (Chart.js CDN).
* Navegador moderno ES6+.

### Desarrollo Local

```bash
# Opción 1: Servidor simple
npx serve .
# o
python -m http.server 8000

# Opción 2: VSCode Live Server
# Instalar extensión y usar "Open with Live Server"

# Opción 3: Abrir directamente
# index.html en el navegador (limitaciones CORS posibles)
```

---

## 🎯 Flujo de Funcionamiento

```mermaid
graph TD
    A[Usuario escribe consulta] --> B[Submit form]
    B --> C[POST a webhook n8n]
    C --> D[Respuesta JSON]
    D --> E{Tipo de respuesta}
    E -->|Con datos| F[Mostrar KPIs + Gráficos + Tablas + Message]
    E -->|Solo texto| G[Mostrar solo Response Card]
    E -->|Error| H[Mostrar error + Debug info]
    F --> I[Guardar en historial]
    G --> I
    H --> I
```

---

## 🔍 Debug y Troubleshooting

### Debug Panel

* Siempre visible durante desarrollo.
* Request/Response crudo + errores de parsing.
* Minimizar/expandir en producción.

### Logs en Consola

```javascript
console.error("Error in Claude completion:", error);
console.log("Normalized payload:", payload);
```

### Validaciones Automáticas

* Estructura de posts.
* Campos de edad y totales en demográficos.
* Tipos de datos presentes.

---

## 🎨 Personalización

### Cambiar Colores

```css
:root {
  --primary: #2f7af8;
  --primary-dark: #1d4ed8;
  --success: #10b981;
  --warning: #f59e0b;
  --danger: #ef4444;
}
```

### Ajustar Webhook URL

```javascript
const WEBHOOK_URL = "tu-webhook-url-aqui";
```

### Colores del Gráfico Demográfico

```javascript
backgroundColor: ['#3b82f6', '#f59e0b', '#6b7280'];
```

---

## 📱 Responsive Design

* **Móviles**: Layout en columna, KPIs en grid 2x2.
* **Tablets**: Grid adaptativo, tablas con scroll horizontal.
* **Desktop**: Layout completo con múltiples columnas.

---

## 🔒 Seguridad

* **CORS** configurado para HTTPS.
* **Sanitización de inputs** para prevenir XSS.
* **External Links** con `rel="noopener noreferrer"`.

---

## 📈 Roadmap Futuro

### Próximas Funcionalidades

1. Generación de imágenes.
2. Exportación a PDF/Excel.
3. Filtros avanzados.
4. Comparativas históricas.
5. Alertas automáticas.

### Mejoras Técnicas

* PWA con Service Workers.
* Lazy loading de gráficos grandes.
* Mejoras de accesibilidad (ARIA).
* Tests automatizados.

