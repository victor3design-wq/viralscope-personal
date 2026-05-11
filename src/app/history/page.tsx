import Link from 'next/link'
import Sidebar from '@/components/Sidebar'
import { getSearchHistory } from '@/lib/storage'
import { fmtNum } from '@/types'

export default function HistoryPage() {
  const history = getSearchHistory()

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold mb-1">📁 Historial de búsquedas</h1>
        <p className="text-[13px] mb-5" style={{ color: '#6060a0' }}>
          {history.length} búsquedas guardadas localmente en <code className="text-xs" style={{ color: 'var(--cyan)' }}>.viralscope/searches.json</code>
        </p>

        {history.length === 0 ? (
          <div className="text-center py-16" style={{ color: '#40405a' }}>
            <div className="text-4xl mb-3">🔍</div>
            <div>Aún no has hecho ninguna búsqueda.</div>
            <Link href="/search" className="inline-block mt-4 px-4 py-2 rounded-lg text-[13px]"
              style={{ background: 'var(--accent)', color: '#fff' }}>
              Hacer primera búsqueda →
            </Link>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Fecha', 'Keyword', 'Vídeos', 'Oportunidades', 'Virales', 'Avg Score', 'Acciones'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] uppercase tracking-widest"
                      style={{ color: '#50507a' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map(s => (
                  <tr key={s.searchedAt} className="transition-colors hover:bg-white/2"
                    style={{ borderBottom: '1px solid var(--border)' }}>
                    <td className="px-4 py-3 text-[12px]" style={{ color: '#60607a' }}>
                      {new Date(s.searchedAt).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-4 py-3 font-medium text-[13px]">{s.keyword}</td>
                    <td className="px-4 py-3 text-[12px] font-mono">{s.videos.length}</td>
                    <td className="px-4 py-3">
                      {s.opportunities > 0
                        ? <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                            style={{ background: 'rgba(239,68,68,.1)', color: 'var(--red)', border: '1px solid rgba(239,68,68,.2)' }}>
                            🔥 {s.opportunities}
                          </span>
                        : <span className="text-[12px]" style={{ color: '#40405a' }}>—</span>
                      }
                    </td>
                    <td className="px-4 py-3">
                      {s.viralCount > 0
                        ? <span className="text-[11px] px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(245,158,11,.1)', color: 'var(--amber)', border: '1px solid rgba(245,158,11,.2)' }}>
                            ⚡ {s.viralCount}
                          </span>
                        : <span className="text-[12px]" style={{ color: '#40405a' }}>—</span>
                      }
                    </td>
                    <td className="px-4 py-3 text-[12px] font-mono" style={{ color: 'var(--accent2)' }}>
                      ×{s.avgOutlier}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link href={`/results?q=${encodeURIComponent(s.keyword)}&at=${encodeURIComponent(s.searchedAt)}`}
                          className="text-[11px] px-3 py-1 rounded-lg transition-all hover:bg-white/5"
                          style={{ border: '1px solid var(--border)', color: '#9090b0' }}>
                          Ver
                        </Link>
                        <Link href={`/ideas?q=${encodeURIComponent(s.keyword)}`}
                          className="text-[11px] px-3 py-1 rounded-lg transition-all"
                          style={{ background: 'rgba(124,92,252,.1)', color: 'var(--accent2)', border: '1px solid rgba(124,92,252,.2)' }}>
                          Ideas
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
