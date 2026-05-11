import { NextRequest, NextResponse } from 'next/server'
import { generateIdeas } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { keyword, context, topVideos } = await req.json()
    if (!keyword) return NextResponse.json({ error: 'Keyword requerida' }, { status: 400 })
    const ideas = await generateIdeas(keyword, context, topVideos)
    return NextResponse.json({ data: ideas })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
