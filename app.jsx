// App root — mounts everything + nav active state + konami code easter egg
const { useEffect: useE_A, useState: useS_A } = React;

function App() {
  const [konami, setKonami] = useS_A(false);
  const [booted, setBooted] = useS_A(() => sessionStorage.getItem('emir_booted') === '1');
  useE_A(() => {
    function skip(e) { if (!booted) { setBooted(true); sessionStorage.setItem('emir_booted','1'); } }
    if (!booted) {
      window.addEventListener('keydown', skip, { once: true });
      window.addEventListener('click', skip, { once: true });
      return () => { window.removeEventListener('keydown', skip); window.removeEventListener('click', skip); };
    }
  }, [booted]);

  // Nav scrollspy
  useE_A(() => {
    const sections = ['hero','terminal','skills','projects','code','contact'];
    const links = document.querySelectorAll('.navbar a');
    function onScroll() {
      const y = window.scrollY + window.innerHeight * 0.4;
      let current = 'hero';
      for (const s of sections) {
        const el = document.getElementById(s);
        if (el && el.offsetTop < y) current = s;
      }
      links.forEach(a => a.classList.toggle('active', a.dataset.sec === current));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Smooth scroll on nav clicks
  useE_A(() => {
    function onClick(e) {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Konami code
  useE_A(() => {
    const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    let idx = 0;
    function onKey(e) {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === code[idx]) {
        idx++;
        if (idx === code.length) { setKonami(true); idx = 0; }
      } else { idx = (k === code[0]) ? 1 : 0; }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Scroll reveal
  useE_A(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = 1;
          e.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll('.section').forEach(s => {
      s.style.opacity = 0.01;
      s.style.transform = 'translateY(30px)';
      s.style.transition = 'opacity 1s cubic-bezier(.25,.8,.25,1), transform 1s cubic-bezier(.25,.8,.25,1)';
      obs.observe(s);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <>
      {!booted && <BootSequence onDone={() => { setBooted(true); sessionStorage.setItem('emir_booted','1'); }}/>}
      <Hero />
      <Terminal />
      <Motherboard />
      <Projects />
      <Playground />
      <Contact />
      {konami && <KonamiOverlay onClose={() => setKonami(false)}/>}
    </>
  );
}

function KonamiOverlay({ onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9500,
      background: 'rgba(7,7,11,0.95)', backdropFilter: 'blur(16px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', padding: 40,
      animation: 'konamiIn 0.6s'
    }} onClick={onClose}>
      <div style={{
        fontFamily: 'var(--sans)', fontSize: 'clamp(48px, 8vw, 120px)', fontWeight: 300,
        letterSpacing: '-0.04em', color: 'var(--accent)',
        textShadow: '0 0 40px var(--accent)', marginBottom: 20
      }}>
        30 LIVES
      </div>
      <div className="mono" style={{ fontSize: 14, color: 'var(--ink)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 40 }}>
        KONAMI CODE ACCEPTED · thanks for snooping
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)', maxWidth: 520, textAlign: 'center', lineHeight: 1.7 }}>
        secret_message.txt unlocked:<br/>
        "hi. if you found this, you're the kind of person I'd hire.<br/>
         drop me a signal in the transmit panel below.<br/>
         — emir"
      </div>
      <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.3em', marginTop: 48 }}>
        [ click anywhere to dismiss ]
      </div>
    </div>
  );
}

if (!document.getElementById('konami-kf')) {
  const s = document.createElement('style');
  s.id = 'konami-kf';
  s.textContent = `@keyframes konamiIn { from { opacity: 0; filter: blur(20px); } to { opacity: 1; filter: blur(0); } }`;
  document.head.appendChild(s);
}

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
