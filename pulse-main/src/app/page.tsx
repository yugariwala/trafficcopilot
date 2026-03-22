'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

/* ═══════════ STATIC DATA ═══════════ */
const steps = [
  "Connecting to Ahmedabad road network...",
  "Activating traffic sensor feeds...",
  "Calibrating AI signal engine...",
  "Loading incident response protocols...",
  "All systems ready — entering command center"
];
const statuses = [
  "INITIALISING SYSTEMS", "LOADING SENSORS", "ARMING AI LAYER", "RUNNING DIAGNOSTICS", "SYSTEMS READY"
];

const BLOB_COLORS: [number,number,number][] = [
  [99,102,241],[139,92,246],[96,165,250],[52,211,153],[167,139,250],[251,191,36],[244,114,182]
];
const STREAM_COLORS: [number,number,number][] = [
  [99,102,241],[139,92,246],[96,165,250],[52,211,153],[167,139,250],[26,107,255]
];
const NODE_DATA = [
  { x:0.52, y:0.44, r:9,  color:[239,68,68]  as const, label:'INCIDENT', rings:true,  delay:50  },
  { x:0.37, y:0.56, r:6,  color:[99,102,241]  as const, label:'SIG-A',    rings:false, delay:65  },
  { x:0.62, y:0.57, r:6,  color:[99,102,241]  as const, label:'SIG-B',    rings:false, delay:78  },
  { x:0.44, y:0.33, r:5,  color:[26,107,255]   as const, label:'CCTV',     rings:false, delay:90  },
  { x:0.64, y:0.36, r:5,  color:[26,107,255]   as const, label:'CCTV',     rings:false, delay:100 },
  { x:0.34, y:0.68, r:6,  color:[16,185,129]  as const, label:'SAFE',     rings:false, delay:112 },
];
const ROADS = [
  [[0.1,0.5],[0.9,0.5]], [[0.5,0.1],[0.5,0.9]],
  [[0.15,0.2],[0.85,0.75]], [[0.2,0.8],[0.8,0.25]],
  [[0.0,0.35],[1.0,0.62]], [[0.3,0.0],[0.7,1.0]]
];

/* ═══════════ HELPERS ═══════════ */
const rand = (a:number, b:number) => a + Math.random() * (b - a);
const clamp = (v:number, lo:number, hi:number) => Math.max(lo, Math.min(hi, v));
const easeOut3 = (t:number) => 1 - Math.pow(1 - t, 3);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/* ═══════════ INIT FACTORIES ═══════════ */
function initBlobs() {
  return BLOB_COLORS.map(c => ({
    x: rand(0.1, 0.9), y: rand(0.1, 0.9),
    radius: rand(0.18, 0.32), phase: rand(0, Math.PI * 2),
    speed: rand(0.003, 0.007),
    drift: { x: rand(-0.0008, 0.0008), y: rand(-0.0008, 0.0008) },
    color: c,
  }));
}
function initBuildings() {
  return Array.from({ length: 50 }, () => ({
    x: rand(0, 1), w: rand(10, 38), h: rand(0.03, 0.18),
  }));
}
function initStreams() {
  return Array.from({ length: 8 }, () => ({
    x: rand(0, 1), y: rand(0, 1.2), len: rand(50, 120),
    speed: rand(0.002, 0.005), alpha: rand(0.12, 0.25),
    color: pick(STREAM_COLORS),
  }));
}
function initDots() {
  return Array.from({ length: 80 }, () => ({
    x: rand(0, 1), y: rand(0, 1),
    vx: rand(-0.0003, 0.0003), vy: rand(-0.0005, 0.0005),
    r: rand(0.8, 2.2), alpha: rand(0.15, 0.45),
    color: pick(BLOB_COLORS), phase: rand(0, Math.PI * 2),
  }));
}

/* ═══════════ COMPONENT ═══════════ */
export default function IntroPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tickRef = useRef(0);
  const rafRef = useRef<number>(0);
  const launchedRef = useRef(false);

  const [stepIndex, setStepIndex] = useState(0);
  const [countdown, setCountdown] = useState(5);
  const [contentVisible, setContentVisible] = useState(false);

  /* doLaunch */
  const doLaunch = useCallback(() => {
    if (launchedRef.current) return;
    launchedRef.current = true;
    cancelAnimationFrame(rafRef.current);
    const root = document.getElementById('intro-root');
    if (root) { root.style.transition = 'opacity 0.55s ease'; root.style.opacity = '0'; }
    setTimeout(() => router.push('/dashboard'), 600);
  }, [router]);

  /* content fade-in */
  useEffect(() => { const t = setTimeout(() => setContentVisible(true), 350); return () => clearTimeout(t); }, []);

  /* countdown + step cycling */
  useEffect(() => {
    const iv = setInterval(() => {
      setCountdown(p => Math.max(0, p - 1));
      setStepIndex(p => Math.min(p + 1, steps.length - 1));
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  /* auto redirect */
  useEffect(() => { const t = setTimeout(() => doLaunch(), 5500); return () => clearTimeout(t); }, [doLaunch]);

  /* ═══════════ CANVAS ═══════════ */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W; canvas.height = H;

    const handleResize = () => { W = window.innerWidth; H = window.innerHeight; canvas.width = W; canvas.height = H; };
    window.addEventListener('resize', handleResize);

    const blobs = initBlobs();
    const buildings = initBuildings();
    const streams = initStreams();
    const dots = initDots();

    function draw() {
      const tick = tickRef.current++;
      ctx.clearRect(0, 0, W, H);

      /* L1 — gradient bg */
      const bgG = ctx.createLinearGradient(0, 0, W, H);
      bgG.addColorStop(0, '#eef2ff'); bgG.addColorStop(0.5, '#f0f4ff'); bgG.addColorStop(1, '#f5f0ff');
      ctx.fillStyle = bgG; ctx.fillRect(0, 0, W, H);

      /* L2 — drifting blobs */
      for (const b of blobs) {
        b.phase += b.speed;
        b.x += b.drift.x; if (b.x < 0 || b.x > 1) b.drift.x *= -1;
        b.y += b.drift.y; if (b.y < 0 || b.y > 1) b.drift.y *= -1;
        const cx = b.x * W, cy = b.y * H;
        const r = b.radius * Math.min(W, H) * (1 + Math.sin(b.phase) * 0.07);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(${b.color[0]},${b.color[1]},${b.color[2]},0.10)`);
        g.addColorStop(0.5, `rgba(${b.color[0]},${b.color[1]},${b.color[2]},0.05)`);
        g.addColorStop(1, `rgba(${b.color[0]},${b.color[1]},${b.color[2]},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }

      /* L3 — grid */
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 14; i++) {
        const a = 0.030 + Math.sin(tick * 0.008 + i * 0.5) * 0.015;
        ctx.strokeStyle = `rgba(99,102,241,${a})`;
        ctx.beginPath(); ctx.moveTo(i / 13 * W, 0); ctx.lineTo(i / 13 * W, H); ctx.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const a = 0.025 + Math.sin(tick * 0.008 + i * 0.7) * 0.012;
        ctx.strokeStyle = `rgba(99,102,241,${a})`;
        ctx.beginPath(); ctx.moveTo(0, i / 8 * H); ctx.lineTo(W, i / 8 * H); ctx.stroke();
      }

      /* L4 — skyline */
      for (const bldg of buildings) {
        const bx = bldg.x * W, bH = bldg.h * H, by = H - bH;
        const a = 0.05 + Math.sin(tick * 0.015 + bldg.x * 8) * 0.02;
        ctx.fillStyle = `rgba(99,102,241,${a})`;
        ctx.fillRect(bx, by, bldg.w, bH);
        for (let wy = by + 4; wy < H - 4; wy += 8) {
          for (let wx = bx + 2; wx < bx + bldg.w - 2; wx += 5) {
            if (Math.sin(tick * 0.008 + wx * wy * 0.0001) > 0.70) {
              ctx.fillStyle = 'rgba(99,102,241,0.07)';
              ctx.fillRect(wx, wy, 2, 3);
            }
          }
        }
      }

      /* L5 — horizon glow */
      const hG = ctx.createLinearGradient(0, H * 0.62, 0, H);
      hG.addColorStop(0, 'rgba(99,102,241,0.03)'); hG.addColorStop(0.5, 'rgba(139,92,246,0.06)'); hG.addColorStop(1, 'rgba(99,102,241,0.02)');
      ctx.fillStyle = hG; ctx.fillRect(0, H * 0.58, W, H * 0.42);
      ctx.strokeStyle = 'rgba(99,102,241,0.10)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, H * 0.73); ctx.lineTo(W, H * 0.69); ctx.stroke();

      /* L6 — roads */
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(99,102,241,0.055)';
      for (const r of ROADS) {
        ctx.beginPath(); ctx.moveTo(r[0][0] * W, r[0][1] * H); ctx.lineTo(r[1][0] * W, r[1][1] * H); ctx.stroke();
      }

      /* L7 — rising streams */
      for (const s of streams) {
        s.y -= s.speed;
        if (s.y < -0.2) { s.y = 1.2; s.x = rand(0, 1); }
        const sx = s.x * W, sy = s.y * H;
        const g = ctx.createLinearGradient(sx, sy, sx, sy - s.len);
        g.addColorStop(0, `rgba(${s.color[0]},${s.color[1]},${s.color[2]},0)`);
        g.addColorStop(0.5, `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${s.alpha})`);
        g.addColorStop(1, `rgba(${s.color[0]},${s.color[1]},${s.color[2]},0)`);
        ctx.strokeStyle = g; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - s.len); ctx.stroke();
      }

      /* L8 — floating dots */
      for (const d of dots) {
        d.phase += 0.018; d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = 1; if (d.x > 1) d.x = 0;
        if (d.y < 0) d.y = 1; if (d.y > 1) d.y = 0;
        const da = d.alpha * (0.7 + Math.sin(d.phase) * 0.3);
        ctx.fillStyle = `rgba(${d.color[0]},${d.color[1]},${d.color[2]},${da})`;
        ctx.beginPath(); ctx.arc(d.x * W, d.y * H, d.r, 0, Math.PI * 2); ctx.fill();
      }

      /* L9 — incident glow */
      const igCx = W * 0.52, igCy = H * 0.44;
      const ig = ctx.createRadialGradient(igCx, igCy, 0, igCx, igCy, W * 0.25);
      ig.addColorStop(0, 'rgba(99,102,241,0.06)'); ig.addColorStop(0.4, 'rgba(139,92,246,0.03)'); ig.addColorStop(1, 'rgba(99,102,241,0)');
      ctx.fillStyle = ig; ctx.fillRect(0, 0, W, H);

      /* L10 — curved connectors (appear after frame 70) */
      if (tick > 70) {
        const cAlpha = Math.min((tick - 70) / 55, 1) * 0.22;
        ctx.strokeStyle = `rgba(99,102,241,${cAlpha})`;
        ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 7]);
        ctx.lineDashOffset = -tick * 0.35;
        const n0x = NODE_DATA[0].x * W, n0y = NODE_DATA[0].y * H;
        for (let i = 1; i < NODE_DATA.length; i++) {
          const nx = NODE_DATA[i].x * W, ny = NODE_DATA[i].y * H;
          const cpx = (n0x + nx) / 2 + (ny - n0y) * 0.12;
          const cpy = (n0y + ny) / 2 - (nx - n0x) * 0.12;
          const progress = clamp((tick - 70) / 55, 0, 1);
          ctx.beginPath(); ctx.moveTo(n0x, n0y);
          const segs = 30;
          for (let s = 1; s <= Math.floor(segs * progress); s++) {
            const t = s / segs;
            const px = (1-t)*(1-t)*n0x + 2*(1-t)*t*cpx + t*t*nx;
            const py = (1-t)*(1-t)*n0y + 2*(1-t)*t*cpy + t*t*ny;
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      /* L11 — incident nodes */
      for (const node of NODE_DATA) {
        const t = clamp((tick - node.delay) / 18, 0, 1);
        if (t <= 0) continue;
        const ease = easeOut3(t);
        const nx = node.x * W, ny = node.y * H;
        const [cr, cg, cb] = node.color;

        ctx.save();
        ctx.globalAlpha = ease;

        if (node.rings) {
          for (let i = 0; i < 3; i++) {
            const rr = node.r + [16, 26, 38][i] + Math.sin(tick * 0.04 + i) * 2;
            const ra = 0.12 - 0.03 * i + Math.sin(tick * 0.05 + i * 1.3) * 0.04;
            ctx.strokeStyle = `rgba(${cr},${cg},${cb},${ra})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(nx, ny, rr, 0, Math.PI * 2); ctx.stroke();
          }
        }

        const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, node.r * 3);
        ng.addColorStop(0, `rgba(${cr},${cg},${cb},0.18)`);
        ng.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = ng; ctx.fillRect(nx - node.r * 3, ny - node.r * 3, node.r * 6, node.r * 6);

        ctx.shadowColor = `rgba(${cr},${cg},${cb},0.4)`; ctx.shadowBlur = node.r * 3;
        ctx.fillStyle = `rgba(${cr},${cg},${cb},0.9)`;
        ctx.beginPath(); ctx.arc(nx, ny, node.r * ease, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = '600 7px Inter,sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = `rgb(${cr},${cg},${cb})`; ctx.globalAlpha = ease * 0.7;
        ctx.fillText(node.label, nx, ny - node.r - 6);

        ctx.restore();
      }

      /* L12 — scan line */
      const sy = ((tick % 280) / 280) * H;
      const sg = ctx.createLinearGradient(0, 0, W, 0);
      sg.addColorStop(0, 'rgba(99,102,241,0)'); sg.addColorStop(0.5, 'rgba(99,102,241,0.08)'); sg.addColorStop(1, 'rgba(99,102,241,0)');
      ctx.strokeStyle = sg; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  /* ═══════════ JSX ═══════════ */
  const progressPct = ((5 - countdown) / 5) * 100;

  return (
    <div id="intro-root" style={{
      width: '100vw', height: '100vh', background: '#f0f4ff',
      overflow: 'hidden', position: 'relative', fontFamily: "'Inter',sans-serif"
    }}>
      {/* Canvas */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

      {/* Vignette */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 8, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at center, transparent 45%, rgba(224,231,255,0.55) 100%)'
      }} />

      {/* 4 Corner Brackets */}
      {[
        { top: 14, left: 14, borderTop: '1.5px solid rgba(99,102,241,0.3)', borderLeft: '1.5px solid rgba(99,102,241,0.3)' },
        { top: 14, right: 14, borderTop: '1.5px solid rgba(99,102,241,0.3)', borderRight: '1.5px solid rgba(99,102,241,0.3)' },
        { bottom: 14, left: 14, borderBottom: '1.5px solid rgba(99,102,241,0.3)', borderLeft: '1.5px solid rgba(99,102,241,0.3)' },
        { bottom: 14, right: 14, borderBottom: '1.5px solid rgba(99,102,241,0.3)', borderRight: '1.5px solid rgba(99,102,241,0.3)' },
      ].map((s, i) => (
        <div key={i} style={{ position: 'absolute', width: 16, height: 16, zIndex: 20, ...s } as React.CSSProperties} />
      ))}

      {/* TOP HUD BAR */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', zIndex: 20, display: 'flex', justifyContent: 'space-between' }}>
        {/* Left */}
        <div>
          <div style={{
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 20, padding: '4px 10px', display: 'inline-block',
          }}>
            <span style={{ fontSize: 9, letterSpacing: '0.10em', color: 'rgba(99,102,241,0.8)', fontWeight: 600 }}>
              TRAFFICCOPILOT
            </span>
          </div>
          <div style={{ fontSize: 8, color: 'rgba(100,116,139,0.45)', letterSpacing: '0.07em', marginTop: 3 }}>
            AHMEDABAD INCIDENT COMMAND · AETRIX 2026 · PDEU
          </div>
        </div>
        {/* Right */}
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <div style={{
            background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 20, padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: 6,
          }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', animation: 'livepulse 1.2s ease-in-out infinite' }} />
            <span style={{ fontSize: 8, color: 'rgba(16,185,129,0.8)', fontWeight: 600, letterSpacing: '0.05em' }}>
              {statuses[stepIndex]}
            </span>
          </div>
          <div style={{ fontSize: 8, color: 'rgba(100,116,139,0.4)', letterSpacing: '0.07em', marginTop: 3, fontFamily: 'monospace' }}>
            23.0469°N  72.5521°E
          </div>
        </div>
      </div>

      {/* CENTER CONTENT */}
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 15,
      }}>
        <div style={{
          textAlign: 'center',
          opacity: contentVisible ? 1 : 0,
          transform: contentVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.9s ease, transform 0.9s ease',
        }}>
          {/* ICON STACK */}
          <div style={{ width: 90, height: 90, position: 'relative', margin: '0 auto 22px' }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              border: '1.5px solid rgba(99,102,241,0.20)', animation: 'ringRotCW 9s linear infinite',
            }} />
            <div style={{
              position: 'absolute', inset: 9, borderRadius: '50%',
              border: '1px dashed rgba(139,92,246,0.25)', animation: 'ringRotCCW 5s linear infinite',
            }} />
            <div style={{
              position: 'absolute', inset: 19, borderRadius: '50%',
              border: '1px solid rgba(99,102,241,0.12)', animation: 'ringRotCW 13s linear infinite reverse',
            }} />
            <div style={{
              position: 'absolute', inset: 27, borderRadius: 14,
              background: 'rgba(99,102,241,0.07)', border: '1.5px solid rgba(99,102,241,0.22)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'iconBreath 2.5s ease-in-out infinite',
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <defs>
                  <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="url(#logoGrad)" />
                <path d="M9 12l2 2 4-4" stroke="url(#logoGrad)" />
              </svg>
            </div>
          </div>

          {/* BRAND ROW */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ width: 32, height: 1, background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.35))' }} />
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.025em', color: '#1e293b' }}>
              Traffic
              <span style={{
                background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>CoPilot</span>
            </span>
            <div style={{ width: 32, height: 1, background: 'linear-gradient(90deg, rgba(99,102,241,0.35), transparent)' }} />
          </div>

          {/* TAGLINE */}
          <div style={{ fontSize: 9, color: 'rgba(100,116,139,0.5)', letterSpacing: '0.13em', marginBottom: 26 }}>
            AI INCIDENT COMMAND · PDEU GUJARAT · AETRIX 2026
          </div>

          {/* STATUS PILL */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 20, padding: '6px 16px', marginBottom: 18,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', animation: 'livepulse 1.1s ease-in-out infinite' }} />
            <span style={{ fontSize: 9, color: 'rgba(99,102,241,0.75)', letterSpacing: '0.09em', fontWeight: 500 }}>
              {statuses[stepIndex]}
            </span>
          </div>

          {/* PROGRESS BAR */}
          <div style={{
            width: 300, height: 3, background: 'rgba(99,102,241,0.10)',
            borderRadius: 3, overflow: 'hidden', margin: '0 auto 10px',
          }}>
            <div style={{
              height: '100%', borderRadius: 3,
              background: 'linear-gradient(90deg,#6366f1,#8b5cf6,#1a6bff)',
              width: `${progressPct}%`, transition: 'width 0.9s linear',
            }} />
          </div>

          {/* STEP MESSAGE */}
          <div style={{ fontSize: 10, color: 'rgba(100,116,139,0.5)', letterSpacing: '0.04em', height: 14 }}>
            {steps[stepIndex]}
          </div>

          {/* COUNTDOWN */}
          <div style={{ fontSize: 9, color: 'rgba(99,102,241,0.30)', letterSpacing: '0.12em', marginTop: 8 }}>
            {countdown > 0 ? `LAUNCHING IN ${countdown}s` : 'LAUNCHING NOW...'}
          </div>
        </div>
      </div>

      {/* SKIP / ENTER NOW */}
      <button
        onClick={doLaunch}
        style={{
          position: 'absolute', bottom: 20, right: 20, zIndex: 20,
          background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)',
          borderRadius: 8, padding: '6px 14px', fontSize: 9,
          color: 'rgba(99,102,241,0.4)', cursor: 'pointer', letterSpacing: '0.09em',
          fontFamily: "'Inter',sans-serif", fontWeight: 500,
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'rgba(99,102,241,0.10)';
          e.currentTarget.style.color = 'rgba(99,102,241,0.7)';
          e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'rgba(99,102,241,0.05)';
          e.currentTarget.style.color = 'rgba(99,102,241,0.4)';
          e.currentTarget.style.borderColor = 'rgba(99,102,241,0.15)';
        }}
      >
        ENTER NOW
      </button>
    </div>
  );
}
