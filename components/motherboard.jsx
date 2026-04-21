// Skills — stylized 2D/CSS motherboard (isometric-ish), fully interactive
// Chose CSS/SVG over three.js for this section to keep LCP/perf healthy;
// the shader background is already doing GPU work. Motherboard reads as 3D
// via isometric transform + depth layering + lift-on-hover.
const { useState: useS_M, useEffect: useE_M, useRef: useR_M } = React;

const PARTS = [
  {
    id: 'cpu',
    label: 'CPU · XEON-EY',
    section: 'Languages',
    grid: { col: '3 / 7', row: '3 / 7' },
    accent: 'var(--accent)',
    items: [
      { k: 'TypeScript', v: '★★★★★ · daily driver' },
      { k: 'Java',       v: '★★★★☆ · OOP foundation' },
      { k: 'Python',     v: '★★★★☆ · scripting / AI' },
      { k: 'C',          v: '★★★☆☆ · when it has to be fast' }
    ]
  },
  {
    id: 'ram',
    label: 'RAM · 4×DDR5',
    section: 'Frameworks',
    grid: { col: '8 / 13', row: '2 / 4' },
    accent: 'var(--accent-2)',
    items: [
      { k: 'React Native', v: 'Expo SDK 51 · EAS · RN skia' },
      { k: 'Next.js',      v: 'App Router · server actions' },
      { k: 'Expo',          v: 'OTA updates · custom dev clients' },
      { k: '.NET',          v: 'C# backends · ASP.NET core' }
    ]
  },
  {
    id: 'gpu',
    label: 'GPU · RTX-E900',
    section: 'Tools',
    grid: { col: '8 / 13', row: '5 / 8' },
    accent: 'var(--accent-3)',
    items: [
      { k: 'Supabase',    v: 'auth, storage, realtime' },
      { k: 'PostgreSQL',  v: 'triggers · RLS · PostGIS' },
      { k: 'Mapbox',      v: 'GL JS · RN maps · tilesets' },
      { k: 'Claude Code', v: 'agentic dev workflows' }
    ]
  },
  {
    id: 'ssd',
    label: 'SSD · NVMe 2TB',
    section: 'Storage & Infra',
    grid: { col: '3 / 7', row: '9 / 11' },
    accent: 'var(--accent-2)',
    items: [
      { k: 'PostgreSQL', v: 'primary store' },
      { k: 'Redis',      v: 'caching + pub/sub' },
      { k: 'S3/R2',      v: 'object storage' },
      { k: 'Self-host',  v: 'coolify · docker · nginx' }
    ]
  },
  {
    id: 'nic',
    label: 'NIC · 10GbE',
    section: 'Networking',
    grid: { col: '8 / 11', row: '9 / 11' },
    accent: 'var(--accent)',
    items: [
      { k: 'libp2p',       v: 'p2p dht · NAT traversal' },
      { k: 'WebRTC',       v: 'STUN/TURN · data channels' },
      { k: 'Tailscale',    v: 'mesh vpn · magicDNS' },
      { k: 'Cloudflare',   v: 'tunnels · workers' }
    ]
  }
];

function Fan({ size = 56, speed = 6, accent }) {
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        border: '1px solid var(--line-strong)',
        background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.5), rgba(255,255,255,0.02))'
      }}/>
      <svg viewBox="0 0 100 100" style={{
        position: 'absolute', inset: 4, animation: `spin ${speed}s linear infinite`
      }}>
        {[0,60,120,180,240,300].map(a => (
          <path key={a} d="M50,50 Q55,25 62,22 Q56,40 50,50 Z" fill={accent} opacity="0.75"
            transform={`rotate(${a} 50 50)`}/>
        ))}
        <circle cx="50" cy="50" r="8" fill="#0A0A0F" stroke={accent} strokeWidth="1"/>
      </svg>
    </div>
  );
}

function Motherboard() {
  const [active, setActive] = useS_M('cpu');
  const [hoverId, setHoverId] = useS_M(null);
  const act = PARTS.find(p => p.id === active);

  const boardRef = useR_M(null);
  const [tilt, setTilt] = useS_M({ x: 0, y: 0 });

  function onMove(e) {
    const el = boardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width/2, cy = r.top + r.height/2;
    const dx = (e.clientX - cx) / r.width;
    const dy = (e.clientY - cy) / r.height;
    setTilt({ x: dy * -10, y: dx * 14 });
  }
  function onLeave() { setTilt({ x: 0, y: 0 }); }

  return (
    <section id="skills" className="section" data-screen-label="02 Skills">
      <div className="label"><span className="num">02</span> <span>Stack · system architecture</span></div>
      <h2 style={{ maxWidth: 960 }}>
        The board, <span style={{ color: 'var(--accent)' }}>populated.</span> <br/>
        <span style={{ color: 'var(--ink-dim)' }}>Hover a part to lift it · click to inspect.</span>
      </h2>

      <div style={mbStyles.layout}>
        {/* board */}
        <div
          ref={boardRef}
          style={{ ...mbStyles.boardOuter }}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
        >
          <div style={{
            ...mbStyles.board,
            transform: `perspective(1800px) rotateX(${12 + tilt.x}deg) rotateY(${tilt.y}deg)`
          }}>
            {/* pcb grid backdrop */}
            <div style={mbStyles.pcb}/>
            {/* traces */}
            <svg style={mbStyles.traces} viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* horizontal/vertical traces */}
              <path d="M20,22 L45,22 L50,26 L78,26" stroke="var(--accent-2)" strokeWidth="0.15" fill="none" opacity="0.4"/>
              <path d="M78,60 L60,60 L56,64 L30,64" stroke="var(--accent-2)" strokeWidth="0.15" fill="none" opacity="0.4"/>
              <path d="M22,86 L48,86 L52,82 L78,82" stroke="var(--accent)" strokeWidth="0.15" fill="none" opacity="0.35"/>
              <path d="M50,12 L50,28" stroke="var(--accent-3)" strokeWidth="0.15" fill="none" opacity="0.4"/>
              <path d="M50,68 L50,82" stroke="var(--accent-3)" strokeWidth="0.15" fill="none" opacity="0.4"/>
              {/* solder points */}
              {[[20,22],[45,22],[50,26],[78,26],[78,60],[60,60],[56,64],[30,64],[22,86],[48,86],[52,82],[78,82]].map(([x,y],i)=>(
                <circle key={i} cx={x} cy={y} r="0.35" fill="var(--accent)" opacity="0.7"/>
              ))}
            </svg>

            {/* parts */}
            {PARTS.map(part => {
              const isActive = active === part.id;
              const isHover = hoverId === part.id;
              return (
                <div
                  key={part.id}
                  className="hoverable"
                  onMouseEnter={() => setHoverId(part.id)}
                  onMouseLeave={() => setHoverId(null)}
                  onClick={() => setActive(part.id)}
                  style={{
                    ...mbStyles.part,
                    gridColumn: part.grid.col,
                    gridRow: part.grid.row,
                    background: `linear-gradient(145deg, rgba(20,20,28,0.95), rgba(8,8,14,0.95))`,
                    border: `1px solid ${isActive || isHover ? part.accent : 'var(--line-strong)'}`,
                    boxShadow: isHover
                      ? `0 18px 40px -12px rgba(0,0,0,0.7), 0 0 40px -6px ${part.accent}, inset 0 1px 0 rgba(255,255,255,0.04)`
                      : isActive
                      ? `0 10px 26px -10px rgba(0,0,0,0.6), 0 0 24px -10px ${part.accent}, inset 0 1px 0 rgba(255,255,255,0.04)`
                      : '0 6px 16px -10px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.03)',
                    transform: isHover ? 'translateZ(34px) translateY(-4px)' : isActive ? 'translateZ(14px)' : 'translateZ(0)',
                  }}
                >
                  {/* chip top */}
                  {part.id === 'cpu' && (
                    <>
                      <div style={{ ...mbStyles.chipPins, top: -4 }}>
                        {Array.from({length: 18}).map((_,i)=><div key={i} style={mbStyles.pin}/>)}
                      </div>
                      <div style={{ ...mbStyles.chipPins, bottom: -4 }}>
                        {Array.from({length: 18}).map((_,i)=><div key={i} style={mbStyles.pin}/>)}
                      </div>
                      <div style={{ ...mbStyles.chipPinsV, left: -4 }}>
                        {Array.from({length: 12}).map((_,i)=><div key={i} style={mbStyles.pinV}/>)}
                      </div>
                      <div style={{ ...mbStyles.chipPinsV, right: -4 }}>
                        {Array.from({length: 12}).map((_,i)=><div key={i} style={mbStyles.pinV}/>)}
                      </div>
                    </>
                  )}
                  {/* RAM slot lines */}
                  {part.id === 'ram' && (
                    <div style={{ position: 'absolute', inset: '6px 14px', display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'none' }}>
                      {[0,1,2,3].map(i => (
                        <div key={i} style={{ height: 10, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0 2px, transparent 2px 5px)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}/>
                      ))}
                    </div>
                  )}
                  {/* label */}
                  <div style={{
                    ...mbStyles.partLabel,
                    color: isHover || isActive ? part.accent : 'var(--ink-dim)'
                  }}>
                    {part.label}
                  </div>
                  <div style={mbStyles.partSub}>{part.section}</div>
                  {/* glow accent */}
                  {(isHover || isActive) && (
                    <div style={{
                      position: 'absolute', inset: 0, pointerEvents: 'none',
                      background: `radial-gradient(circle at 50% 120%, ${part.accent}, transparent 60%)`,
                      opacity: 0.25
                    }}/>
                  )}
                </div>
              );
            })}

            {/* fans (decorative, spinning) */}
            <div style={{ ...mbStyles.fanHolder, gridColumn: '12 / 14', gridRow: '3 / 5' }}><Fan size={64} speed={7} accent="var(--accent-2)"/></div>
            <div style={{ ...mbStyles.fanHolder, gridColumn: '1 / 3',   gridRow: '7 / 9' }}><Fan size={56} speed={9} accent="var(--accent-3)"/></div>
            <div style={{ ...mbStyles.fanHolder, gridColumn: '11 / 13', gridRow: '9 / 11' }}><Fan size={52} speed={11} accent="var(--accent)"/></div>

            {/* corner mounting holes */}
            {[[1,1],[14,1],[1,11],[14,11]].map(([c,r],i)=>(
              <div key={i} style={{ gridColumn: `${c} / ${c+1}`, gridRow: `${r} / ${r+1}`, alignSelf: 'center', justifySelf: 'center' }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#000', border: '1px solid var(--line-strong)', boxShadow: 'inset 0 0 6px rgba(0,0,0,0.8)' }}/>
              </div>
            ))}
          </div>
        </div>

        {/* detail panel */}
        <aside style={mbStyles.panel}>
          <div style={mbStyles.panelHeader}>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: 6 }}>selected · component</div>
              <div style={{ fontFamily: 'var(--sans)', fontSize: 28, letterSpacing: '-0.02em' }}>{act.section}</div>
              <div className="mono" style={{ color: act.accent, fontSize: 11, letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: 4 }}>{act.label}</div>
            </div>
            <div style={{ ...mbStyles.statusDot, background: act.accent, boxShadow: `0 0 16px ${act.accent}` }}/>
          </div>
          <div style={mbStyles.items}>
            {act.items.map(it => (
              <div key={it.k} style={mbStyles.itemRow}>
                <div className="mono" style={{ fontSize: 13, color: 'var(--ink)', minWidth: 140 }}>{it.k}</div>
                <div className="mono" style={{ fontSize: 12, color: 'var(--ink-dim)', flex: 1, textAlign: 'right' }}>{it.v}</div>
              </div>
            ))}
          </div>

          {/* telemetry */}
          <div style={mbStyles.telem}>
            {['LOAD 42%','TEMP 61°C','CLK 4.8GHz','POW 12.4W'].map(t => (
              <div key={t} className="mono" style={{ fontSize: 10, color: 'var(--ink-dim)', letterSpacing: '0.18em' }}>{t}</div>
            ))}
          </div>

          <div style={mbStyles.chipSelect}>
            {PARTS.map(p => (
              <button
                key={p.id}
                onClick={() => setActive(p.id)}
                className="hoverable"
                style={{
                  ...mbStyles.chipBtn,
                  borderColor: active === p.id ? p.accent : 'var(--line-strong)',
                  color: active === p.id ? p.accent : 'var(--ink-dim)'
                }}
              >
                {p.id.toUpperCase()}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

const mbStyles = {
  layout: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 48, alignItems: 'start' },
  boardOuter: { position: 'relative', perspective: 1800 },
  board: {
    position: 'relative', width: '100%', aspectRatio: '16 / 11',
    background: 'linear-gradient(160deg, #0a2414, #071f10 30%, #041a0c 70%, #021106)',
    border: '1px solid rgba(0,160,80,0.35)',
    borderRadius: 6,
    display: 'grid',
    gridTemplateColumns: 'repeat(14, 1fr)',
    gridTemplateRows: 'repeat(11, 1fr)',
    gap: 4, padding: 12,
    transformStyle: 'preserve-3d',
    transition: 'transform 0.15s ease-out',
    boxShadow: '0 80px 120px -40px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(0,200,120,0.08)'
  },
  pcb: {
    position: 'absolute', inset: 12,
    backgroundImage: `
      linear-gradient(to right, rgba(0,255,140,0.04) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0,255,140,0.04) 1px, transparent 1px)
    `,
    backgroundSize: '24px 24px',
    pointerEvents: 'none'
  },
  traces: { position: 'absolute', inset: 12, width: 'calc(100% - 24px)', height: 'calc(100% - 24px)', pointerEvents: 'none' },
  part: {
    position: 'relative', cursor: 'none',
    transformStyle: 'preserve-3d',
    transition: 'transform 0.28s cubic-bezier(.2,.8,.2,1), box-shadow 0.28s, border-color 0.2s',
    borderRadius: 2,
    padding: '12px 16px',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    overflow: 'visible'
  },
  partLabel: { fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', transition: 'color 0.2s' },
  partSub: { fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--ink)', letterSpacing: '-0.01em', opacity: 0.85 },
  chipPins: { position: 'absolute', left: 6, right: 6, height: 4, display: 'flex', justifyContent: 'space-between' },
  pin: { width: 2, height: 4, background: 'rgba(220,220,230,0.5)' },
  chipPinsV: { position: 'absolute', top: 6, bottom: 6, width: 4, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
  pinV: { width: 4, height: 2, background: 'rgba(220,220,230,0.5)' },
  fanHolder: { alignSelf: 'center', justifySelf: 'center' },

  panel: {
    position: 'sticky', top: 100,
    border: '1px solid var(--line-strong)',
    background: 'rgba(13,13,20,0.7)', backdropFilter: 'blur(10px)',
    padding: 24
  },
  panelHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingBottom: 20, borderBottom: '1px solid var(--line)', marginBottom: 20
  },
  statusDot: { width: 10, height: 10, borderRadius: '50%', marginTop: 6 },
  items: { display: 'flex', flexDirection: 'column' },
  itemRow: {
    display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'baseline',
    padding: '10px 0', borderBottom: '1px dashed var(--line)'
  },
  telem: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, padding: '16px 0 20px', borderBottom: '1px solid var(--line)', marginTop: 8 },
  chipSelect: { display: 'flex', gap: 6, marginTop: 16, flexWrap: 'wrap' },
  chipBtn: {
    padding: '6px 10px', fontFamily: 'var(--mono)', fontSize: 10,
    letterSpacing: '0.2em', background: 'transparent',
    border: '1px solid var(--line-strong)', color: 'var(--ink-dim)',
    transition: 'all 0.18s'
  }
};

if (!document.getElementById('mb-kf')) {
  const s = document.createElement('style');
  s.id = 'mb-kf';
  s.textContent = `
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 900px) {
      #skills > div:last-child { grid-template-columns: 1fr !important; }
    }
  `;
  document.head.appendChild(s);
}

Object.assign(window, { Motherboard });
