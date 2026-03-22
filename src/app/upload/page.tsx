'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// ─────────────────────────────────────────────────────
// CANVAS BACKGROUND — same animated system as intro page
// ─────────────────────────────────────────────────────
function AnimatedCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let W = 0, H = 0, tick = 0, raf = 0

    const rand = (a: number, b: number) => Math.random() * (b - a) + a

    const blobs = [
      { x: .05, y: .1,  r: .22, c: [99,102,241],  p: 0,   s: .012, dx:  .0008, dy:  .0006 },
      { x: .9,  y: .08, r: .18, c: [26,107,255],   p: 1.5, s: .015, dx: -.0006, dy:  .0008 },
      { x: .95, y: .88, r: .20, c: [96,165,250],   p: .8,  s: .009, dx: -.0008, dy: -.0006 },
      { x: .02, y: .92, r: .18, c: [52,211,153],   p: 2,   s: .018, dx:  .0010, dy: -.0006 },
      { x: .5,  y: .98, r: .16, c: [167,139,250],  p: .4,  s: .012, dx: -.0004, dy: -.0010 },
      { x: .92, y: .5,  r: .14, c: [244,114,182],  p: 1,   s: .015, dx: -.0006, dy:  .0004 },
    ]

    const pts = Array.from({ length: 70 }, (_, i) => {
      const cs = [[99,102,241],[26,107,255],[96,165,250],[52,211,153],[167,139,250]]
      return { x: rand(0,1), y: rand(0,1), vx: rand(-.0008,.0008), vy: rand(-.001,.001), r: rand(1,2.5), a: rand(.15,.5), c: cs[i%5], ph: rand(0,6.28) }
    })

    const strs = Array.from({ length: 8 }, (_, i) => {
      const cs = [[99,102,241],[26,107,255],[96,165,250],[52,211,153]]
      return { x: rand(0,1), y: rand(0,1.2), l: rand(50,120), s: rand(.002,.005), a: rand(.1,.22), c: cs[i%4] }
    })

    const resize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    function draw() {
      tick++
      const g = ctx.createLinearGradient(0, 0, W, H)
      g.addColorStop(0, '#eef2ff'); g.addColorStop(.5, '#f0f4ff'); g.addColorStop(1, '#f5f0ff')
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

      blobs.forEach(b => {
        b.p += b.s; b.x += b.dx; b.y += b.dy
        if (b.x < 0 || b.x > 1) b.dx *= -1
        if (b.y < 0 || b.y > 1) b.dy *= -1
        const cx = b.x * W, cy = b.y * H
        const r = b.r * Math.min(W, H) * (1 + Math.sin(b.p) * .07)
        const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        gr.addColorStop(0,   `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0.10)`)
        gr.addColorStop(.5,  `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0.05)`)
        gr.addColorStop(1,   `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0)`)
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H)
      })

      for (let i = 0; i < 14; i++) {
        const a = .022 + Math.sin(tick * .008 + i * .5) * .01
        ctx.save(); ctx.strokeStyle = `rgba(99,102,241,${a})`; ctx.lineWidth = .4
        ctx.beginPath(); ctx.moveTo(i / 13 * W, 0); ctx.lineTo(i / 13 * W, H); ctx.stroke(); ctx.restore()
      }
      for (let i = 0; i < 9; i++) {
        const a = .018 + Math.sin(tick * .008 + i * .6) * .008
        ctx.save(); ctx.strokeStyle = `rgba(99,102,241,${a})`; ctx.lineWidth = .4
        ctx.beginPath(); ctx.moveTo(0, i / 8 * H); ctx.lineTo(W, i / 8 * H); ctx.stroke(); ctx.restore()
      }

      strs.forEach(s => {
        s.y -= s.s
        if (s.y < -.15) { s.y = 1.15; s.x = rand(0, 1) }
        const x = s.x * W, y = s.y * H, ey = y - s.l
        const sg = ctx.createLinearGradient(x, y, x, ey)
        sg.addColorStop(0,   `rgba(${s.c[0]},${s.c[1]},${s.c[2]},0)`)
        sg.addColorStop(.5,  `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${s.a})`)
        sg.addColorStop(1,   `rgba(${s.c[0]},${s.c[1]},${s.c[2]},0)`)
        ctx.save(); ctx.strokeStyle = sg; ctx.lineWidth = .8
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, ey); ctx.stroke(); ctx.restore()
      })

      pts.forEach(p => {
        p.ph += .016; p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0
        if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0
        const a = p.a * (.7 + Math.sin(p.ph) * .3)
        ctx.save(); ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${a})`
        ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore()
      })

      const sy = (tick % 260) / 260 * H
      const sg2 = ctx.createLinearGradient(0, 0, W, 0)
      sg2.addColorStop(0, 'rgba(99,102,241,0)'); sg2.addColorStop(.5, 'rgba(99,102,241,0.07)'); sg2.addColorStop(1, 'rgba(99,102,241,0)')
      ctx.save(); ctx.strokeStyle = sg2; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke(); ctx.restore()

      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}

// ─────────────────────────────────────────────────────
// SEVERITY CARD
// ─────────────────────────────────────────────────────
const SEVERITIES = [
  { key: 'minor',    label: 'MIN',  fullLabel: 'Minor',    color: '#22c55e' },
  { key: 'moderate', label: 'MOD',  fullLabel: 'Moderate', color: '#f59e0b' },
  { key: 'major',    label: 'MAJ',  fullLabel: 'Major',    color: '#ef4444' },
  { key: 'critical', label: 'CRIT', fullLabel: 'Critical', color: '#7c3aed' },
]

// ─────────────────────────────────────────────────────
// LOADING OVERLAY
// ─────────────────────────────────────────────────────
const STEPS = [
  'Uploading image...',
  'Running YOLO accident detection...',
  'Analysing scene...',
  'Processing results...',
]

// ─────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────
export default function UploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [file, setFile]               = useState<File | null>(null)
  const [isDragging, setIsDragging]   = useState(false)
  const [severity, setSeverity]       = useState('minor')
  const [city, setCity]               = useState('Ahmedabad')
  const [location, setLocation]       = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [now, setNow] = useState(new Date())
  const [uploadState, setUploadState] = useState<'idle'|'processing'|'no_incident'>('idle')
  const [yoloResult, setYoloResult] = useState<any>(null)

  // ── Clock timer ────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // ── File handling (images only) ────────────────────
  const handleFile = (f: File) => {
    if (f.size > 10 * 1024 * 1024) {
      alert('File too large. Maximum size is 10MB. Please choose a smaller image.')
      return
    }
    if (!f.type.startsWith('image/')) return // images only
    setFile(f)
    setUploadState('idle')
    setYoloResult(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  // ── YOLO analysis flow ─────────────────────────────
  const startAnalysis = async () => {
    if (!file) return
    setIsAnalyzing(true)
    setCurrentStep(0)
    setUploadState('processing')

    // Cycle through steps every 800ms
    let step = 0
    const iv = setInterval(() => {
      step++
      if (step < STEPS.length) setCurrentStep(step)
    }, 800)

    try {
      // Send image to YOLO
      const formData = new FormData()
      formData.append('file', file)
      const yoloRes = await fetch('/api/yolo', { method: 'POST', body: formData })
      const yoloData = await yoloRes.json()

      clearInterval(iv)
      setCurrentStep(STEPS.length - 1)
      await new Promise(r => setTimeout(r, 600))
      setIsAnalyzing(false)

      if (yoloData.detected === true && yoloData.confidence >= 0.5) {
        // Fetch random Supabase incident for location
        const locRes = await fetch('/api/data/incidents')
        const locData = await locRes.json()
        const incidents = locData.incidents || []
        const randomIncident = incidents[Math.floor(Math.random() * incidents.length)] || {}

        sessionStorage.setItem('yolo_detection', JSON.stringify({
          detected: true,
          confidence: yoloData.confidence,
          location_name: randomIncident.location_name || randomIncident.location || 'SG Highway, Ahmedabad',
          lat: randomIncident.lat || 23.0469,
          lng: randomIncident.lng || 72.5521,
          incident_id: randomIncident.id,
          type: randomIncident.type || 'Accident',
          severity: randomIncident.severity || 'CRITICAL',
          annotated_frame: yoloData.annotated_frame || null,
        }))
        router.push('/dashboard')
      } else {
        setYoloResult(yoloData)
        setUploadState('no_incident')
      }
    } catch {
      clearInterval(iv)
      setIsAnalyzing(false)
      setUploadState('no_incident')
      setYoloResult({ detected: false, confidence: 0 })
    }
  }

  // ── Helpers ────────────────────────────────────────
  const formatSize = (bytes: number) => {
    if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    return `${(bytes / 1024).toFixed(0)} KB`
  }

  const activeSev = SEVERITIES.find(s => s.key === severity)!

  return (
    <div style={{ width: '100vw', minHeight: '100vh', background: '#f0f4ff', position: 'relative', fontFamily: 'Inter, sans-serif', overflowY: 'auto', overflowX: 'hidden' }}>

      {/* ── CANVAS BACKGROUND ── */}
      <AnimatedCanvas />

      {/* ── CONTENT ── */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        {/* ── TOP NAV — identical to dashboard ── */}
        <nav style={{
          background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.6)', padding: '8px 20px',
          display: 'flex', alignItems: 'center', gap: 10,
          position: 'sticky', top: 0, zIndex: 30,
        }}>
          {/* Logo */}
          <div style={{ width: 32, height: 32, borderRadius: 9, background: '#1a6bff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(26,107,255,0.4)', flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
            </svg>
          </div>
          <div style={{ marginLeft: 2 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1a1f36', letterSpacing: '-.015em', lineHeight: 1.2 }}>TrafficCoPilot</div>
            <div style={{ fontSize: 9, color: '#8892b0' }}>Ahmedabad Traffic Police</div>
          </div>

          {/* AI badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(99,102,241,.08)', border: '1px solid rgba(99,102,241,.2)', borderRadius: 20, padding: '3px 10px', fontSize: 9, color: 'rgba(99,102,241,.8)', fontWeight: 600, letterSpacing: '.04em' }}>
            <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#6366f1', animation: 'pulse 1.1s ease-in-out infinite' }} />
            AI-Powered
          </div>

          {/* Right side */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#1a1f36' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e' }} />
              <span style={{ fontWeight: 500 }}>Live</span>
              <span style={{ color: '#8892b0', marginLeft: 2 }}>
                {now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, ' ')} · {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'rgba(26,107,255,.7)', background: 'rgba(26,107,255,.06)', border: '1px solid rgba(26,107,255,.18)', borderRadius: 20, padding: '5px 14px', cursor: 'pointer', letterSpacing: '.02em' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
              Dashboard
            </button>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section style={{ padding: '40px 40px 28px', textAlign: 'center' }}>
          {/* Eyebrow */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(26,107,255,.07)', border: '1px solid rgba(26,107,255,.18)', borderRadius: 20, padding: '4px 14px', fontSize: 10, color: 'rgba(26,107,255,.8)', fontWeight: 600, letterSpacing: '.06em', marginBottom: 16 }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#1a6bff' }} />
            NEW INCIDENT REPORT
          </div>

          <h1 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 700, color: '#1a1f36', letterSpacing: '-.025em', lineHeight: 1.15, marginBottom: 12 }}>
            AI-Powered Traffic{' '}
            <span style={{ background: 'linear-gradient(135deg,#1a6bff,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Command Center
            </span>
          </h1>

          <p style={{ fontSize: 14, color: '#8892b0', maxWidth: 520, margin: '0 auto', lineHeight: 1.65 }}>
            Upload CCTV footage or traffic data to instantly detect incidents,
            optimize routes, and coordinate response across Ahmedabad.
          </p>
        </section>

        {/* ── DROPZONE ── */}
        <section style={{ maxWidth: 760, width: '100%', margin: '0 auto 24px', padding: '0 24px' }}>
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            style={{
              background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(20px)',
              border: `2px dashed ${isDragging ? 'rgba(26,107,255,0.7)' : 'rgba(26,107,255,0.28)'}`,
              borderRadius: 20, padding: '40px 32px', textAlign: 'center', cursor: 'pointer',
              position: 'relative', transition: 'all .2s',
              boxShadow: isDragging ? '0 8px 40px rgba(26,107,255,0.16)' : '0 4px 24px rgba(26,107,255,0.07)',
              transform: isDragging ? 'translateY(-2px) scale(1.005)' : 'none',
            }}
          >
            {/* Corner brackets */}
            {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h],i) => (
              <div key={i} style={{
                position: 'absolute', width: 14, height: 14,
                [v]: 10, [h]: 10,
                borderColor: 'rgba(26,107,255,0.45)', borderStyle: 'solid',
                borderWidth: v==='top' && h==='left' ? '2px 0 0 2px' : v==='top' ? '2px 2px 0 0' : h==='left' ? '0 0 2px 2px' : '0 2px 2px 0',
                borderRadius: v==='top' && h==='left' ? '3px 0 0 0' : v==='top' ? '0 3px 0 0' : h==='left' ? '0 0 0 3px' : '0 0 3px 0',
              }} />
            ))}

            <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" style={{ display: 'none' }} onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }} />

            {/* Icon */}
            <div style={{ width: 68, height: 68, borderRadius: 20, background: 'linear-gradient(135deg,rgba(26,107,255,.1),rgba(99,102,241,.07))', border: '1px solid rgba(26,107,255,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              {file ? (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.9L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/>
                </svg>
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1a6bff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                  <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                </svg>
              )}
            </div>

            {/* Text */}
            {file ? (
              <>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1f36', marginBottom: 4, letterSpacing: '-.01em' }}>{file.name}</div>
                <div style={{ fontSize: 12, color: '#8892b0', marginBottom: 6 }}>{formatSize(file.size)}</div>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 20 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: 5, padding: '2px 8px', color: '#16a34a', letterSpacing: '.06em' }}>IMAGE</span>
                  <span style={{ fontSize: 9, fontWeight: 700, background: '#dbeafe', border: '1px solid #bfdbfe', borderRadius: 5, padding: '2px 8px', color: '#1d4ed8', letterSpacing: '.06em' }}>READY</span>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#1a1f36', marginBottom: 6, letterSpacing: '-.01em' }}>Upload Incident Image</div>
                <div style={{ fontSize: 12, color: '#8892b0', lineHeight: 1.6, marginBottom: 16 }}>
                  Drag & drop an image or click to browse.<br />Supports JPG, PNG, WEBP formats.
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 10, color: '#8892b0', marginBottom: 18 }}>
                  <span>Max 10MB per image</span>
                </div>
                <div style={{ display: 'flex', gap: 7, justifyContent: 'center', marginBottom: 20 }}>
                  {[{l:'.JPG',c:'26,107,255'},{l:'.PNG',c:'99,102,241'},{l:'.WEBP',c:'16,185,129'}].map(f => (
                    <span key={f.l} style={{ fontSize: 9, fontWeight: 700, letterSpacing: '.08em', padding: '3px 10px', borderRadius: 6, background: `rgba(${f.c},.08)`, border: `1px solid rgba(${f.c},.2)`, color: `rgba(${f.c},.8)` }}>{f.l}</span>
                  ))}
                </div>
              </>
            )}

            {/* Analyze button */}
            <button
              disabled={!file}
              onClick={e => { e.stopPropagation(); if (file) startAnalysis() }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                height: 48, padding: '0 32px', borderRadius: 14, border: 'none',
                cursor: file ? 'pointer' : 'not-allowed', fontSize: 13, fontWeight: 600, letterSpacing: '.01em',
                position: 'relative', overflow: 'hidden', transition: 'all .2s',
                background: file ? 'linear-gradient(135deg,#1a6bff,#6366f1)' : 'rgba(26,107,255,.1)',
                color: file ? '#fff' : 'rgba(26,107,255,.4)',
                boxShadow: file ? '0 4px 20px rgba(26,107,255,.35)' : 'none',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              Analyse with YOLO
              {file && (
                <div style={{ position: 'absolute', top: 0, left: '-60%', width: '55%', height: '100%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent)', animation: 'shimmer 2s ease-in-out infinite' }} />
              )}
            </button>
          </div>

          {/* No Incident Detected UI */}
          {uploadState === 'no_incident' && (
            <div style={{
              textAlign: 'center', padding: '32px',
              background: '#fef2f2', borderRadius: '12px',
              border: '1px solid #fecaca', marginTop: '16px'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
              <div style={{ fontSize: '18px', fontWeight: 600, color: '#dc2626', marginBottom: '8px' }}>
                No Incident Detected
              </div>
              <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
                YOLO model did not detect an accident in this image.<br />
                Please upload a clearer image of a road accident scene.
              </div>
              {yoloResult?.annotated_frame && (
                <img src={yoloResult.annotated_frame}
                  alt="Annotated frame" style={{ maxWidth: '100%', borderRadius: 8, marginBottom: 12 }} />
              )}
              <button
                onClick={() => { setUploadState('idle'); setYoloResult(null); setFile(null) }}
                style={{
                  background: '#2563eb', color: 'white', border: 'none',
                  padding: '8px 20px', borderRadius: '8px',
                  fontSize: '14px', cursor: 'pointer', fontWeight: 500
                }}
              >
                Try Again
              </button>
            </div>
          )}
        </section>

        {/* ── DIVIDER ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 760, margin: '0 auto 22px', padding: '0 24px', width: '100%' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(26,107,255,.1)' }} />
          <span style={{ fontSize: 10, color: '#8892b0', letterSpacing: '.05em', whiteSpace: 'nowrap' }}>or enter incident manually</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(26,107,255,.1)' }} />
        </div>

        {/* ── MANUAL INPUT GRID ── */}
        <section style={{ maxWidth: 760, width: '100%', margin: '0 auto 32px', padding: '0 24px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          {/* City */}
          <div style={{ background: 'rgba(255,255,255,.82)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,.7)', borderRadius: 14, padding: '14px 16px', boxShadow: '0 2px 12px rgba(26,107,255,.05)' }}>
            <div style={{ fontSize: 9, fontWeight: 600, color: '#8892b0', letterSpacing: '.08em', marginBottom: 8, textTransform: 'uppercase' }}>City</div>
            <div style={{ position: 'relative' }}>
              <select value={city} onChange={e => setCity(e.target.value)} style={{ width: '100%', height: 36, borderRadius: 9, border: '1px solid rgba(26,107,255,.15)', background: 'rgba(255,255,255,.7)', padding: '0 28px 0 10px', fontSize: 11, color: '#1a1f36', outline: 'none', appearance: 'none', cursor: 'pointer' }}>
                <option>Ahmedabad</option><option>Surat</option><option>Gandhinagar</option><option>Vadodara</option>
              </select>
              <svg style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#8892b0" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
          </div>

          {/* Location */}
          <div style={{ background: 'rgba(255,255,255,.82)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,.7)', borderRadius: 14, padding: '14px 16px', boxShadow: '0 2px 12px rgba(26,107,255,.05)' }}>
            <div style={{ fontSize: 9, fontWeight: 600, color: '#8892b0', letterSpacing: '.08em', marginBottom: 8, textTransform: 'uppercase' }}>Location</div>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(26,107,255,.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. SG Highway, Sarkhej Rd" style={{ width: '100%', height: 36, borderRadius: 9, border: '1px solid rgba(26,107,255,.15)', background: 'rgba(255,255,255,.7)', padding: '0 10px 0 26px', fontSize: 11, color: '#1a1f36', outline: 'none' }} />
            </div>
          </div>

          {/* Severity + Proceed */}
          <div style={{ background: 'rgba(255,255,255,.82)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,.7)', borderRadius: 14, padding: '14px 16px', boxShadow: '0 2px 12px rgba(26,107,255,.05)' }}>
            <div style={{ fontSize: 9, fontWeight: 600, color: '#8892b0', letterSpacing: '.08em', marginBottom: 8, textTransform: 'uppercase' }}>Severity</div>
            <div style={{ display: 'flex', gap: 5, marginBottom: 10 }}>
              {SEVERITIES.map(s => (
                <div
                  key={s.key}
                  onClick={() => setSeverity(s.key)}
                  style={{
                    flex: 1, borderRadius: 8,
                    border: `${severity === s.key ? '2px' : '1.5px'} solid ${severity === s.key ? s.color : 'rgba(0,0,0,.08)'}`,
                    background: severity === s.key ? `${s.color}10` : 'rgba(255,255,255,.6)',
                    padding: '6px 4px', textAlign: 'center', cursor: 'pointer', transition: 'all .15s',
                  }}
                >
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: s.color, margin: '0 auto 3px' }} />
                  <div style={{ fontSize: 8, fontWeight: 700, color: s.color, letterSpacing: '.02em' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              style={{ width: '100%', height: 36, borderRadius: 10, border: '1.5px solid rgba(26,107,255,.22)', background: 'linear-gradient(135deg,rgba(26,107,255,.06),rgba(99,102,241,.04))', fontSize: 11, fontWeight: 600, color: 'rgba(26,107,255,.8)', cursor: 'pointer', letterSpacing: '.02em', transition: 'all .2s' }}
            >
              Proceed to Dashboard →
            </button>
          </div>
        </section>

      </div>

      {/* ── LOADING OVERLAY ── */}
      {isAnalyzing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(240,244,255,.94)', backdropFilter: 'blur(16px)', zIndex: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid rgba(26,107,255,.15)', borderTopColor: '#1a6bff', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1f36', letterSpacing: '-.01em' }}>
            {STEPS[currentStep]}
          </div>
          <div style={{ width: 340, height: 3, background: 'rgba(26,107,255,.12)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'linear-gradient(90deg,#1a6bff,#6366f1)', borderRadius: 3, transition: 'width .8s ease', width: `${(currentStep + 1) / STEPS.length * 100}%` }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 340 }}>
            {STEPS.map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 11 }}>
                <div style={{ width: 16, height: 16, borderRadius: '50%', border: `1.5px solid ${i < currentStep ? '#22c55e' : i === currentStep ? '#1a6bff' : 'rgba(26,107,255,.2)'}`, background: i < currentStep ? '#dcfce7' : i === currentStep ? 'rgba(26,107,255,.1)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {i < currentStep && (
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  )}
                  {i === currentStep && <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#1a6bff' }} />}
                </div>
                <span style={{ color: i < currentStep ? 'rgba(34,197,94,.8)' : i === currentStep ? 'rgba(26,31,54,.9)' : '#8892b0', fontWeight: i === currentStep ? 500 : 400 }}>{step}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 10, color: '#8892b0', marginTop: 4 }}>Powered by Google Gemini · AETRIX 2026</div>
        </div>
      )}

      {/* ── GLOBAL KEYFRAMES ── */}
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.2} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes shimmer { 0%{left:-60%} 100%{left:140%} }
      `}</style>
    </div>
  )
}
