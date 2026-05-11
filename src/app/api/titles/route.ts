import { NextRequest, NextResponse } from 'next/server'
import { generateTitles } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { topic, tone } = await req.json()
    if (!topic) return NextResponse.json({ error: 'Topic requerido' }, { status: 400 })
    const result = await generateTitles(topic, tone ?? 'motivacional')
    return NextResponse.json({ data: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
