// BIOS-style boot sequence overlay — plays once, then fades out.
const { useState: useS_B, useEffect: useE_B } = React;

const BOOT_LINES = [
  { t: 0,    txt: 'emir-OS 2.0.26 BIOS · © 2026 — initializing...' },
  { t: 60,   txt: 'CPU .............. XEON-EY @ 4.8GHz  [ OK ]' },
  { t: 120,  txt: 'MEM .............. 16384 MB DDR5      [ OK ]' },
  { t: 180,  txt: 'GPU .............. RTX-E900 32GB      [ OK ]' },
  { t: 240,  txt: 'NIC .............. 10GbE link UP       [ OK ]' },
  { t: 300,  txt: 'SSD .............. NVMe 2TB mounted    [ OK ]' },
  { t: 380,  txt: '' },
  { t: 420,  txt: 'Loading shaders ......... compiled'  },
  { t: 500,  txt: 'Loading fonts ........... ready' },
  { t: 560,  txt: 'Warming React ........... online' },
  { t: 620,  txt: '' },
  { t: 680,  txt: '> decrypt(identity)...' },
  { t: 780,  txt: '> WELCOME, EMIR BERK ALAN.' },
  { t: 900,  txt: '> handing off to portfolio_v2.0.26 ...' }
];

function BootSequence({ onDone }) {
  const [shown, setShown] = useS_B(0);
  const [fading, setFading] = useS_B(false);

  useE_B(() => {
    const timers = BOOT_LINES.map((l, i) => setTimeout(() => setShown(i + 1), l.t));
    const fade = setTimeout(() => setFading(true), 1100);
    const done = setTimeout(() => onDone(), 1550);
    return () => { timers.forEach(clearTimeout); clearTimeout(fade); clearTimeout(done); };
  }, [onDone]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10001,
      background: '#000',
      opacity: fading ? 0 : 1,
      transition: 'opacity 0.4s ease-out',
      pointerEvents: fading ? 'none' : 'auto',
      fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.7,
      color: 'var(--ink)', padding: '48px 56px',
      overflow: 'hidden'
    }}>
      {/* scanlines */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0 2px, rgba(0,0,0,0.4) 3px)',
        mixBlendMode: 'multiply'
      }}/>
      {/* flicker top */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ color: 'var(--accent)', letterSpacing: '0.22em', fontSize: 11, textTransform: 'uppercase', marginBottom: 18 }}>
          ● BIOS BOOT · press any key to skip
        </div>
        {BOOT_LINES.slice(0, shown).map((l, i) => (
          <div key={i} style={{
            color: l.txt.startsWith('>') ? 'var(--accent-2)' :
                   l.txt.includes('[ OK ]') ? 'var(--ink)' : 'var(--ink-dim)',
            whiteSpace: 'pre'
          }}>
            {l.txt || '\u00A0'}
            {i === shown - 1 && <span style={{ color: 'var(--accent)', animation: 'blink 1s steps(2) infinite' }}>_</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

window.BootSequence = BootSequence;
