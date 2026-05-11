import { NextRequest, NextResponse } from 'next/server'
import { searchVideos } from '@/lib/youtube'
import { saveSearch } from '@/lib/storage'
import type { SearchFilters, SearchResult } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    if (!body.keyword?.trim()) {
      return NextResponse.json({ error: 'Keyword requerida' }, { status: 400 })
    }

    const filters: SearchFilters = {
      keyword:          body.keyword.trim(),
      language:         body.language     || undefined,
      country:          body.country      || undefined,
      publishedAfter:   body.publishedAfter || undefined,
      minViews:         body.minViews     ? Number(body.minViews)     : undefined,
      maxChannelSubs:   body.maxChannelSubs ? Number(body.maxChannelSubs) : undefined,
      minOutlierScore:  body.minOutlierScore ? Number(body.minOutlierScore) : undefined,
      minDurationSecs:  body.minDurationSecs ? Number(body.minDurationSecs) : undefined,
      maxDurationSecs:  body.maxDurationSecs ? Number(body.maxDurationSecs) : undefined,
      orderBy:          body.orderBy      || 'outlierScore',
      maxResults:       Math.min(Number(body.maxResults || 24), 50),
    }

    const videos = await searchVideos(filters)

    const result: SearchResult = {
      keyword:       filters.keyword,
      videos,
      opportunities: videos.filter(v => v.isOpportunity).length,
      viralCount:    videos.filter(v => v.outlierCategory === 'viral' || v.outlierCategory === 'opportunity').length,
      avgOutlier:    videos.length
        ? Math.round(videos.reduce((a, v) => a + v.outlierScore, 0) / videos.length * 10) / 10
        : 0,
      searchedAt: new Date().toISOString(),
    }

    // Save locally
    saveSearch(result)

    return NextResponse.json({ data: result })

  } catch (err: any) {
    console.error('Search error:', err)
    return NextResponse.json({ error: err.message ?? 'Error en búsqueda' }, { status: 500 })
  }
}
