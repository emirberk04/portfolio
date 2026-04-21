// Projects — holographic tilt cards with sheen
const { useState: useS_P, useRef: useR_P, useEffect: useE_P } = React;

const PROJECTS = [
  {
    id: 'memecho',
    title: 'Memecho',
    kind: 'Mobile · iOS/Android',
    year: '2025 → ongoing',
    blurb: 'Drop a memory where it happened. Map-anchored notes, photos and voice — find them again by walking past.',
    long: 'A memory layer over the real world. Built for the way humans remember: places, not dates. Gesture-first capture, offline-first sync, Mapbox clustering that doesn\'t feel like a dashboard. Currently in closed beta.',
    tech: ['React Native','Expo','Supabase','Mapbox GL','PostGIS'],
    status: 'BETA',
    accent: 'var(--accent)',
    glyph: '◉'
  },
  {
    id: 'portfolio',
    title: 'Portfolio v2',
    kind: 'Web · personal site',
    year: '2026',
    blurb: 'Cyberpunk-themed developer portfolio. WebGL shaders, interactive terminal, holographic cards.',
    long: 'Built without a build tool — React via Babel in the browser, raw WebGL fragment shaders for the background, a fully functional terminal emulator with command history and autocomplete, and a live JS playground. Every visual detail is tweakable at runtime.',
    tech: ['React','WebGL/GLSL','Babel','Formspree'],
    status: 'SHIPPED',
    accent: 'var(--accent-2)',
    glyph: '◈'
  },
  {
    id: 'cyclesync',
    title: 'CycleSync AI',
    kind: 'Mobile · health',
    year: '2025',
    blurb: 'Menstrual cycle predictor tuned by on-device ML. No data leaves the phone.',
    long: 'A cycle tracker where the model lives in your pocket. Core Data on iOS, on-device training loop, calm design language. Private by default.',
    tech: ['Swift','Core ML','React Native','HealthKit'],
    status: 'SHIPPED',
    accent: 'var(--accent-3)',
    glyph: '◎',
    github: 'https://github.com/emirberk04/health_app',
    demo: 'https://health-app-one-xi.vercel.app/login'
  },
  {
    id: 'jewelry',
    title: 'JewelryERP Pro',
    kind: 'Desktop · ERP',
    year: '2024',
    blurb: 'ERP rebuilt for small jewelers — inventory, repair tickets, POS, and accounting in one keyboard-first app.',
    long: 'Shipped to a handful of shops in Ankara. Replaced a spreadsheet-and-paper workflow with a fast .NET desktop client and PostgreSQL backend. Still my proudest "it actually helps people" build.',
    tech: ['.NET','C#','PostgreSQL','WPF'],
    status: 'SHIPPED',
    accent: 'var(--accent)',
    glyph: '◆'
  }
];

function HoloCard({ p, onOpen }) {
  const cardRef = useR_P(null);
  const [tilt, setTilt] = useS_P({ x: 0, y: 0, mx: 50, my: 50, hover: false });

  function onMove(e) {
    const r = cardRef.current.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width;
    const dy = (e.clientY - r.top) / r.height;
    setTilt({ x: (dy - 0.5) * -10, y: (dx - 0.5) * 12, mx: dx*100, my: dy*100, hover: true });
  }
  function onLeave() { setTilt(t => ({ ...t, x: 0, y: 0, hover: false })); }

  return (
    <div
      ref={cardRef}
      className="hoverable"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onOpen}
      style={{
        ...pjStyles.card,
        transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(${tilt.hover ? 10 : 0}px)`,
        borderColor: tilt.hover ? p.accent : 'var(--line-strong)',
        boxShadow: tilt.hover
          ? `0 30px 60px -20px rgba(0,0,0,0.7), 0 0 60px -20px ${p.accent}`
          : '0 10px 30px -20px rgba(0,0,0,0.7)'
      }}
    >
      {/* sheen */}
      <div style={{
        ...pjStyles.sheen,
        opacity: tilt.hover ? 1 : 0,
        background: `radial-gradient(circle at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.22), rgba(255,255,255,0.03) 30%, transparent 55%)`
      }}/>
      {/* holographic foil */}
      <div style={{
        ...pjStyles.foil,
        opacity: tilt.hover ? 0.7 : 0.25,
        backgroundPosition: `${tilt.mx}% ${tilt.my}%`
      }}/>

      {/* top row */}
      <div style={pjStyles.cardTop}>
        <div className="mono" style={{ fontSize: 10, letterSpacing: '0.24em', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
          <span style={{ color: p.accent }}>{p.status}</span> · {p.kind}
        </div>
        <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.18em' }}>{p.year}</div>
      </div>

      {/* glyph + title */}
      <div style={pjStyles.cardMain}>
        <div style={{ ...pjStyles.glyph, color: p.accent, textShadow: `0 0 24px ${p.accent}` }}>{p.glyph}</div>
        <div style={pjStyles.cardTitle}>{p.title}</div>
        <div style={pjStyles.cardBlurb}>{p.blurb}</div>
      </div>

      {/* tech stack pills */}
      <div style={pjStyles.techRow}>
        {p.tech.map(t => (
          <span key={t} className="pill" style={{ borderColor: 'var(--line-strong)' }}>{t}</span>
        ))}
      </div>

      {/* open arrow */}
      <div style={pjStyles.openRow}>
        <span className="mono" style={{ fontSize: 10, letterSpacing: '0.3em', color: p.accent, textTransform: 'uppercase' }}>
          Expand · read more
        </span>
        <span style={{ color: p.accent, fontSize: 18 }}>↗</span>
      </div>

      {/* card number */}
      <div style={{ ...pjStyles.cardNum, color: 'rgba(255,255,255,0.04)' }}>{p.id.toUpperCase()}</div>
    </div>
  );
}

function Modal({ p, onClose }) {
  useE_P(() => {
    function esc(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div style={pjStyles.modalWrap} onClick={onClose}>
      <div style={pjStyles.modal} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.3em', color: p.accent, textTransform: 'uppercase', marginBottom: 8 }}>
              {p.status} · {p.kind} · {p.year}
            </div>
            <h3 style={{ fontSize: 44, fontWeight: 400, letterSpacing: '-0.03em' }}>{p.title}</h3>
          </div>
          <button onClick={onClose} className="hoverable" style={pjStyles.closeBtn}>× CLOSE</button>
        </div>

        {/* faux screenshot */}
        <div style={{ ...pjStyles.screenshot, borderColor: p.accent }}>
          <div style={pjStyles.screenshotBar}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF5F57' }}/>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#FEBC2E' }}/>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#28C840' }}/>
            <span className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', marginLeft: 10 }}>{p.id}.app · preview placeholder</span>
          </div>
          <div style={{
            height: 280,
            background: `
              repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 8px, transparent 8px 16px),
              linear-gradient(180deg, rgba(13,13,20,0.5), rgba(7,7,11,0.9))
            `,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 80, color: p.accent, opacity: 0.7, textShadow: `0 0 40px ${p.accent}` }}>{p.glyph}</div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.2em', marginTop: 12 }}>[ drop screenshot here ]</div>
            </div>
          </div>
        </div>

        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--ink)', maxWidth: 640, marginTop: 24 }}>{p.long}</p>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 20 }}>
          {p.tech.map(t => <span key={t} className="pill accent" style={{ '--accent': p.accent, color: p.accent, borderColor: p.accent }}>{t}</span>)}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
          {p.github && <a className="btn magnetic" href={p.github} target="_blank" rel="noopener noreferrer" style={{ '--btn-c': p.accent }}>GitHub <span className="arrow">↗</span></a>}
          {p.demo   && <a className="btn magnetic" href={p.demo}   target="_blank" rel="noopener noreferrer" style={{ '--btn-c': p.accent }}><span>Live demo</span> <span className="arrow">→</span></a>}
        </div>
      </div>
    </div>
  );
}

function Projects() {
  const [openId, setOpenId] = useS_P(null);
  const open = PROJECTS.find(p => p.id === openId);
  return (
    <section id="projects" className="section" data-screen-label="03 Projects">
      <div className="label"><span className="num">03</span> <span>Builds · selected</span></div>
      <h2 style={{ maxWidth: 960 }}>
        Things that shipped (or are shipping). <br/>
        <span style={{ color: 'var(--ink-dim)' }}>Tilt a card. Click to open.</span>
      </h2>

      <div style={pjStyles.grid}>
        {PROJECTS.map(p => <HoloCard key={p.id} p={p} onOpen={() => setOpenId(p.id)}/>)}
      </div>

      {open && <Modal p={open} onClose={() => setOpenId(null)}/>}
    </section>
  );
}

const pjStyles = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 22 },
  card: {
    position: 'relative', padding: '28px 28px 24px',
    background: 'linear-gradient(160deg, rgba(16,16,24,0.85), rgba(7,7,11,0.9))',
    border: '1px solid var(--line-strong)',
    minHeight: 360,
    display: 'flex', flexDirection: 'column',
    cursor: 'none',
    transition: 'transform 0.12s ease-out, box-shadow 0.25s, border-color 0.25s',
    overflow: 'hidden',
    transformStyle: 'preserve-3d'
  },
  sheen: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    transition: 'opacity 0.2s',
    mixBlendMode: 'screen'
  },
  foil: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    background: 'conic-gradient(from 0deg, rgba(255,0,110,0.12), rgba(0,240,255,0.12), rgba(176,38,255,0.12), rgba(255,0,110,0.12))',
    backgroundSize: '200% 200%',
    mixBlendMode: 'color-dodge',
    transition: 'opacity 0.3s, background-position 0.1s'
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', position: 'relative', zIndex: 2 },
  cardMain: { marginTop: 28, marginBottom: 'auto', position: 'relative', zIndex: 2 },
  glyph: { fontSize: 48, lineHeight: 1, marginBottom: 18 },
  cardTitle: { fontFamily: 'var(--sans)', fontSize: 32, fontWeight: 400, letterSpacing: '-0.025em', marginBottom: 10 },
  cardBlurb: { fontSize: 14, color: 'var(--ink-dim)', lineHeight: 1.55, maxWidth: 420 },
  techRow: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 20, marginBottom: 14, position: 'relative', zIndex: 2 },
  openRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--line)', position: 'relative', zIndex: 2 },
  cardNum: {
    position: 'absolute', top: 0, right: 12, fontFamily: 'var(--sans)', fontSize: 140,
    fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 0.9, pointerEvents: 'none'
  },

  modalWrap: {
    position: 'fixed', inset: 0, background: 'rgba(7,7,11,0.82)', backdropFilter: 'blur(10px)',
    zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 40, animation: 'fadeIn 0.25s'
  },
  modal: {
    maxWidth: 820, width: '100%', maxHeight: '86vh', overflowY: 'auto',
    background: 'rgba(13,13,20,0.95)', border: '1px solid var(--line-strong)',
    padding: 40
  },
  closeBtn: {
    background: 'transparent', border: '1px solid var(--line-strong)',
    color: 'var(--ink-dim)', padding: '8px 14px', fontFamily: 'var(--mono)',
    fontSize: 10, letterSpacing: '0.22em'
  },
  screenshot: { border: '1px solid var(--line-strong)', borderRadius: 2 },
  screenshotBar: { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderBottom: '1px solid var(--line)' }
};

if (!document.getElementById('pj-kf')) {
  const s = document.createElement('style');
  s.id = 'pj-kf';
  s.textContent = `
    @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
    @media (max-width: 780px) {
      #projects > div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
    }
  `;
  document.head.appendChild(s);
}

Object.assign(window, { Projects });
