'use client'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Sidebar from '@/components/Sidebar'
import { OUTLIER_STYLES, fmtNum, type VideoResult } from '@/types'

export default function AnalyzerPage() {
  const params    = useSearchParams()
  const [url, setUrl]       = useState('')
  const [video, setVideo]   = useState<Partial<VideoResult> | null>(null)
  const [analysis, setAnal] = useState('')
  const [streaming, setStr] = useState(false)
  const [error, setError]   = useState('')
  const [thumbAnalysis, setThumb] = useState<any>(null)
  const [loadingThumb, setLoadThumb] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  // Pre-fill from VideoCard link params
  useEffect(() => {
    const v = params.get('v')
    if (!v) return
    setVideo({
      youtubeId:        v,
      title:            params.get('title')   ?? '',
      channelTitle:     params.get('channel') ?? '',
      channelSubs:      Number(params.get('subs')  ?? 0),
      viewCount:        Number(params.get('views') ?? 0),
      viewsPerDay:      Number(params.get('vpd')   ?? 0),
      outlierScore:     Number(params.get('score') ?? 0),
      daysOld:          Number(params.get('days')  ?? 0),
      thumbnailUrl:     params.get('thumb')   ?? '',
      isOpportunity:    params.get('opp')     === 'true',
      outlierCategory:  'viral',
    })
  }, [params])

  // Auto-analyze if video pre-filled
  useEffect(() => {
    if (video?.youtubeId && !analysis && !streaming) analyze()
  }, [video?.youtubeId])

  // Auto-scroll
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [analysis])

  async function analyze() {
    if (!video) return
    setStr(true); setAnal(''); setError('')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(video),
      })
      if (!res.ok) { setError('Error al analizar'); return }

      const reader  = res.body!.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setAnal(a => a + decoder.decode(value))
      }
    } catch (e: any) {
      setError(e.message)
    } finally {
      setStr(false)
    }
  }

  async function analyzeThumbnail() {
    if (!video) return
    setLoadThumb(true); setThumb(null)
    try {
      const res  = await fetch('/api/thumbnails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: video.title, channel: video.channelTitle, thumbnailUrl: video.thumbnailUrl }),
      })
      const data = await res.json()
      setThumb(data.data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoadThumb(false)
    }
  }

  function parseUrl() {
    const m = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/)
    if (m) {
      setVideo({ youtubeId: m[1], title: url, channelTitle: '...', viewCount: 0, viewsPerDay: 0, outlierScore: 0, daysOld: 0, channelSubs: 0, thumbnailUrl: `https://i.ytimg.com/vi/${m[1]}/maxresdefault.jpg` })
    }
  }

  const s = video?.outlierCategory ? OUTLIER_STYLES[video.outlierCategory] : null

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold mb-1">🎬 Analizador IA</h1>
        <p className="text-[13px] mb-5" style={{ color: '#6060a0' }}>Análisis profundo de cualquier vídeo de YouTube</p>

        {/* URL input */}
        {!video && (
          <div className="max-w-xl">
            <div className="flex gap-2 mb-2">
              <input value={url} onChange={e => setUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="flex-1 px-4 py-2.5 rounded-lg text-[13px] outline-none"
                style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', color: '#e8e8f0' }}
                onKeyDown={e => e.key === 'Enter' && parseUrl()}
              />
              <button onClick={parseUrl}
                className="px-4 py-2.5 rounded-lg text-[13px] font-medium"
                style={{ background: 'var(--accent)', color: '#fff' }}>
                Cargar
              </button>
            </div>
            <p className="text-[12px]" style={{ color: '#50507a' }}>
              O haz clic en "Analizar con IA" directamente desde los resultados de búsqueda.
            </p>
          </div>
        )}

        {video && (
          <div className="grid grid-cols-5 gap-5">
            {/* Left: Video info */}
            <div className="col-span-2 space-y-4">
              {video.thumbnailUrl && (
                <div className="relative aspect-video rounded-xl overflow-hidden"
                  style={{ background: 'var(--bg3)' }}>
                  <Image src={video.thumbnailUrl} alt={video.title ?? ''} fill className="object-cover" sizes="400px" />
                  {s && <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[11px] font-bold border ${s.cls}`}>
                    {s.emoji} {s.label}
                  </div>}
                </div>
              )}

              <div className="rounded-xl p-4" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                <p className="font-semibold text-[13px] leading-snug mb-3">{video.title}</p>
                <div className="text-[12px] mb-3" style={{ color: 'var(--accent2)' }}>
                  📺 {video.channelTitle} · {fmtNum(video.channelSubs ?? 0)} subs
                </div>
                <div className="grid grid-cols-3 gap-2 text-center pt-3"
                  style={{ borderTop: '1px solid var(--border)' }}>
                  {[
                    ['Views',     fmtNum(video.viewCount  ?? 0), '#e8e8f0'],
                    ['V/día',     fmtNum(video.viewsPerDay ?? 0), 'var(--amber)'],
                    ['Score',     `×${video.outlierScore ?? 0}`,   'var(--accent2)'],
                  ].map(([l, v, c]) => (
                    <div key={l}>
                      <div className="font-bold font-mono" style={{ color: c }}>{v}</div>
                      <div className="text-[10px]" style={{ color: '#50507a' }}>{l}</div>
                    </div>
                  ))}
                </div>
                <a href={`https://youtube.com/watch?v=${video.youtubeId}`}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-3 block text-center py-1.5 rounded-lg text-[12px]"
                  style={{ background: 'var(--bg3)', color: '#9090b0' }}>
                  Ver en YouTube ↗
                </a>
              </div>

              {/* Thumbnail analysis */}
              <div className="rounded-xl p-4" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                <div className="font-semibold text-[13px] mb-3">🖼️ Análisis de miniatura</div>
                {!thumbAnalysis && !loadingThumb && (
                  <button onClick={analyzeThumbnail}
                    className="w-full py-2 rounded-lg text-[12px] font-medium transition-all hover:opacity-90"
                    style={{ background: 'rgba(124,92,252,.15)', color: 'var(--accent2)', border: '1px solid rgba(124,92,252,.25)' }}>
                    Analizar miniatura
                  </button>
                )}
                {loadingThumb && <div className="flex gap-1 py-2"><span className="dot"/><span className="dot"/><span className="dot"/></div>}
                {thumbAnalysis && (
                  <div className="space-y-3 text-[12px]">
                    {[
                      ['Patrón',      thumbAnalysis.patternUsed],
                      ['Emoción',     thumbAnalysis.visualEmotion],
                      ['Texto',       thumbAnalysis.textOverlay],
                      ['Composición', thumbAnalysis.composition],
                    ].map(([l, v]) => v ? (
                      <div key={l}>
                        <div className="text-[10px] uppercase tracking-widest mb-0.5" style={{ color: '#50507a' }}>{l}</div>
                        <div style={{ color: '#c0c0d8' }}>{v}</div>
                      </div>
                    ) : null)}
                    {thumbAnalysis.dominantColors?.length > 0 && (
                      <div>
                        <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: '#50507a' }}>Colores</div>
                        <div className="flex gap-1.5">
                          {thumbAnalysis.dominantColors.map((c: string) => (
                            <div key={c} className="w-6 h-6 rounded-md border border-white/10" style={{ background: c }} title={c} />
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: '#50507a' }}>Prompt para IA</div>
                      <div className="relative rounded-lg p-2.5 text-[11px] font-mono"
                        style={{ background: 'var(--bg3)', color: 'var(--cyan)' }}>
                        {thumbAnalysis.basePrompt}
                        <button onClick={() => navigator.clipboard.writeText(thumbAnalysis.basePrompt)}
                          className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px]"
                          style={{ background: 'var(--bg4)', color: '#7070a0' }}>
                          Copiar
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: AI Analysis */}
            <div className="col-span-3">
              <div className="rounded-xl p-5 h-full" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="font-semibold text-[13px] flex items-center gap-2">
                    🤖 Análisis IA
                    {streaming && <span className="flex gap-1"><span className="dot"/><span className="dot"/><span className="dot"/></span>}
                  </div>
                  {analysis && !streaming && (
                    <button onClick={analyze}
                      className="text-[11px] px-3 py-1 rounded-lg"
                      style={{ background: 'var(--bg3)', color: '#7070a0' }}>
                      🔄 Re-analizar
                    </button>
                  )}
                </div>

                {!analysis && !streaming && (
                  <div className="text-center py-12" style={{ color: '#40405a' }}>
                    Cargando análisis...
                  </div>
                )}

                {(analysis || streaming) && (
                  <div className="prose-ai text-[13px] leading-relaxed whitespace-pre-wrap" style={{ color: '#b0b0c8' }}>
                    {analysis}
                    {streaming && <span style={{ opacity: 0.5 }}>▋</span>}
                    <div ref={endRef} />
                  </div>
                )}

                {error && (
                  <div className="text-[12px] p-3 rounded-lg"
                    style={{ background: 'rgba(239,68,68,.1)', color: 'var(--red)' }}>
                    {error}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
