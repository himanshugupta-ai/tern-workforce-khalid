'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const REPORT_URL = "https://drive.google.com/file/d/1XyHpzA_rQ8-i1Dv4EMPAOP_K2AnwlNij/view?usp=sharing"

export default function LandingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function startAssessment() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/create-conversation', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to start session')
      router.push(`/conversation/${data.conversation_id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  function viewReport() {
    if (REPORT_URL) window.open(REPORT_URL, '_blank')
  }

  return (
    <div className="stage">
      {/* LEFT — avatar */}
      <section className="left">
        <div className="avatar-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/khalid.png" alt="Dr. Khalid" />
          <div className="live">
            <span className="dot" />
            AI — Ready
          </div>
          <div className="nametag">
            <div className="nm">Dr. Khalid</div>
            <div className="rl">AI Credentialing Interviewer</div>
          </div>
        </div>
      </section>

      {/* RIGHT — content */}
      <section className="right">
        <div className="eyebrow">
          <span className="badge-jci">JCI</span>
          Emirates Health Services
        </div>

        <h1>
          Annual<br />
          Credentialing<br />
          <span>Assessment</span>
        </h1>

        <p className="subtitle">
          JCI compliant assessments for annual credentialing with audit-ready reports for your credentials committee.
        </p>

        <div className="divider" />

        <div className="features">
          <div className="feat">
            <span className="feat-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" />
              </svg>
            </span>
            Licence &amp; registration verification
          </div>
          <div className="feat">
            <span className="feat-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            CME &amp; competency review
          </div>
          <div className="feat">
            <span className="feat-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
            Audit-ready PDF report generated automatically
          </div>
        </div>

        <div className="divider" />

        {error && <div className="error-msg">{error}</div>}

        <div className="actions">
          <button className="btn-primary" onClick={startAssessment} disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" />
                Starting session…
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Start Assessment
              </>
            )}
          </button>
          <button className="btn-ghost" onClick={viewReport}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
            </svg>
            View Report
          </button>
        </div>
      </section>
    </div>
  )
}
