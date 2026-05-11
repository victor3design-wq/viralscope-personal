import { NextRequest, NextResponse } from 'next/server'
import { analyzeThumbnail } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { title, channel, thumbnailUrl } = await req.json()
    if (!title) return NextResponse.json({ error: 'Título requerido' }, { status: 400 })
    const result = await analyzeThumbnail(title, channel ?? '', thumbnailUrl ?? '')
    return NextResponse.json({ data: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
