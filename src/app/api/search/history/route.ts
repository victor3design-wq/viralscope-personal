import { NextRequest, NextResponse } from 'next/server'
import { getSearchById } from '@/lib/storage'

export async function GET(req: NextRequest) {
  const at   = req.nextUrl.searchParams.get('at') ?? ''
  const data = getSearchById(at)
  if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ data })
}
