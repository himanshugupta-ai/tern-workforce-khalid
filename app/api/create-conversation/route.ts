import { NextResponse } from 'next/server'

export async function POST() {
  const apiKey = process.env.TAVUS_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'TAVUS_API_KEY not configured' }, { status: 500 })
  }

  try {
    const res = await fetch('https://tavusapi.com/v2/conversations', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        persona_id: 'p5924ad0bfd8',
        conversation_name: 'Dr. Khalid — Credentialing Session',
        conversational_context:
          'Physician: Dr. Ahmed Al-Rashidi. Specialty: Internal Medicine. Facility: Dubai Hospital, Dubai Health Authority. Assessment: Annual Recredentialing.',
        custom_greeting:
          "Hello Dr. Al-Rashidi, my name is Dr. Khalid, and I'll be conducting your annual credentialing assessment today on behalf of Emirates Health Services. This is a structured evaluation aligned with JCI Medical Staff standards. I'll be asking you three questions covering your licence status, continuing medical education, and clinical competency. Please respond as fully as you can. Let's begin with the first question. Can you confirm your full name, current medical licence number, and the authority that issued it — DHA, DOH, or MOH?",
        properties: {
          max_call_duration: 1800,
          enable_recording: true,
          enable_transcription: true,
        },
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      const msg = data.message || data.error || `Tavus error ${res.status}`
      return NextResponse.json({ error: msg }, { status: res.status })
    }

    return NextResponse.json({
      conversation_id: data.conversation_id,
      conversation_url: data.conversation_url,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unexpected error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
