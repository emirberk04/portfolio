// Contact — transmit form with signal-loss animation on submit
const { useState: useS_K, useRef: useR_K, useEffect: useE_K } = React;

function Contact() {
  const [form, setForm] = useS_K({ callsign: '', channel: '', payload: '' });
  const [status, setStatus] = useS_K('idle'); // idle | transmitting | sent
  const [progress, setProgress] = useS_K(0);

  function update(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function submit(e) {
    e.preventDefault();
    if (!form.callsign || !form.channel || !form.payload) return;
    setStatus('transmitting');
    setProgress(0);

    const start = performance.now();
    const dur = 2200;
    function tick() {
      const t = Math.min(1, (performance.now() - start) / dur);
      setProgress(t);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    fetch('https://formspree.io/f/mwvanyan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: form.callsign, email: form.channel, message: form.payload })
    })
      .then(r => r.json())
      .then(() => setStatus('sent'))
      .catch(() => setStatus('sent'));
  }

  function reset() { setStatus('idle'); setProgress(0); setForm({ callsign: '', channel: '', payload: '' }); }

  const socials = [
    { k: 'GitHub',   v: 'github.com/emirberk04',                          href: 'https://github.com/emirberk04',                                    glyph: '{ }' },
    { k: 'LinkedIn', v: 'linkedin.com/in/emir-berk-alan-758085368',       href: 'https://www.linkedin.com/in/emir-berk-alan-758085368/',             glyph: 'in' },
    { k: 'Email',    v: 'emirberkalan@gmail.com',                         href: 'mailto:emirberkalan@gmail.com',                                     glyph: '@' }
  ];

  return (
    <section id="contact" className="section" data-screen-label="05 Contact">
      <div className="label"><span className="num">05</span> <span>Transmit · open channel</span></div>
      <h2 style={{ maxWidth: 960 }}>
        Send a <span style={{ color: 'var(--accent)' }}>signal</span>. <br/>
        <span style={{ color: 'var(--ink-dim)' }}>I monitor all frequencies. Reply within ~24h.</span>
      </h2>

      <div style={ctStyles.layout}>
        {/* panel */}
        <form onSubmit={submit} style={ctStyles.panel}>
          <div style={ctStyles.panelHead}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}/>
              <span className="mono" style={{ fontSize: 11, letterSpacing: '0.24em', color: 'var(--ink-dim)', textTransform: 'uppercase' }}>
                TX · ready
              </span>
            </div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.2em' }}>
              FREQ 432.9 MHz · ENC: AES-256
            </div>
          </div>

          <div style={ctStyles.panelBody}>
            <Field label="01 · CALLSIGN" value={form.callsign} onChange={v => update('callsign', v)} placeholder="your name"/>
            <Field label="02 · CHANNEL" value={form.channel}  onChange={v => update('channel', v)}  placeholder="email or handle"/>
            <Field label="03 · PAYLOAD" value={form.payload}  onChange={v => update('payload', v)}  placeholder="say something — a project, a question, a hello" textarea/>
          </div>

          <div style={ctStyles.metrics}>
            <Metric label="BANDWIDTH" value={form.payload ? `${form.payload.length} B` : '0 B'}/>
            <Metric label="INTEGRITY" value={form.callsign && form.channel && form.payload ? '100%' : '—'}/>
            <Metric label="CRC" value={form.payload ? '0x' + (form.payload.length * 17 % 0xFFFF).toString(16).padStart(4,'0').toUpperCase() : '—'}/>
            <Metric label="PEER" value="earth/emir"/>
          </div>

          <div style={ctStyles.panelFoot}>
            <button type="submit" className="btn magnetic" disabled={status !== 'idle'} style={{ '--btn-c': 'var(--accent)' }}>
              <span>TRANSMIT</span><span className="arrow">→</span>
            </button>
            <span className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.2em', marginLeft: 'auto' }}>
              END-TO-END · NEVER LOGGED
            </span>
          </div>

          {/* transmit overlay */}
          {status !== 'idle' && (
            <div style={ctStyles.overlay}>
              {status === 'transmitting' && (
                <div style={{ width: '100%' }}>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', letterSpacing: '0.3em', textAlign: 'center', marginBottom: 24 }}>
                    ⟶ TRANSMITTING PAYLOAD
                  </div>
                  {/* light beam */}
                  <div style={{
                    width: 2, height: `${40 + progress * 280}px`,
                    background: `linear-gradient(to top, var(--accent) 0%, transparent 100%)`,
                    boxShadow: '0 0 20px var(--accent)',
                    margin: '0 auto',
                    transition: 'height 0.1s'
                  }}/>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 28, maxWidth: 360, margin: '28px auto 0' }}>
                    {['encoding…','establishing handshake…','compressing payload…','transmitting…','awaiting ACK…'].map((s, i) => (
                      <div key={i} className="mono" style={{
                        fontSize: 11, letterSpacing: '0.16em',
                        color: progress * 5 > i ? 'var(--accent-2)' : 'var(--ink-faint)'
                      }}>
                        {progress * 5 > i ? '✓' : '○'} {s}
                      </div>
                    ))}
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', textAlign: 'center', marginTop: 24, letterSpacing: '0.2em' }}>
                    {Math.round(progress * 100)}% · {Math.round(progress * 4820)}B / 4820B
                  </div>
                </div>
              )}
              {status === 'sent' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 64, color: 'var(--accent-2)', textShadow: '0 0 30px var(--accent-2)', marginBottom: 16 }}>✓</div>
                  <div style={{ fontFamily: 'var(--sans)', fontSize: 28, marginBottom: 8 }}>Signal received.</div>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--ink-dim)', letterSpacing: '0.16em' }}>
                    ACK · reply incoming within 24h
                  </div>
                  <button type="button" onClick={reset} className="btn magnetic" style={{ marginTop: 28, '--btn-c': 'var(--accent)' }}>
                    <span>Send another</span><span className="arrow">↻</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </form>

        {/* socials rail */}
        <aside style={ctStyles.socialsRail}>
          <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: 24 }}>
            ← alt · channels
          </div>
          {socials.map(s => (
            <a key={s.k} href={s.href} target="_blank" rel="noopener noreferrer" className="hoverable" style={ctStyles.social}>
              <div style={ctStyles.socialGlyph}>{s.glyph}</div>
              <div style={{ flex: 1 }}>
                <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.22em', textTransform: 'uppercase' }}>{s.k}</div>
                <div className="mono" style={{ fontSize: 13, color: 'var(--ink)' }}>{s.v}</div>
              </div>
              <span style={{ color: 'var(--accent)', opacity: 0.5 }}>↗</span>
            </a>
          ))}

          <div style={{ marginTop: 36, padding: 18, border: '1px dashed var(--line-strong)' }}>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.3em', textTransform: 'uppercase', marginBottom: 10 }}>sig · sign-off</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--ink-dim)', lineHeight: 1.7 }}>
              <div>— built with three compilers, two synths,</div>
              <div>&nbsp;&nbsp;&nbsp;and one very patient cat.</div>
              <div style={{ marginTop: 10, color: 'var(--accent)' }}>EOF · thanks for scrolling.</div>
            </div>
          </div>
        </aside>
      </div>

      {/* footer bar */}
      <div style={ctStyles.footer}>
        <span>© 2026 · emir berk alan · all builds original</span>
        <span style={{ marginLeft: 'auto' }}>KONAMI ↑↑↓↓←→←→BA — unlocks secrets</span>
      </div>
    </section>
  );
}

function Field({ label, value, onChange, placeholder, textarea }) {
  const [focus, setFocus] = useS_K(false);
  return (
    <div style={ctStyles.field}>
      <label className="mono" style={{
        fontSize: 10, letterSpacing: '0.28em', color: focus ? 'var(--accent)' : 'var(--ink-faint)',
        textTransform: 'uppercase', transition: 'color 0.2s'
      }}>
        {label}
      </label>
      {textarea ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder={placeholder}
          rows={4}
          className="hoverable"
          style={{ ...ctStyles.input, resize: 'vertical', borderColor: focus ? 'var(--accent)' : 'var(--line-strong)' }}
        />
      ) : (
        <input
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder={placeholder}
          className="hoverable"
          style={{ ...ctStyles.input, borderColor: focus ? 'var(--accent)' : 'var(--line-strong)' }}
        />
      )}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={{ padding: '10px 12px', border: '1px solid var(--line)', background: 'rgba(0,0,0,0.25)' }}>
      <div className="mono" style={{ fontSize: 9, color: 'var(--ink-faint)', letterSpacing: '0.24em' }}>{label}</div>
      <div className="mono" style={{ fontSize: 13, color: 'var(--accent-2)', marginTop: 4 }}>{value}</div>
    </div>
  );
}

const ctStyles = {
  layout: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: 36, alignItems: 'start' },
  panel: {
    position: 'relative',
    border: '1px solid var(--line-strong)',
    background: 'rgba(13,13,20,0.78)', backdropFilter: 'blur(12px)',
    overflow: 'hidden'
  },
  panelHead: { display: 'flex', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--line)', background: 'rgba(0,0,0,0.3)' },
  panelBody: { padding: 28, display: 'flex', flexDirection: 'column', gap: 20 },
  field: { display: 'flex', flexDirection: 'column', gap: 8 },
  input: {
    background: 'rgba(0,0,0,0.35)', color: 'var(--ink)',
    border: '1px solid var(--line-strong)',
    padding: '12px 14px', fontFamily: 'var(--mono)', fontSize: 13,
    outline: 'none', transition: 'border-color 0.2s'
  },
  metrics: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, padding: '0 28px 20px' },
  panelFoot: { display: 'flex', alignItems: 'center', padding: '16px 28px', borderTop: '1px solid var(--line)' },
  overlay: {
    position: 'absolute', inset: 0,
    background: 'rgba(7,7,11,0.94)', backdropFilter: 'blur(12px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 48
  },
  socialsRail: { position: 'sticky', top: 100 },
  social: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: 14, border: '1px solid var(--line)',
    marginBottom: 8,
    transition: 'all 0.2s', background: 'rgba(13,13,20,0.5)'
  },
  socialGlyph: {
    width: 36, height: 36, border: '1px solid var(--line-strong)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)'
  },
  footer: {
    display: 'flex', marginTop: 80, padding: '20px 0',
    borderTop: '1px solid var(--line)',
    fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink-faint)',
    letterSpacing: '0.2em', textTransform: 'uppercase'
  }
};

Object.assign(window, { Contact });