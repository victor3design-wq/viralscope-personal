import { NextRequest, NextResponse } from 'next/server'
import { analyzeVideoStream } from '@/lib/ai'
import type { VideoResult } from '@/types'

export async function POST(req: NextRequest) {
  const video: VideoResult = await req.json()

  const encoder = new TextEncoder()
  const stream  = new ReadableStream({
    async start(ctrl) {
      try {
        for await (const chunk of analyzeVideoStream(video)) {
          ctrl.enqueue(encoder.encode(chunk))
        }
      } catch (err: any) {
        ctrl.enqueue(encoder.encode(`\n\n[Error: ${err.message}]`))
      } finally {
        ctrl.close()
      }
    },
  })

  return new NextResponse(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
