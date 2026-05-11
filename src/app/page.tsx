import Link from 'next/link'
import Sidebar from '@/components/Sidebar'
import { getSearchHistory } from '@/lib/storage'

export default function HomePage() {
  const history = getSearchHistory()
  const recent  = history.slice(0, 5)

  const totalVideos = history.reduce((a, s) => a + s.videos.length, 0)
  const totalOpps   = history.reduce((a, s) => a + s.opportunities, 0)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: 'linear-gradient(135deg,#7c5cfc,#ec4899)' }}>🔭</div>
              <div>
                <h1 className="text-xl font-bold">ViralScope Personal</h1>
                <p className="text-[13px]" style={{ color: '#6060a0' }}>Tu herramienta de research YouTube</p>
              </div>
            </div>
          </div>

          {/* Quick stats */}
          {history.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { label: 'Búsquedas',     value: history.length, color: 'var(--accent2)' },
                { label: 'Vídeos vistos', value: totalVideos,    color: 'var(--cyan)' },
                { label: 'Oportunidades', value: totalOpps,      color: 'var(--red)' },
              ].map(s => (
                <div key={s.label} className="rounded-xl p-4 text-center"
                  style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                  <div className="text-2xl font-bold font-mono" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: '#60607a' }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* CTA */}
          <Link href="/search"
            className="flex items-center justify-center gap-2 w-full py-4 rounded-xl text-[15px] font-semibold transition-all hover:opacity-90 mb-8"
            style={{ background: 'linear-gradient(135deg,#7c5cfc,#6644ea)', color: '#fff' }}>
            🔍 Nueva búsqueda viral
          </Link>

          {/* Quick nav */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { href: '/ideas',     icon: '💡', label: 'Generar ideas',     desc: 'A partir de una keyword' },
              { href: '/titles',    icon: '✍️',  label: 'Títulos & Hooks',   desc: 'Optimizados para CTR' },
              { href: '/analyzer',  icon: '🎬', label: 'Analizar vídeo',    desc: 'Pega una URL de YouTube' },
              { href: '/niches',    icon: '🗺️',  label: 'Mis nichos',        desc: 'Seguimiento de nichos' },
            ].map(a => (
              <Link key={a.href} href={a.href}
                className="p-4 rounded-xl transition-all hover:border-white/15"
                style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                <div className="text-xl mb-1">{a.icon}</div>
                <div className="font-medium text-[13px]">{a.label}</div>
                <div className="text-[11px] mt-0.5" style={{ color: '#60607a' }}>{a.desc}</div>
              </Link>
            ))}
          </div>

          {/* Recent searches */}
          {recent.length > 0 && (
            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
              <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
                <span className="font-medium text-[13px]">📁 Búsquedas recientes</span>
                <Link href="/history" className="text-[12px]" style={{ color: 'var(--accent2)' }}>Ver todas →</Link>
              </div>
              {recent.map(s => (
                <Link key={s.searchedAt} href={`/results?q=${encodeURIComponent(s.keyword)}&at=${encodeURIComponent(s.searchedAt)}`}
                  className="flex items-center gap-3 px-4 py-3 transition-all hover:bg-white/3"
                  style={{ borderBottom: '1px solid var(--border)' }}>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[13px] truncate">{s.keyword}</div>
                    <div className="text-[11px]" style={{ color: '#60607a' }}>
                      {s.videos.length} vídeos · {new Date(s.searchedAt).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                  {s.opportunities > 0 && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: 'rgba(239,68,68,.12)', color: 'var(--red)', border: '1px solid rgba(239,68,68,.2)' }}>
                      🔥 {s.opportunities} opp.
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
