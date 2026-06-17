'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DailyCall = any

export default function ConversationPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const callRef = useRef<DailyCall>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const audioRefs = useRef<Map<string, HTMLAudioElement>>(new Map())

  const [isMuted, setIsMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)
  const [status, setStatus] = useState<'loading' | 'connecting' | 'connected' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [remoteJoined, setRemoteJoined] = useState(false)

  const attachVideoTrack = useCallback((participant: DailyCall, ref: React.RefObject<HTMLVideoElement | null>) => {
    const track = participant?.tracks?.video?.track
    if (track && ref.current) {
      ref.current.srcObject = new MediaStream([track])
    }
  }, [])

  const handleAudioTrack = useCallback((participant: DailyCall) => {
    if (participant.local) return
    const track = participant?.tracks?.audio?.track
    if (!track) return
    const sid = participant.session_id
    let audio = audioRefs.current.get(sid)
    if (!audio) {
      audio = new Audio()
      audio.autoplay = true
      audioRefs.current.set(sid, audio)
    }
    audio.srcObject = new MediaStream([track])
  }, [])

  const updateTracks = useCallback(() => {
    if (!callRef.current) return
    const participants: DailyCall = callRef.current.participants()
    const local = participants.local
    if (local) attachVideoTrack(local, localVideoRef)

    const remotes = Object.values(participants).filter((p: DailyCall) => !p.local)
    if (remotes.length > 0) {
      const remote = remotes[0] as DailyCall
      attachVideoTrack(remote, remoteVideoRef)
      handleAudioTrack(remote)
      setRemoteJoined(true)
    }
  }, [attachVideoTrack, handleAudioTrack])

  useEffect(() => {
    let call: DailyCall

    async function init() {
      try {
        // Fetch the conversation URL server-side
        const res = await fetch(`/api/get-conversation?id=${id}`)
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load session')
        const { conversation_url } = data

        // Dynamic import — daily-js is browser-only
        const DailyIframe = (await import('@daily-co/daily-js')).default

        call = DailyIframe.createCallObject({
          audioSource: true,
          videoSource: true,
        })
        callRef.current = call
        setStatus('connecting')

        call.on('participant-updated', updateTracks)
        call.on('participant-joined', updateTracks)
        call.on('track-started', updateTracks)

        call.on('left-meeting', () => {
          router.push('/')
        })

        call.on('error', (e: DailyCall) => {
          setErrorMsg(e?.errorMsg || 'Call error')
          setStatus('error')
        })

        await call.join({ url: conversation_url })
        setStatus('connected')
        updateTracks()
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Unknown error')
        setStatus('error')
      }
    }

    init()

    return () => {
      if (callRef.current) {
        callRef.current.leave().catch(() => {})
        callRef.current.destroy().catch(() => {})
      }
      audioRefs.current.forEach(a => { a.srcObject = null })
      audioRefs.current.clear()
    }
  }, [id, router, updateTracks])

  const toggleMute = async () => {
    if (!callRef.current) return
    const next = !isMuted
    await callRef.current.setLocalAudio(!next)
    setIsMuted(next)
  }

  const toggleCamera = async () => {
    if (!callRef.current) return
    const next = !isCameraOff
    await callRef.current.setLocalVideo(!next)
    setIsCameraOff(next)
  }

  const endCall = async () => {
    if (callRef.current) {
      try { await callRef.current.leave() } catch { /* ignore */ }
    }
    router.push('/')
  }

  if (status === 'loading' || status === 'connecting') {
    return (
      <div className="call-loading">
        <div className="spinner-lg" />
        <span>{status === 'loading' ? 'Loading session…' : 'Connecting…'}</span>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="call-loading">
        <p style={{ color: '#ff8080', marginBottom: 16 }}>{errorMsg || 'Something went wrong'}</p>
        <button className="btn-ghost" onClick={() => router.push('/')} style={{ padding: '10px 24px', borderRadius: 12 }}>
          Go back
        </button>
      </div>
    )
  }

  return (
    <div className="call-page">
      <div className="call-tiles">
        {/* AI avatar tile */}
        <div className="tile">
          {remoteJoined ? (
            <video ref={remoteVideoRef} autoPlay playsInline />
          ) : (
            <div className="tile-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <span>Waiting for Dr. Khalid…</span>
            </div>
          )}
          <div className="tile-label">Dr. Khalid</div>
        </div>

        {/* Local camera tile */}
        <div className="tile">
          {!isCameraOff ? (
            <video ref={localVideoRef} autoPlay playsInline muted />
          ) : (
            <div className="tile-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
              <span>Camera off</span>
            </div>
          )}
          <div className="tile-label">You</div>
        </div>
      </div>

      {/* Controls */}
      <div className="call-controls">
        {/* Mute */}
        <button
          className={`ctrl-btn mic${isMuted ? ' off' : ''}`}
          onClick={toggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <svg viewBox="0 0 24 24">
              <path d="M1 1l22 22M9 9v3a3 3 0 005.12 2.12M15 9.34V4a3 3 0 00-5.94-.6M17.25 16.74A6.93 6.93 0 0019 12h-2a4.93 4.93 0 01-.75 2.57M12 19v3M8 19h8M5 12a7 7 0 001.1 3.77" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" /><path d="M19 12a7 7 0 01-14 0M12 19v3M8 22h8" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
          )}
        </button>

        {/* Camera */}
        <button
          className={`ctrl-btn cam${isCameraOff ? ' off' : ''}`}
          onClick={toggleCamera}
          title={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
        >
          {isCameraOff ? (
            <svg viewBox="0 0 24 24">
              <path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" /><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24">
              <path d="M23 7l-7 5 7 5V7z" fill="currentColor" /><rect x="1" y="5" width="15" height="14" rx="2" fill="currentColor" />
            </svg>
          )}
        </button>

        {/* End call */}
        <button className="ctrl-btn end" onClick={endCall} title="End call">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.58.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.01L6.6 10.8z" />
          </svg>
        </button>
      </div>
    </div>
  )
}
