# 🔭 ViralScope Personal

Herramienta personal para detectar oportunidades virales en YouTube.
Sin cuentas, sin suscripciones, sin base de datos. Solo tú y tus datos.

---

## Setup en 3 pasos

### 1. Instala dependencias

```bash
npm install
```

### 2. Configura tus API keys

Edita el archivo `.env.local` y pon tus keys:

```env
YOUTUBE_API_KEY=TU_KEY_AQUI
ANTHROPIC_API_KEY=TU_KEY_AQUI
```

**¿Cómo conseguir las keys?**

**YouTube Data API v3 (gratis, 10.000 unidades/día):**
1. Ve a https://console.cloud.google.com
2. Crea un proyecto nuevo
3. APIs & Services → Library → busca "YouTube Data API v3" → Enable
4. APIs & Services → Credentials → Create Credentials → API Key
5. Copia la key

**Anthropic Claude:**
1. Ve a https://console.anthropic.com
2. Settings → API Keys → Create Key
3. Copia la key (empieza por `sk-ant-`)

### 3. Arranca

```bash
npm run dev
```

Abre http://localhost:3000 en el navegador.

---

## Uso de cuota YouTube

Cada búsqueda consume ~150-200 unidades de las 10.000 diarias gratuitas.
Eso son unas **50-60 búsquedas al día** sin coste.

Si necesitas más, crea otro proyecto en Google Cloud (misma cuenta).

---

## Dónde se guardan tus datos

Todas tus búsquedas y nichos se guardan localmente en:

```
.viralscope/
  searches.json   ← historial de búsquedas (últimas 100)
  niches.json     ← tus nichos guardados
```

Son archivos JSON normales. Puedes abrirlos, editarlos o borrarlos.

---

## Páginas

| Página      | URL              | Función |
|-------------|------------------|---------|
| Inicio      | /                | Resumen y accesos rápidos |
| Búsqueda    | /search          | Buscar vídeos virales con filtros |
| Resultados  | /results         | Ver vídeos con Outlier Score |
| Analizador  | /analyzer        | Análisis IA profundo de un vídeo |
| Ideas       | /ideas           | Generar 60 ideas de contenido |
| Títulos     | /titles          | 10 títulos + 10 hooks optimizados |
| Nichos      | /niches          | Seguimiento de nichos |
| Historial   | /history         | Todas tus búsquedas pasadas |

---

## Outlier Score

```
score = views_del_video / promedio_views_del_canal

• 0-1   → Normal       (no destaca)
• 1-3   → Interesante  (ligeramente por encima)
• 3-10  → Viral        (claramente viral)
• 10+   → Oportunidad  (explotó, replicable)
```

El score se ajusta con boosts (canal pequeño, reciente, buen engagement)
y penalizaciones (vídeo antiguo, canal muy grande).

---

## Stack

- Next.js 14 (App Router)
- TypeScript + Tailwind CSS
- YouTube Data API v3
- Anthropic Claude (claude-sonnet-4)
- Almacenamiento local en JSON (sin base de datos)
