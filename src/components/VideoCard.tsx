'use client'
import Image from 'next/image'
import Link from 'next/link'
import { OUTLIER_STYLES, fmtNum, fmtDays, type VideoResult } from '@/types'

interface Props {
  video: VideoResult
  searchedAt?: string
}

export default function VideoCard({ video: v, searchedAt }: Props) {
  const s = OUTLIER_STYLES[v.outlierCategory]

  return (
    <div className="rounded-xl overflow-hidden transition-all hover:-translate-y-0.5 hover:border-white/15 cursor-pointer fade-up"
      style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>

      {/* Thumbnail */}
      <div className="relative aspect-video bg-zinc-900 overflow-hidden">
        {v.thumbnailUrl
          ? <Image src={v.thumbnailUrl} alt={v.title} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
          : <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-20">🎬</div>
        }

        {/* Overlays */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,.65) 0%, transparent 55%)' }} />
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[11px] font-bold font-mono border"
          style={{ background: 'rgba(0,0,0,.8)', color: s.cls.split(' ')[0].replace('text-',''), borderColor: 'rgba(255,255,255,.15)' }}>
          ×{v.outlierScore}
        </div>
        {v.isOpportunity && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-bold"
            style={{ background: 'rgba(239,68,68,.85)', color: '#fff' }}>🔥 OPP</div>
        )}
        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-mono"
          style={{ background: 'rgba(0,0,0,.85)', color: '#ccc' }}>{v.duration}</div>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="text-[11px] mb-1" style={{ color: 'var(--accent2)' }}>
          📺 {v.channelTitle} · {fmtNum(v.channelSubs)} subs
        </div>
        <p className="text-[13px] font-medium leading-snug mb-2 line-clamp-2" style={{ color: '#e8e8f0' }}>
          {v.title}
        </p>

        {/* Category badge */}
        <div className="flex items-center gap-1.5 mb-2 flex-wrap">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.cls}`}>
            {s.emoji} {s.label}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'var(--bg3)', color: '#7070a0' }}>
            hace {fmtDays(v.daysOld)}
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-1 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
          {[
            ['Views',    fmtNum(v.viewCount),   '#e8e8f0'],
            ['Views/día', fmtNum(v.viewsPerDay), 'var(--amber)'],
            ['V/Subs',   `${v.viewsToSubsRatio}x`, 'var(--green)'],
          ].map(([label, val, color]) => (
            <div key={label} className="text-center">
              <div className="text-[12px] font-bold font-mono" style={{ color }}>{val}</div>
              <div className="text-[10px]" style={{ color: '#50507a' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Analyzer link */}
        <Link href={`/analyzer?v=${encodeURIComponent(v.youtubeId)}&title=${encodeURIComponent(v.title)}&channel=${encodeURIComponent(v.channelTitle)}&subs=${v.channelSubs}&views=${v.viewCount}&vpd=${v.viewsPerDay}&score=${v.outlierScore}&days=${v.daysOld}&thumb=${encodeURIComponent(v.thumbnailUrl)}`}
          className="mt-3 block text-center py-1.5 rounded-lg text-[12px] font-medium transition-all hover:opacity-90"
          style={{ background: 'rgba(124,92,252,.15)', color: 'var(--accent2)', border: '1px solid rgba(124,92,252,.25)' }}>
          🤖 Analizar con IA →
        </Link>
      </div>
    </div>
  )
}
