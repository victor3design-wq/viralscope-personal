// ============================================================
// ViralScope Personal — YouTube API + Outlier Scoring
// ============================================================

import type { VideoResult, SearchFilters, OutlierCategory } from '@/types'

const YT = 'https://www.googleapis.com/youtube/v3'
const KEY = process.env.YOUTUBE_API_KEY!

// ── Outlier Score ─────────────────────────────────────────────

function outlierScore(
  views: number,
  channelAvg: number,
  viewsPerDay: number,
  subs: number,
  daysOld: number,
  likes: number,
  comments: number,
): number {
  let base: number

  if (channelAvg > 0) {
    base = views / channelAvg
  } else {
    // Fallback composite
    const vpdNorm   = Math.log10(Math.max(viewsPerDay, 1)) / 6
    const ratioNorm = subs > 0 ? Math.min(views / subs, 20) / 20 : 0
    const freshness = Math.max(0, 1 - daysOld / 90)
    base = (vpdNorm * 0.4 + ratioNorm * 0.4 + freshness * 0.2) * 15
  }

  let mult = 1.0
  if (subs < 100_000 && views > 500_000)         mult += 0.15
  if (daysOld <= 7 && viewsPerDay > 100_000)      mult += 0.20
  if (likes > 0 && likes / views >= 0.03)         mult += 0.10
  if (comments > 0 && comments / views >= 0.005)  mult += 0.05
  if (daysOld > 180)                              mult -= 0.10
  if (subs > 5_000_000)                           mult -= 0.15

  return Math.max(0, Math.round(base * mult * 10) / 10)
}

function scoreCategory(s: number): OutlierCategory {
  if (s >= 10) return 'opportunity'
  if (s >= 3)  return 'viral'
  if (s >= 1)  return 'interesting'
  return 'normal'
}

function isOpportunity(views: number, subs: number, daysOld: number, vpd: number, score: number): boolean {
  let n = 0
  if (score >= 5)                   n++
  if (subs > 0 && subs < 500_000)  n++
  if (daysOld < 30)                 n++
  if (subs > 0 && views / subs > 5) n++
  if (vpd > 50_000)                 n++
  return n >= 3
}

// ── Duration helpers ──────────────────────────────────────────

function parseDur(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + (+(m[3] ?? 0))
}

function fmtDur(s: number): string {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  if (h > 0) return `${h}:${pad(m)}:${pad(sec)}`
  return `${m}:${pad(sec)}`
}

const pad = (n: number) => String(n).padStart(2, '0')

// ── YouTube fetch wrapper ─────────────────────────────────────

async function yt<T>(endpoint: string, params: Record<string, string | number>): Promise<T> {
  const url = new URL(`${YT}/${endpoint}`)
  url.searchParams.set('key', KEY)
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  }

  const res = await fetch(url.toString(), { next: { revalidate: 300 } })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg = err?.error?.message ?? `YouTube API error ${res.status}`
    const quota = res.status === 403 && err?.error?.errors?.[0]?.reason?.includes('quota')
    throw new Error(quota ? '❌ Cuota de YouTube agotada (10.000 unidades/día). Vuelve mañana.' : msg)
  }

  return res.json()
}

// ── Channel fetcher (batch) ───────────────────────────────────

interface ChannelRow {
  subscriberCount:  number
  avgViewsPerVideo: number
  uploadsId:        string
}

async function fetchChannels(ids: string[]): Promise<Map<string, ChannelRow>> {
  const map = new Map<string, ChannelRow>()
  const chunks: string[][] = []
  for (let i = 0; i < ids.length; i += 50) chunks.push(ids.slice(i, i + 50))

  for (const chunk of chunks) {
    const data = await yt<any>('channels', {
      part:       'statistics,contentDetails',
      id:         chunk.join(','),
      maxResults: 50,
    })
    for (const ch of data.items ?? []) {
      const subs  = parseInt(ch.statistics.subscriberCount ?? '0')
      const total = parseInt(ch.statistics.viewCount ?? '0')
      const vids  = parseInt(ch.statistics.videoCount ?? '1')
      map.set(ch.id, {
        subscriberCount:  subs,
        avgViewsPerVideo: vids > 0 ? Math.round(total / vids) : 0,
        uploadsId:        ch.contentDetails?.relatedPlaylists?.uploads ?? '',
      })
    }
  }
  return map
}

// ── Main search ───────────────────────────────────────────────

export async function searchVideos(f: SearchFilters): Promise<VideoResult[]> {
  // 1. Search
  const searchParams: Record<string, string | number> = {
    part:            'snippet',
    q:               f.keyword,
    type:            'video',
    maxResults:      Math.min(f.maxResults ?? 24, 50),
    order:           'relevance',
    safeSearch:      'none',
    videoEmbeddable: 'true',
  }
  if (f.language)      searchParams.relevanceLanguage = f.language
  if (f.country)       searchParams.regionCode        = f.country
  if (f.publishedAfter) searchParams.publishedAfter   = new Date(f.publishedAfter).toISOString()
  if (f.minDurationSecs && f.minDurationSecs > 1200)  searchParams.videoDuration = 'long'
  else if (f.maxDurationSecs && f.maxDurationSecs < 240) searchParams.videoDuration = 'short'
  else if (f.minDurationSecs && f.minDurationSecs >= 240) searchParams.videoDuration = 'medium'

  const searchData = await yt<any>('search', searchParams)
  const items = searchData.items ?? []
  if (!items.length) return []

  const videoIds   = items.map((i: any) => i.id.videoId).filter(Boolean) as string[]
  const channelIds = [...new Set(items.map((i: any) => i.snippet.channelId))] as string[]

  // 2. Parallel: video details + channel data
  const [videoData, channelMap] = await Promise.all([
    yt<any>('videos', {
      part:       'snippet,statistics,contentDetails',
      id:         videoIds.join(','),
      maxResults: 50,
    }),
    fetchChannels(channelIds),
  ])

  // 3. Assemble
  const now = Date.now()
  const results: VideoResult[] = []

  for (const item of videoData.items ?? []) {
    const ch    = channelMap.get(item.snippet.channelId)
    const views = parseInt(item.statistics?.viewCount    ?? '0')
    const likes = parseInt(item.statistics?.likeCount    ?? '0')
    const comms = parseInt(item.statistics?.commentCount ?? '0')
    const subs  = ch?.subscriberCount  ?? 0
    const avg   = ch?.avgViewsPerVideo ?? 0

    const publishedAt    = item.snippet.publishedAt
    const daysOld        = Math.max(1, Math.round((now - new Date(publishedAt).getTime()) / 86_400_000))
    const durationSecs   = parseDur(item.contentDetails?.duration ?? 'PT0S')
    const viewsPerDay    = Math.round(views / daysOld)
    const ratio          = subs > 0 ? Math.round((views / subs) * 100) / 100 : 0
    const score          = outlierScore(views, avg, viewsPerDay, subs, daysOld, likes, comms)
    const thumbs         = item.snippet.thumbnails
    const thumbnailUrl   =
      thumbs.maxres?.url ?? thumbs.standard?.url ?? thumbs.high?.url ?? thumbs.medium?.url ?? thumbs.default?.url ?? ''

    // Client-side filters
    if (f.minViews       && views    < f.minViews)       continue
    if (f.maxChannelSubs && subs     > f.maxChannelSubs) continue
    if (f.minOutlierScore && score   < f.minOutlierScore) continue
    if (f.minDurationSecs && durationSecs < f.minDurationSecs) continue
    if (f.maxDurationSecs && durationSecs > f.maxDurationSecs) continue

    results.push({
      youtubeId:        item.id,
      title:            item.snippet.title,
      description:      item.snippet.description,
      thumbnailUrl,
      tags:             item.snippet.tags ?? [],
      channelId:        item.snippet.channelId,
      channelTitle:     item.snippet.channelTitle,
      channelSubs:      subs,
      channelAvgViews:  avg,
      viewCount:        views,
      likeCount:        likes,
      commentCount:     comms,
      publishedAt,
      daysOld,
      duration:         fmtDur(durationSecs),
      durationSeconds:  durationSecs,
      viewsPerDay,
      viewsToSubsRatio: ratio,
      outlierScore:     score,
      outlierCategory:  scoreCategory(score),
      isOpportunity:    isOpportunity(views, subs, daysOld, viewsPerDay, score),
      language:         item.snippet.defaultAudioLanguage,
    })
  }

  // Sort
  return results.sort((a, b) => {
    switch (f.orderBy) {
      case 'viewCount':   return b.viewCount   - a.viewCount
      case 'viewsPerDay': return b.viewsPerDay - a.viewsPerDay
      case 'publishedAt': return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      default:            return b.outlierScore - a.outlierScore
    }
  })
}
