'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'
import VideoCard from '@/components/VideoCard'
import { OUTLIER_STYLES, fmtNum, type SearchResult } from '@/types'

export default function ResultsPage() {
  const params     = useSearchParams()
  const router     = useRouter()
  const at         = params.get('at') ?? ''
  const q          = params.get('q')  ?? ''

  const [result, setResult] = useState<SearchResult | null>(null)
  const [filter, setFilter] = useState<'all' | 'opportunity' | 'viral'>('all')

  useEffect(() => {
    fetch(`/api/search/history?at=${encodeURIComponent(at)}`)
      .then(r => r.json())
      .then(d => setResult(d.data))
      .catch(() => router.push('/'))
  }, [at])

  if (!result) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex gap-1"><span className="dot"/><span className="dot"/><span className="dot"/></div>
        </main>
      </div>
    )
  }

  const videos = result.videos.filter(v => {
    if (filter === 'opportunity') return v.isOpportunity
    if (filter === 'viral')       return v.outlierCategory === 'viral' || v.outlierCategory === 'opportunity'
    return true
  })

  const cats = [
    { k: 'all',         label: `Todos (${result.videos.length})` },
    { k: 'opportunity', label: `🔥 Oportunidades (${result.opportunities})` },
    { k: 'viral',       label: `⚡ Virales+ (${result.viralCount})` },
  ]

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 flex items-center gap-3 flex-wrap sticky top-0 z-10"
          style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex-1 min-w-0">
            <div className="font-semibold truncate">"{result.keyword}"</div>
            <div className="text-[12px] flex items-center gap-3 mt-0.5" style={{ color: '#60607a' }}>
              <span>{result.videos.length} vídeos</span>
              <span>Avg Outlier: <span style={{ color: 'var(--accent2)' }}>×{result.avgOutlier}</span></span>
              <span>{new Date(result.searchedAt).toLocaleString('es-ES', { dateStyle:'short', timeStyle:'short' })}</span>
            </div>
          </div>

          {/* Export CSV */}
          <button onClick={() => exportCSV(result)}
            className="px-3 py-1.5 rounded-lg text-[12px] transition-all hover:border-white/15"
            style={{ border: '1px solid var(--border)', color: '#9090a8' }}>
            📤 CSV
          </button>
          <Link href="/search"
            className="px-3 py-1.5 rounded-lg text-[12px] font-medium"
            style={{ background: 'var(--accent)', color: '#fff' }}>
            + Nueva
          </Link>
        </div>

        <div className="p-6">
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3 mb-5">
            {[
              { label: 'Vídeos',        val: result.videos.length, color: '#e8e8f0' },
              { label: 'Oportunidades', val: result.opportunities, color: 'var(--red)' },
              { label: 'Virales',       val: result.viralCount,    color: 'var(--amber)' },
              { label: 'Avg Score',     val: `×${result.avgOutlier}`, color: 'var(--accent2)' },
            ].map(s => (
              <div key={s.label} className="rounded-xl p-3 text-center"
                style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                <div className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.val}</div>
                <div className="text-[11px] mt-0.5" style={{ color: '#50507a' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 p-1 rounded-xl w-fit mb-5" style={{ background: 'var(--bg3)' }}>
            {cats.map(c => (
              <button key={c.k} onClick={() => setFilter(c.k as any)}
                className="px-4 py-1.5 rounded-lg text-[12px] font-medium transition-all"
                style={{
                  background: filter === c.k ? 'var(--bg2)' : 'transparent',
                  color:      filter === c.k ? '#e8e8f0'   : '#60607a',
                  border:     filter === c.k ? '1px solid var(--border)' : '1px solid transparent',
                }}>
                {c.label}
              </button>
            ))}
          </div>

          {/* Video grid */}
          {videos.length === 0
            ? <div className="text-center py-16" style={{ color: '#50507a' }}>
                No hay vídeos con este filtro
              </div>
            : <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {videos.map(v => <VideoCard key={v.youtubeId} video={v} searchedAt={at} />)}
              </div>
          }

          {/* Ideas quick link */}
          <div className="mt-8 p-4 rounded-xl flex items-center gap-4"
            style={{ background: 'rgba(124,92,252,.08)', border: '1px solid rgba(124,92,252,.2)' }}>
            <div className="text-2xl">💡</div>
            <div className="flex-1">
              <div className="font-medium text-[13px]">Generar ideas a partir de estos resultados</div>
              <div className="text-[12px] mt-0.5" style={{ color: '#6060a0' }}>
                Usa los vídeos virales como referencia para crear contenido similar
              </div>
            </div>
            <Link href={`/ideas?q=${encodeURIComponent(result.keyword)}`}
              className="px-4 py-2 rounded-lg text-[12px] font-medium transition-all hover:opacity-90"
              style={{ background: 'var(--accent)', color: '#fff' }}>
              Generar ideas →
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

function exportCSV(result: SearchResult) {
  const rows = [
    ['Título', 'Canal', 'Subs', 'Views', 'Views/día', 'Outlier', 'Categoría', 'Oportunidad', 'Días', 'Duración', 'URL'].join(','),
    ...result.videos.map(v => [
      `"${v.title.replace(/"/g, '""')}"`,
      `"${v.channelTitle}"`,
      v.channelSubs,
      v.viewCount,
      v.viewsPerDay,
      v.outlierScore,
      v.outlierCategory,
      v.isOpportunity ? 'Sí' : 'No',
      v.daysOld,
      v.duration,
      `https://youtube.com/watch?v=${v.youtubeId}`,
    ].join(',')),
  ].join('\n')

  const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = `viralscope-${result.keyword}-${result.searchedAt.slice(0,10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
