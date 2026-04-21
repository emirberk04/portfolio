// Hero: glitch-decrypt name + typewriter roles + scroll hint
const { useState, useEffect, useRef, useMemo, useCallback } = React;

const GLITCH_CHARS = '!<>-_\\/[]{}—=+*^?#________';

function DecryptText({ target, trigger = true, duration = 1800, className, style }) {
  const [text, setText] = useState(() => target.split('').map(() => GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]).join(''));
  const rafRef = useRef();
  useEffect(() => {
    if (!trigger) return;
    const start = performance.now();
    const frame = () => {
      const t = (performance.now() - start) / duration;
      if (t >= 1) { setText(target); return; }
      let out = '';
      for (let i = 0; i < target.length; i++) {
        const revealAt = (i / target.length) * 0.7 + 0.1;
        if (t > revealAt) out += target[i];
        else if (target[i] === ' ') out += ' ';
        else out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      }
      setText(out);
      rafRef.current = requestAnimationFrame(frame);
    };
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, trigger, duration]);
  return <span className={className} style={style}>{text}</span>;
}

function Typewriter({ phrases, speed, pause = 1400 }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const p = phrases[i];
    const s = +speed || 90;
    if (!deleting && text === p) {
      const t = setTimeout(() => setDeleting(true), pause);
      return () => clearTimeout(t);
    }
    if (deleting && text === '') {
      setDeleting(false);
      setI((i + 1) % phrases.length);
      return;
    }
    const t = setTimeout(() => {
      setText(deleting ? p.slice(0, text.length - 1) : p.slice(0, text.length + 1));
    }, deleting ? s / 2 : s);
    return () => clearTimeout(t);
  }, [text, deleting, i, phrases, speed, pause]);
  return <span>{text}<span style={{ color: 'var(--accent)' }}>_</span></span>;
}

function Hero() {
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 400); return () => clearTimeout(t); }, []);
  const [speed, setSpeed] = useState(+getComputedStyle(document.documentElement).getPropertyValue('--type-speed') || 90);
  useEffect(() => {
    const obs = new MutationObserver(() => {
      setSpeed(+getComputedStyle(document.documentElement).getPropertyValue('--type-speed') || 90);
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    return () => obs.disconnect();
  }, []);

  const lines = [
    { k: '> auth', v: 'token accepted · welcome_back' },
    { k: '> user', v: 'emirberk@ted.edu.tr' },
    { k: '> role', v: 'sw-eng · yr-2 · lvl-07' }
  ];

  return (
    <section id="hero" className="section flush" data-screen-label="00 Hero" style={{ padding: '0 96px' }}>
      <div style={heroStyles.wrap}>
        {/* technical header strip */}
        <div style={heroStyles.strip}>
          <span style={{ color: 'var(--accent)' }}>●</span>
          <span>BOOT SEQ · 0x00A · {new Date().toISOString().slice(0,19).replace('T',' ')} UTC</span>
          <span style={{ marginLeft: 'auto', color: 'var(--ink-dim)' }}>ver 2.0.26 / build #427</span>
        </div>

        {/* meta + avatar row */}
        <div style={heroStyles.topRow}>
          {/* left meta column */}
          <div style={heroStyles.metaCol}>
            {lines.map((l, idx) => (
              <div key={l.k} style={heroStyles.metaRow}>
                <span className="mono" style={{ color: 'var(--ink-faint)', width: 60 }}>{l.k}</span>
                <span className="mono" style={{ color: 'var(--ink-dim)' }}>
                  {ready && <DecryptText target={l.v} duration={900 + idx * 200} />}
                </span>
              </div>
            ))}
          </div>

          {/* avatar slot */}
          <div style={heroStyles.avatarSlot} className="hoverable" data-hover>
            <div style={heroStyles.avatarFrame}>
              <div style={heroStyles.avatarCorner(0,0)}/>
              <div style={heroStyles.avatarCorner(1,0)}/>
              <div style={heroStyles.avatarCorner(0,1)}/>
              <div style={heroStyles.avatarCorner(1,1)}/>
              <div style={heroStyles.avatarInner}>
                {/* Drop your portrait here: replace src with your image path */}
                <img
                  src="assets/portrait.jpg"
                  alt="Emir Berk Alan"
                  onError={(e)=>{ e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
                  style={heroStyles.avatarImg}
                />
                <div style={heroStyles.avatarPlaceholder}>
                  <div style={{ fontSize: 42, color: 'var(--accent)', textShadow: '0 0 20px var(--accent)' }}>EB</div>
                  <div className="mono" style={{ fontSize: 9, color: 'var(--ink-faint)', letterSpacing: '0.2em', marginTop: 6 }}>assets/portrait.jpg</div>
                </div>
              </div>
              {/* scanline */}
              <div style={heroStyles.avatarScan}/>
              {/* status badge */}
              <div style={heroStyles.avatarBadge}>
                <span style={{ width: 6, height: 6, background: 'var(--accent)', borderRadius: '50%', boxShadow: '0 0 8px var(--accent)' }}/>
                <span>ONLINE</span>
              </div>
            </div>
          </div>
        </div>

        {/* name */}
        <h1 style={heroStyles.name}>
          {ready && (
            <>
              <span style={heroStyles.nameFirst}><DecryptText target="EMIR BERK" duration={1400} /></span>
              <span style={heroStyles.nameLast}>
                <span style={heroStyles.nameLastAccent}>/</span>
                <DecryptText target="ALAN" duration={1800} style={{ color: 'var(--accent)' }} />
              </span>
            </>
          )}
        </h1>

        {/* subhead */}
        <div style={heroStyles.subheadRow}>
          <div style={heroStyles.subhead}>
            <span className="mono" style={{ color: 'var(--ink-faint)', fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase' }}>→ renders as</span>
            <div className="mono" style={{ fontSize: 'clamp(18px, 1.7vw, 24px)', marginTop: 8, color: 'var(--ink)' }}>
              {ready && <Typewriter phrases={['Software Engineer', 'Mobile Developer', 'Problem Solver', 'Systems Builder']} speed={speed} />}
            </div>
          </div>

          <div style={heroStyles.rightMeta}>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: 6 }}>current · focus</div>
            <div className="mono" style={{ fontSize: 13, color: 'var(--ink)', lineHeight: 1.6 }}>
              <div>→ React Native / Expo</div>
              <div>→ Full-stack TypeScript</div>
              <div>→ Peer-to-peer systems</div>
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div style={heroStyles.ctas}>
          <a href="#terminal" className="btn magnetic">
            <span>Enter Terminal</span><span className="arrow">→</span>
          </a>
          <a href="#projects" className="btn magnetic" style={{ '--btn-c': 'var(--accent-2)' }}>
            <span>See Builds</span><span className="arrow">↗</span>
          </a>
          <div style={{ marginLeft: 'auto' }} className="mono">
            <span style={{ color: 'var(--ink-faint)', fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase' }}>est · 2024</span>
          </div>
        </div>

        {/* scroll hint */}
        <div style={heroStyles.scrollHint}>
          <div className="mono" style={{ fontSize: 10, letterSpacing: '0.3em', color: 'var(--ink-dim)', textTransform: 'uppercase' }}>
            scroll · decrypt
          </div>
          <div style={heroStyles.scrollLine}>
            <div style={heroStyles.scrollDot}></div>
          </div>
        </div>
      </div>
    </section>
  );
}

const heroStyles = {
  wrap: {
    position: 'relative', width: '100%', maxWidth: 1400, margin: '0 auto',
    minHeight: '100vh',
    display: 'grid',
    gridTemplateRows: 'auto auto 1fr auto auto auto',
    paddingTop: 96, paddingBottom: 64
  },
  strip: {
    display: 'flex', gap: 14, alignItems: 'center',
    padding: '10px 14px', border: '1px solid var(--line)',
    fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-dim)',
    letterSpacing: '0.16em', textTransform: 'uppercase',
    background: 'rgba(13,13,20,0.4)', backdropFilter: 'blur(6px)',
    marginBottom: 40
  },
  metaCol: { display: 'flex', flexDirection: 'column', gap: 6 },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 40, marginBottom: 28, flexWrap: 'wrap' },
  avatarSlot: { position: 'relative' },
  avatarFrame: {
    position: 'relative', width: 140, height: 140,
    border: '1px solid var(--line-strong)',
    background: 'rgba(0,0,0,0.4)',
    overflow: 'hidden'
  },
  avatarCorner: (r, b) => ({
    position: 'absolute',
    [r ? 'right' : 'left']: -1,
    [b ? 'bottom' : 'top']: -1,
    width: 10, height: 10,
    borderTop: b ? 'none' : '2px solid var(--accent)',
    borderBottom: b ? '2px solid var(--accent)' : 'none',
    borderLeft: r ? 'none' : '2px solid var(--accent)',
    borderRight: r ? '2px solid var(--accent)' : 'none'
  }),
  avatarInner: { position: 'absolute', inset: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.2) contrast(1.05) saturate(1.1)' },
  avatarPlaceholder: { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0 6px, transparent 6px 12px)' },
  avatarScan: { position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, var(--accent), transparent)', opacity: 0.7, animation: 'avScan 3.5s linear infinite', pointerEvents: 'none' },
  avatarBadge: {
    position: 'absolute', bottom: -8, left: 8,
    display: 'flex', alignItems: 'center', gap: 5,
    padding: '3px 8px', background: 'var(--bg)', border: '1px solid var(--line-strong)',
    fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--ink-dim)', letterSpacing: '0.24em', textTransform: 'uppercase'
  },
  metaRow: { display: 'flex', gap: 16, fontSize: 12, letterSpacing: '0.04em' },
  name: {
    fontFamily: 'var(--sans)', fontWeight: 300,
    fontSize: 'clamp(64px, 12vw, 200px)',
    lineHeight: 0.92, letterSpacing: '-0.055em',
    margin: '8px 0 32px',
    display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.12em'
  },
  nameFirst: { color: 'var(--ink)' },
  nameLast: { color: 'var(--ink)', display: 'inline-flex', alignItems: 'baseline', gap: '0.04em' },
  nameLastAccent: { color: 'var(--accent)', fontWeight: 200, opacity: 0.6 },
  subheadRow: {
    display: 'flex', gap: 64, alignItems: 'flex-end',
    marginBottom: 40, flexWrap: 'wrap'
  },
  subhead: { flex: 1, minWidth: 280 },
  rightMeta: { padding: '14px 20px', borderLeft: '1px solid var(--accent)' },
  ctas: {
    display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap',
    paddingTop: 20, borderTop: '1px solid var(--line)'
  },
  scrollHint: {
    position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10
  },
  scrollLine: {
    width: 1, height: 48, background: 'var(--line-strong)', position: 'relative', overflow: 'hidden'
  },
  scrollDot: {
    position: 'absolute', left: -1, top: 0, width: 3, height: 16,
    background: 'var(--accent)',
    animation: 'scrollDot 1.8s ease-in-out infinite'
  }
};

// Scroll dot keyframes — inject once
if (!document.getElementById('hero-kf')) {
  const s = document.createElement('style');
  s.id = 'hero-kf';
  s.textContent = `
    @keyframes scrollDot { 0% { top: -16px; opacity: 0; } 30% { opacity: 1; } 100% { top: 48px; opacity: 0; } }
    @keyframes avScan { 0% { top: -2px; } 100% { top: 100%; } }
    @media (max-width: 780px) {
      .section { padding: 96px 20px 60px !important; }
      #hero { padding: 0 20px !important; }
      .navbar { font-size: 10px !important; gap: 14px !important; padding: 10px 14px !important; }
      .rail { display: none; }
      .corner { padding: 8px 12px !important; font-size: 9px !important; }
      .corner.tl, .corner.tr, .corner.bl, .corner.br { left: 0 !important; right: 0 !important; }
    }
  `;
  document.head.appendChild(s);
}

Object.assign(window, { Hero, DecryptText, Typewriter });
