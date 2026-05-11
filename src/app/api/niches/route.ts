import { NextRequest, NextResponse } from 'next/server'
import { getNiches, saveNiche, deleteNiche } from '@/lib/storage'

export async function GET() {
  return NextResponse.json({ niches: getNiches() })
}

export async function POST(req: NextRequest) {
  const niche = await req.json()
  saveNiche(niche)
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id') ?? ''
  deleteNiche(id)
  return NextResponse.json({ ok: true })
}
