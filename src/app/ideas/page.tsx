'use client'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import type { GeneratedIdeas } from '@/types'

const TABS = [
  { k: 'videoIdeas',         icon: '🎬', label: 'Ideas de vídeo' },
  { k: 'titleAlternatives',  icon: '📝', label: 'Títulos' },
  { k: 'hooks',              icon: '🎣', label: 'Hooks' },
  { k: 'storytellingAngles', icon: '📖', label: 'Storytelling' },
  { k: 'shortsFormats',      icon: '⚡', label: 'Shorts' },
  { k: 'longVideoFormats',   icon: '🎥', label: 'Vídeo largo' },
]

export default function IdeasPage() {
  const params  = useSearchParams()
  const initKw  = params.get('q') ?? ''

  const [keyword, setKeyword] = useState(initKw)
  const [context, setContext] = useState('')
  const [ideas,   setIdeas]   = useState<GeneratedIdeas | null>(null)
  const [tab,     setTab]     = useState('videoIdeas')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function generate() {
    if (!keyword.trim()) { setError('Introduce una keyword'); return }
    setLoading(true); setError(''); setIdeas(null)
    try {
      const res  = await fetch('/api/ideas', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: keyword.trim(), context }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setIdeas(data.data); setTab('videoIdeas')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const items: string[] = ideas ? (ideas as any)[tab] ?? [] : []

  function copyAll() {
    navigator.clipboard.writeText(items.join('\n'))
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold mb-1">💡 Generador de ideas</h1>
        <p className="text-[13px] mb-5" style={{ color: '#6060a0' }}>
          Ideas de contenido viral generadas con IA a partir de tu nicho o keyword
        </p>

        {/* Input */}
        <div className="max-w-2xl mb-6">
          <div className="rounded-xl p-4 mb-3" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
            <label className="block text-[11px] uppercase tracking-widest mb-2" style={{ color: '#60607a' }}>
              Keyword o nicho
            </label>
            <input value={keyword} onChange={e => setKeyword(e.target.value)}
              placeholder="ej: fitness after 40..."
              className="w-full px-3 py-2 rounded-lg text-[13px] outline-none mb-3"
              style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }}
            />
            <label className="block text-[11px] uppercase tracking-widest mb-2" style={{ color: '#60607a' }}>
              Contexto adicional (opcional)
            </label>
            <textarea value={context} onChange={e => setContext(e.target.value)} rows={2}
              placeholder="Canal pequeño, tono motivacional, audiencia mujeres 35-50..."
              className="w-full px-3 py-2 rounded-lg text-[13px] outline-none resize-none"
              style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }}
            />
          </div>

          <button onClick={generate} disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-[14px] transition-all hover:opacity-90 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#7c5cfc,#6644ea)', color: '#fff' }}>
            {loading
              ? <span className="flex items-center justify-center gap-2">
                  <span className="flex gap-1"><span className="dot"/><span className="dot"/><span className="dot"/></span>
                  Generando ideas...
                </span>
              : '✨ Generar 60 ideas de contenido'}
          </button>

          {error && <div className="mt-3 text-[12px] p-3 rounded-lg"
            style={{ background: 'rgba(239,68,68,.1)', color: 'var(--red)' }}>{error}</div>}
        </div>

        {/* Results */}
        {ideas && (
          <div className="max-w-2xl fade-up">
            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-xl overflow-x-auto mb-4" style={{ background: 'var(--bg3)' }}>
              {TABS.map(t => (
                <button key={t.k} onClick={() => setTab(t.k)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-all"
                  style={{
                    background: tab === t.k ? 'var(--bg2)' : 'transparent',
                    color:      tab === t.k ? '#e8e8f0'   : '#60607a',
                    border:     tab === t.k ? '1px solid var(--border)' : '1px solid transparent',
                  }}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px]" style={{ color: '#60607a' }}>{items.length} generados</span>
              <button onClick={copyAll} className="text-[12px] px-3 py-1 rounded-lg"
                style={{ background: 'var(--bg3)', color: '#7070a0' }}>
                📋 Copiar todo
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl group"
                  style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                  <span className="text-[11px] font-bold font-mono w-6 text-right flex-shrink-0 mt-0.5"
                    style={{ color: '#40405a' }}>{String(i + 1).padStart(2, '0')}</span>
                  <p className="flex-1 text-[13px] leading-snug" style={{ color: '#c0c0d8' }}>{item}</p>
                  <button onClick={() => navigator.clipboard.writeText(item)}
                    className="opacity-0 group-hover:opacity-100 text-[10px] px-2 py-1 rounded flex-shrink-0"
                    style={{ background: 'var(--bg3)', color: '#7070a0' }}>
                    Copy
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
