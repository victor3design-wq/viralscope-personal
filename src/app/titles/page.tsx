'use client'
import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import type { GeneratedTitles } from '@/types'

const TONES = ['Motivacional', 'Científico', 'Entretenido', 'Urgente', 'Conversacional', 'Informativo']

export default function TitlesPage() {
  const [topic, setTopic]     = useState('')
  const [tone, setTone]       = useState('Motivacional')
  const [result, setResult]   = useState<GeneratedTitles | null>(null)
  const [tab, setTab]         = useState<'titles' | 'hooks'>('titles')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  async function generate() {
    if (!topic.trim()) { setError('Introduce el tema del vídeo'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const res  = await fetch('/api/titles', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), tone }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setResult(data.data); setTab('titles')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const items = result ? (tab === 'titles' ? result.titles : result.hooks) : []

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold mb-1">✍️ Títulos & Hooks</h1>
        <p className="text-[13px] mb-5" style={{ color: '#6060a0' }}>
          Genera títulos optimizados para CTR y hooks de apertura virales
        </p>

        <div className="grid grid-cols-2 gap-6 max-w-4xl">
          {/* Form */}
          <div>
            <div className="rounded-xl p-4 mb-3" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
              <label className="block text-[11px] uppercase tracking-widest mb-2" style={{ color: '#60607a' }}>
                Tema del vídeo
              </label>
              <textarea value={topic} onChange={e => setTopic(e.target.value)} rows={3}
                placeholder="ej: Rutina de 20 minutos para perder grasa después de los 40 años sin ir al gym..."
                className="w-full px-3 py-2 rounded-lg text-[13px] outline-none resize-none mb-4"
                style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }}
              />

              <label className="block text-[11px] uppercase tracking-widest mb-2" style={{ color: '#60607a' }}>
                Tono
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TONES.map(t => (
                  <button key={t} onClick={() => setTone(t)}
                    className="px-3 py-1 rounded-full text-[12px] transition-all"
                    style={{
                      background: tone === t ? 'rgba(124,92,252,.2)' : 'var(--bg3)',
                      color:      tone === t ? 'var(--accent2)' : '#70708a',
                      border:     tone === t ? '1px solid rgba(124,92,252,.4)' : '1px solid var(--border)',
                    }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-[14px] transition-all hover:opacity-90 disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg,#7c5cfc,#6644ea)', color: '#fff' }}>
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="flex gap-1"><span className="dot"/><span className="dot"/><span className="dot"/></span>
                    Generando...
                  </span>
                : '✨ Generar 10 títulos + 10 hooks'}
            </button>

            {error && <div className="mt-3 text-[12px] p-3 rounded-lg"
              style={{ background: 'rgba(239,68,68,.1)', color: 'var(--red)' }}>{error}</div>}

            {/* Tips */}
            <div className="mt-4 p-3 rounded-xl text-[12px]"
              style={{ background: 'rgba(6,182,212,.06)', border: '1px solid rgba(6,182,212,.15)', color: '#7070a0' }}>
              <div className="font-medium mb-1" style={{ color: 'var(--cyan)' }}>💡 Tips para mejores resultados</div>
              <ul className="space-y-0.5 list-disc list-inside">
                <li>Sé específico con el tema (edad, nivel, tiempo...)</li>
                <li>Menciona el público objetivo si lo sabes</li>
                <li>Incluye el resultado o transformación esperada</li>
              </ul>
            </div>
          </div>

          {/* Results */}
          <div>
            {result && (
              <div className="fade-up">
                <div className="flex gap-1 p-1 rounded-xl mb-4" style={{ background: 'var(--bg3)' }}>
                  {[{k:'titles',l:'📝 Títulos (10)'},{k:'hooks',l:'🎣 Hooks (10)'}].map(t => (
                    <button key={t.k} onClick={() => setTab(t.k as any)}
                      className="flex-1 py-1.5 rounded-lg text-[12px] font-medium transition-all"
                      style={{
                        background: tab === t.k ? 'var(--bg2)' : 'transparent',
                        color:      tab === t.k ? '#e8e8f0'   : '#60607a',
                        border:     tab === t.k ? '1px solid var(--border)' : '1px solid transparent',
                      }}>
                      {t.l}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  {items.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl group"
                      style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                      <span className="text-[11px] font-bold font-mono flex-shrink-0 mt-0.5"
                        style={{ color: '#40405a' }}>{i + 1}</span>
                      <p className="flex-1 text-[13px] leading-snug" style={{ color: '#c0c0d8' }}>{item}</p>
                      <span className="text-[10px] flex-shrink-0 mt-1" style={{ color: '#40405a' }}>
                        {item.length}c
                      </span>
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

            {!result && !loading && (
              <div className="flex items-center justify-center h-64 rounded-xl"
                style={{ background: 'var(--bg2)', border: '1px solid var(--border)', color: '#30304a' }}>
                Los resultados aparecerán aquí
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
