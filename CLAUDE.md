# ViralScope Personal — Guía para Claude Code

Herramienta personal de research viral para YouTube. Detecta vídeos con alto potencial,
calcula Outlier Scores, y genera ideas/títulos/hooks con IA.
Sin auth, sin base de datos, sin pagos. Solo Next.js + YouTube API + Anthropic.

---

## Stack

- **Next.js 14** — App Router, Server Components donde sea posible, Client Components marcados con `'use client'`
- **TypeScript** — strict mode activado
- **Tailwind CSS** — sin componentes externos, CSS variables para el tema
- **YouTube Data API v3** — búsqueda, estadísticas de vídeos y canales
- **Anthropic SDK** — `claude-sonnet-4-20250514`, streaming con `messages.stream()`
- **Almacenamiento local** — JSON en `.viralscope/` (no hay base de datos)

---

## Arrancar en local

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # verificar que compila
```

---

## Variables de entorno

El archivo `.env.local` ya existe en la raíz. Requiere exactamente dos keys:

```env
YOUTUBE_API_KEY=AIzaSy...        # Google Cloud Console → YouTube Data API v3
ANTHROPIC_API_KEY=sk-ant-...     # console.anthropic.com
```

No hay más variables. No hay Supabase, Stripe, ni nada externo.

---

## Estructura del proyecto

```
src/
├── types/index.ts          ← TODOS los tipos + helpers (fmtNum, fmtDays, OUTLIER_STYLES)
├── lib/
│   ├── youtube.ts          ← YouTube API + Outlier Score formula
│   ├── ai.ts               ← Todos los prompts de Anthropic
│   └── storage.ts          ← Lectura/escritura de .viralscope/*.json
├── components/
│   ├── Sidebar.tsx         ← Nav lateral ('use client', usePathname)
│   └── VideoCard.tsx       ← Card de vídeo con thumbnail, scores y link a analyzer
└── app/
    ├── page.tsx            ← Home: stats rápidas + búsquedas recientes
    ├── search/page.tsx     ← Formulario de búsqueda con todos los filtros
    ├── results/page.tsx    ← Grid de vídeos con filtros por categoría + export CSV
    ├── analyzer/page.tsx   ← Análisis IA streaming + análisis de miniatura
    ├── ideas/page.tsx      ← Generador de 60 ideas en 6 categorías
    ├── titles/page.tsx     ← 10 títulos + 10 hooks por tema
    ├── niches/page.tsx     ← CRUD de nichos guardados localmente
    ├── history/page.tsx    ← Historial de búsquedas con links a resultados/ideas
    └── api/
        ├── search/route.ts           ← POST: llama YouTube + guarda resultado
        ├── search/history/route.ts   ← GET ?at=: devuelve búsqueda guardada
        ├── analyze/route.ts          ← POST: streaming análisis IA de un vídeo
        ├── ideas/route.ts            ← POST: genera 60 ideas
        ├── titles/route.ts           ← POST: genera 10 títulos + 10 hooks
        ├── thumbnails/route.ts       ← POST: analiza miniatura y genera prompts
        └── niches/route.ts           ← GET/POST/DELETE: gestión de nichos
```

---

## Tema visual

Todo el tema está en CSS variables definidas en `globals.css`. **No usar colores hardcoded.**

```css
--bg:      #0a0a0f   /* fondo principal */
--bg2:     #111118   /* cards, sidebar */
--bg3:     #18181f   /* inputs, hover states */
--bg4:     #1e1e28   /* elementos secundarios */
--border:  rgba(255,255,255,0.07)
--border2: rgba(255,255,255,0.12)
--accent:  #7c5cfc   /* violeta principal */
--accent2: #9d7eff   /* violeta claro (texto sobre fondo oscuro) */
--green:   #22c77a
--amber:   #f59e0b
--red:     #ef4444
--cyan:    #06b6d4
```

**Patrones de estilo usados:**
```tsx
// Card básica
style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}

// Input
style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }}

// Botón primario
style={{ background: 'linear-gradient(135deg,#7c5cfc,#6644ea)', color: '#fff' }}

// Badge/pill de color
style={{ background: 'rgba(239,68,68,.1)', color: 'var(--red)', border: '1px solid rgba(239,68,68,.2)' }}

// Loading dots (definido en globals.css)
<span className="dot"/><span className="dot"/><span className="dot"/>
```

---

## Outlier Score — Fórmula completa

Implementada en `src/lib/youtube.ts`:

```typescript
// PRIMARIO (si tenemos avg histórico del canal):
score = video_views / channel_avg_views_per_video

// FALLBACK (sin histórico):
vpdNorm   = log10(max(viewsPerDay, 1)) / 6
ratioNorm = min(views / subs, 20) / 20
freshness = max(0, 1 - daysOld / 90)
base      = (vpdNorm * 0.4 + ratioNorm * 0.4 + freshness * 0.2) * 15

// Multiplicadores:
+0.15 si canal < 100K subs Y views > 500K   (canal pequeño viral)
+0.20 si daysOld <= 7 Y viewsPerDay > 100K  (explosión primera semana)
+0.10 si likes/views >= 3%                  (buen engagement)
+0.05 si comments/views >= 0.5%             (conversación activa)
-0.10 si daysOld > 180                      (vídeo viejo)
-0.15 si subs > 5M                          (canal gigante, views esperados)

// Categorías:
0-1:  normal       (gris)
1-3:  interesting  (verde)
3-10: viral        (ámbar)
10+:  opportunity  (rojo 🔥)
```

Una "oportunidad" requiere ≥3 de estas señales:
- score >= 5
- subs < 500K
- daysOld < 30
- views/subs > 5x
- viewsPerDay > 50K

---

## Almacenamiento local

`src/lib/storage.ts` usa `fs` para leer/escribir JSON. **Solo funciona en Server Components o API routes**, nunca en Client Components.

```
.viralscope/
  searches.json   ← SearchResult[]  (últimas 100, newest first)
  niches.json     ← Niche[]
```

Funciones disponibles:
```typescript
saveSearch(result: SearchResult): void
getSearchHistory(): SearchResult[]
getSearchById(searchedAt: string): SearchResult | undefined
deleteSearch(searchedAt: string): void

getNiches(): Niche[]
saveNiche(niche: Niche): void
deleteNiche(id: string): void
```

---

## Flujo de una búsqueda

```
1. /search (client) → POST /api/search
2. /api/search/route.ts:
   a. Valida filtros
   b. youtube.searchVideos(filters)
      → GET youtube/v3/search (100 unidades cuota)
      → GET youtube/v3/videos?part=snippet,statistics,contentDetails (batch de 50)
      → GET youtube/v3/channels?part=statistics,contentDetails (batch de 50)
      → Calcula outlierScore por vídeo
      → Aplica filtros cliente
      → Ordena
   c. saveSearch(result)  ← guarda en .viralscope/searches.json
   d. Devuelve { data: SearchResult }
3. /search redirige a /results?q=...&at=...
4. /results carga la búsqueda desde /api/search/history?at=...
```

---

## Flujo del analizador IA

```
1. /analyzer recibe params de VideoCard (via URL query params)
   o el usuario pega una URL de YouTube manualmente
2. Auto-trigger: useEffect llama analyze() cuando video.youtubeId existe
3. POST /api/analyze con el objeto VideoResult
4. /api/analyze/route.ts hace streaming:
   - Crea ReadableStream
   - Para cada chunk de analyzeVideoStream() → enqueue
5. /analyzer lee el stream con reader.read() y va acumulando texto
6. Rendering del análisis en markdown-lite con prose-ai class
```

---

## Añadir nuevas funcionalidades — Patrones a seguir

### Nueva página con datos del servidor:
```tsx
// app/nueva-pagina/page.tsx
import Sidebar from '@/components/Sidebar'
import { getSearchHistory } from '@/lib/storage'  // OK en server

export default async function NuevaPagina() {
  const data = await getSearchHistory()
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        {/* contenido */}
      </main>
    </div>
  )
}
```

### Nueva página interactiva:
```tsx
'use client'
import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
// NO usar storage.ts aquí — usar fetch('/api/...')
```

### Nuevo endpoint API:
```typescript
// app/api/nuevo/route.ts
import { NextRequest, NextResponse } from 'next/server'
// Puede usar storage.ts, youtube.ts, ai.ts (son server-only)

export async function POST(req: NextRequest) {
  const body = await req.json()
  // ...
  return NextResponse.json({ data: result })
}
```

### Nueva función IA:
```typescript
// En src/lib/ai.ts
export async function nuevaFuncion(input: string): Promise<MiTipo> {
  const msg = await ai.messages.create({
    model: MODEL,   // 'claude-sonnet-4-20250514'
    max_tokens: 1000,
    system: SYSTEM,
    messages: [{ role: 'user', content: `...prompt...` }],
  })
  const text  = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean) as MiTipo
}
```

---

## Cuota YouTube API

| Operación | Coste (unidades) |
|-----------|-----------------|
| search    | 100             |
| videos    | 1 por vídeo     |
| channels  | 1 por canal     |

Límite gratuito: **10.000 unidades/día**
Una búsqueda típica (24 resultados): ~150-200 unidades
Búsquedas posibles al día: ~50-60

Si se agota: error `403 quotaExceeded`. Aparecerá el mensaje "Cuota de YouTube agotada".

---

## Posibles mejoras pendientes

- [ ] Exportar ideas/títulos a Markdown o Notion
- [ ] Comparar dos vídeos en paralelo
- [ ] Análisis de canal completo (top vídeos, tendencias)
- [ ] Búsqueda por canal (@handle) con sus vídeos más virales
- [ ] Filtro de vídeos por idioma detectado automáticamente
- [ ] Modo "bulk": analizar todos los vídeos de una búsqueda de golpe
- [ ] Gráfico de outlier scores con recharts
- [ ] Notificaciones cuando un nicho supera un score umbral
- [ ] Modo oscuro/claro toggle (actualmente solo oscuro)

---

## Errores comunes

**"Module not found: fs"** → Estás usando `storage.ts` en un Client Component. Mueve la lógica a una API route.

**"YouTube API error 403"** → Cuota agotada o API key sin permisos. Verifica en Google Cloud Console que "YouTube Data API v3" está activada.

**"Failed to parse AI response"** → Claude devolvió texto con markdown antes del JSON. El `.replace(/```json\n?|\n?```/g, '')` debería manejarlo, pero si falla, añade un `try/catch` y loguea `clean` para depurar.

**Imágenes no cargan** → El dominio debe estar en `next.config.ts` bajo `images.remotePatterns`. Los dominios de YouTube ya están incluidos.

**TypeScript error en `(form as any)[key]`** → Patrón intencional en formularios dinámicos. Si quieres tiparlo, usa un Record explícito.
