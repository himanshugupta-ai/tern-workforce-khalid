import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Missing conversation id' }, { status: 400 })
  }

  const apiKey = process.env.TAVUS_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'TAVUS_API_KEY not configured' }, { status: 500 })
  }

  try {
    const res = await fetch(`https://tavusapi.com/v2/conversations/${id}`, {
      headers: { 'x-api-key': apiKey },
    })

    const data = await res.json()

    if (!res.ok) {
      const msg = data.message || data.error || `Tavus error ${res.status}`
      return NextResponse.json({ error: msg }, { status: res.status })
    }

    return NextResponse.json({
      conversation_id: data.conversation_id,
      conversation_url: data.conversation_url,
      status: data.status,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unexpected error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
