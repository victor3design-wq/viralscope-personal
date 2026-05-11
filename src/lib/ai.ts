// ============================================================
// ViralScope Personal — Anthropic AI Integration
// ============================================================

import Anthropic from '@anthropic-ai/sdk'
import type { VideoResult, VideoAnalysis, GeneratedIdeas, GeneratedTitles, ThumbnailAnalysis } from '@/types'

const ai     = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
const MODEL  = 'claude-sonnet-4-20250514'
const SYSTEM = `Eres ViralScope, un experto en estrategia de contenido de YouTube.
Conoces en profundidad: psicología del clic, algoritmos de YouTube, copywriting para CTR,
patrones virales, nichos y formatos de contenido.
Responde siempre en español. Sé concreto, específico y accionable. Sin paja.`

// ── Video analysis (streaming, returns AsyncGenerator) ────────

export async function* analyzeVideoStream(v: VideoResult): AsyncGenerator<string> {
  const stream = ai.messages.stream({
    model:      MODEL,
    max_tokens: 700,
    system:     SYSTEM,
    messages: [{
      role: 'user',
      content: `Analiza este vídeo de YouTube:

Título: "${v.title}"
Canal: ${v.channelTitle} · ${fmtNum(v.channelSubs)} subs
Views: ${fmtNum(v.viewCount)} | Views/día: ${fmtNum(v.viewsPerDay)} | Score: ×${v.outlierScore}
Publicado hace: ${v.daysOld} días | Duración: ${v.duration}
Views/Subs: ${v.viewsToSubsRatio}x | ${v.isOpportunity ? '🔥 OPORTUNIDAD DETECTADA' : ''}

Responde con estas secciones (usa los emojis):

🎯 **Por qué funcionó** — 2-3 razones específicas
🎣 **Hook del título** — qué promesa o patrón usa
👥 **Público objetivo** — quién hace clic y por qué
🔄 **Cómo replicarlo** — 2-3 ideas concretas para tu canal
💡 **Veredicto** — ¿vale la pena crear algo similar? ¿con qué ángulo?`,
    }],
  })

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      yield event.delta.text
    }
  }
}

// ── Full structured analysis ──────────────────────────────────

export async function analyzeVideoFull(v: VideoResult): Promise<VideoAnalysis> {
  const msg = await ai.messages.create({
    model:      MODEL,
    max_tokens: 1200,
    system:     SYSTEM,
    messages: [{
      role: 'user',
      content: `Analiza este vídeo viral y devuelve un JSON estructurado:

Título: "${v.title}"
Canal: ${v.channelTitle} (${fmtNum(v.channelSubs)} subs, avg ${fmtNum(v.channelAvgViews)} views)
Views: ${fmtNum(v.viewCount)} | Outlier Score: ×${v.outlierScore} | Publicado hace ${v.daysOld} días

JSON con esta estructura exacta (sin markdown):
{
  "whyItWorked": "razones principales (100 palabras)",
  "hookType": "tipo de hook del título",
  "titleStructure": "patrón del título en corchetes",
  "mainPromise": "qué promete el título al espectador",
  "dominantEmotion": "emoción principal que activa",
  "targetAudience": "descripción del público objetivo",
  "replicableFormat": "cómo crear un vídeo similar",
  "similarIdeas": ["idea 1", "idea 2", "idea 3", "idea 4", "idea 5"],
  "opportunityScore": 8
}`,
    }],
  })

  const text  = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean) as VideoAnalysis
}

// ── Ideas generator ───────────────────────────────────────────

export async function generateIdeas(
  keyword: string,
  context?: string,
  topVideos?: VideoResult[]
): Promise<GeneratedIdeas> {
  const refsBlock = topVideos?.length
    ? `\nVídeos virales de referencia:\n${topVideos.slice(0, 5).map((v, i) =>
        `${i + 1}. "${v.title}" (×${v.outlierScore}, ${fmtNum(v.viewCount)} views)`
      ).join('\n')}`
    : ''

  const msg = await ai.messages.create({
    model:      MODEL,
    max_tokens: 2000,
    system:     SYSTEM,
    messages: [{
      role: 'user',
      content: `Genera ideas de contenido viral para YouTube sobre: "${keyword}"${context ? `\nContexto: ${context}` : ''}${refsBlock}

Devuelve SOLO este JSON (sin markdown):
{
  "videoIdeas": ["idea 1", ..., "idea 10"],
  "titleAlternatives": ["título 1", ..., "título 10"],
  "hooks": ["hook apertura 1", ..., "hook 10"],
  "storytellingAngles": ["ángulo 1", ..., "ángulo 5"],
  "shortsFormats": ["formato short 1", ..., "formato 5"],
  "longVideoFormats": ["formato largo 1", ..., "formato 5"]
}

Reglas: ideas específicas y accionables, no genéricas. Títulos entre 50-70 caracteres. Hooks son las primeras palabras del vídeo (máx 15 palabras).`,
    }],
  })

  const text  = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean) as GeneratedIdeas
}

// ── Titles & hooks generator ──────────────────────────────────

export async function generateTitles(topic: string, tone: string): Promise<GeneratedTitles> {
  const msg = await ai.messages.create({
    model:      MODEL,
    max_tokens: 1000,
    system:     SYSTEM,
    messages: [{
      role: 'user',
      content: `Genera títulos y hooks para YouTube.
Tema: "${topic}"
Tono: ${tone}

Devuelve SOLO este JSON (sin markdown):
{
  "titles": ["título 1", ..., "título 10"],
  "hooks": ["hook 1", ..., "hook 10"]
}

Títulos: 50-70 caracteres, incluir números cuando sea posible, palabras de impacto.
Hooks: frase de apertura de los primeros 5 segundos, máx 15 palabras, generar curiosidad inmediata.`,
    }],
  })

  const text  = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean) as GeneratedTitles
}

// ── Thumbnail analyzer ────────────────────────────────────────

export async function analyzeThumbnail(
  title: string,
  channel: string,
  thumbnailUrl: string
): Promise<ThumbnailAnalysis> {
  const msg = await ai.messages.create({
    model:      MODEL,
    max_tokens: 1000,
    system:     SYSTEM,
    messages: [{
      role: 'user',
      content: `Analiza la miniatura de este vídeo de YouTube y genera prompts para crear una similar.

Canal: ${channel}
Título: "${title}"
URL miniatura: ${thumbnailUrl}

Basándote en el título y canal, infiere el diseño probable y devuelve SOLO este JSON (sin markdown):
{
  "visualDescription": "descripción visual detallada",
  "patternUsed": "patrón de diseño usado",
  "dominantColors": ["#hex1", "#hex2", "#hex3"],
  "visualEmotion": "emoción visual que transmite",
  "textOverlay": "texto probable en la miniatura",
  "composition": "tipo de composición visual",
  "basePrompt": "prompt en inglés para Midjourney/DALL-E (60-80 palabras)",
  "promptVariations": [
    "Variación 1: diferente paleta de color",
    "Variación 2: enfoque en texto, sin persona",
    "Variación 3: estilo minimalista"
  ]
}`,
    }],
  })

  const text  = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean) as ThumbnailAnalysis
}

// ── Niche assessment ──────────────────────────────────────────

export async function assessNiche(keyword: string, videos: VideoResult[]) {
  const msg = await ai.messages.create({
    model:      MODEL,
    max_tokens: 600,
    system:     SYSTEM,
    messages: [{
      role: 'user',
      content: `Evalúa el nicho "${keyword}" de YouTube basándote en:
- Vídeos analizados: ${videos.length}
- Views promedio: ${fmtNum(Math.round(videos.reduce((a, v) => a + v.viewCount, 0) / (videos.length || 1)))}
- Outlier score promedio: ${(videos.reduce((a, v) => a + v.outlierScore, 0) / (videos.length || 1)).toFixed(1)}
- Oportunidades detectadas: ${videos.filter(v => v.isOpportunity).length}
- Top vídeo: "${videos[0]?.title ?? 'N/A'}" (×${videos[0]?.outlierScore ?? 0})

Devuelve SOLO este JSON:
{
  "competition": "baja|media|alta",
  "potential": "bajo|medio|alto",
  "monetization": "baja|media|alta",
  "cpm": 5.5,
  "insights": ["insight 1", "insight 2", "insight 3"],
  "bestFormats": ["formato 1", "formato 2", "formato 3"],
  "audience": "descripción del público principal"
}`,
    }],
  })

  const text  = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  const clean = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(clean)
}

// ── Util ──────────────────────────────────────────────────────
function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}
