'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

const LANGS    = [['', 'Cualquiera'], ['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['de', 'Deutsch']]
const COUNTRIES= [['', 'Cualquiera'], ['ES', 'España'], ['MX', 'México'], ['AR', 'Argentina'], ['US', 'USA'], ['GB', 'UK'], ['CO', 'Colombia']]
const PERIODS  = [['', 'Cualquiera'], ['7d', 'Última semana'], ['30d', 'Último mes'], ['90d', 'Últimos 3 meses'], ['365d', 'Último año']]
const ORDERS   = [['outlierScore', 'Outlier Score'], ['viewCount', 'Views totales'], ['viewsPerDay', 'Views/día'], ['publishedAt', 'Más recientes']]
const SCORES   = [['', 'Todos'], ['1', 'Interesante (1+)'], ['3', 'Viral (3+)'], ['10', 'Oportunidad (10+)']]

function periodToDate(p: string): string | undefined {
  if (!p) return undefined
  const d = new Date()
  const days = p === '7d' ? 7 : p === '30d' ? 30 : p === '90d' ? 90 : 365
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

export default function SearchPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [step, setStep]       = useState('')

  const [form, setForm] = useState({
    keyword: '', language: '', country: '', period: '',
    minViews: '', maxChannelSubs: '', minOutlierScore: '',
    orderBy: 'outlierScore', maxResults: '24',
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!form.keyword.trim()) { setError('Introduce una keyword'); return }

    setLoading(true); setError(''); setStep('Consultando YouTube API...')

    try {
      const body = {
        keyword:         form.keyword.trim(),
        language:        form.language    || undefined,
        country:         form.country     || undefined,
        publishedAfter:  periodToDate(form.period),
        minViews:        form.minViews         ? Number(form.minViews)         : undefined,
        maxChannelSubs:  form.maxChannelSubs   ? Number(form.maxChannelSubs)   : undefined,
        minOutlierScore: form.minOutlierScore  ? Number(form.minOutlierScore)  : undefined,
        orderBy:         form.orderBy,
        maxResults:      Number(form.maxResults),
      }

      setStep('Calculando Outlier Scores...')
      const res  = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()

      if (!res.ok) { setError(data.error); return }

      setStep('¡Listo!')
      const searchedAt = data.data.searchedAt
      router.push(`/results?q=${encodeURIComponent(form.keyword)}&at=${encodeURIComponent(searchedAt)}`)

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false); setStep('')
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-xl font-bold mb-1">🔍 Nueva búsqueda viral</h1>
          <p className="text-[13px] mb-6" style={{ color: '#6060a0' }}>
            Introduce una keyword, nicho o nombre de canal para detectar vídeos con alto potencial.
          </p>

          <form onSubmit={handleSearch}>
            <div className="rounded-xl p-5 mb-4" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
              <label className="block text-[11px] uppercase tracking-widest mb-2" style={{ color: '#60607a' }}>
                Keyword, nicho o canal *
              </label>
              <input
                value={form.keyword}
                onChange={e => set('keyword', e.target.value)}
                placeholder="ej: fitness after 40, calisthenics, @MrBeast..."
                className="w-full px-4 py-3 rounded-lg text-[14px] outline-none transition-all"
                style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e  => e.target.style.borderColor = 'var(--border2)'}
              />
            </div>

            {/* Filters grid */}
            <div className="rounded-xl p-5 mb-4" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
              <div className="text-[11px] uppercase tracking-widest mb-3" style={{ color: '#60607a' }}>Filtros</div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Idioma',        key: 'language',        opts: LANGS },
                  { label: 'País',          key: 'country',         opts: COUNTRIES },
                  { label: 'Publicado en',  key: 'period',          opts: PERIODS },
                  { label: 'Ordenar por',   key: 'orderBy',         opts: ORDERS },
                  { label: 'Outlier Score', key: 'minOutlierScore', opts: SCORES },
                  { label: 'Resultados',    key: 'maxResults',      opts: [['12','12'],['24','24'],['50','50']] },
                ].map(({ label, key, opts }) => (
                  <div key={key}>
                    <label className="block text-[11px] mb-1" style={{ color: '#70708a' }}>{label}</label>
                    <select
                      value={(form as any)[key]}
                      onChange={e => set(key, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
                      style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#c0c0d8' }}>
                      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* Number inputs */}
              <div className="grid grid-cols-2 gap-3 mt-3">
                {[
                  { label: 'Mín. Views',        key: 'minViews',       ph: 'ej: 100000' },
                  { label: 'Máx. Subs del canal',key: 'maxChannelSubs', ph: 'ej: 500000' },
                ].map(({ label, key, ph }) => (
                  <div key={key}>
                    <label className="block text-[11px] mb-1" style={{ color: '#70708a' }}>{label}</label>
                    <input
                      type="number"
                      value={(form as any)[key]}
                      onChange={e => set(key, e.target.value)}
                      placeholder={ph}
                      className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
                      style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#c0c0d8' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="px-4 py-3 rounded-lg mb-4 text-[13px]"
                style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', color: '#f87171' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-[14px] transition-all hover:opacity-90 disabled:opacity-60"
              style={{ background: loading ? 'var(--bg3)' : 'linear-gradient(135deg,#7c5cfc,#6644ea)', color: '#fff' }}>
              {loading
                ? <span className="flex items-center justify-center gap-3">
                    <span className="flex gap-1"><span className="dot"/><span className="dot"/><span className="dot"/></span>
                    {step}
                  </span>
                : '🔍 Buscar vídeos virales'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
