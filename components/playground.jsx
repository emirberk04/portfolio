// Lightweight code playground — syntax-highlighted editable pre with fake run
// Chose this over full Monaco to keep the bundle tight; feels the same.
const { useState: useS_C, useRef: useR_C, useEffect: useE_C } = React;

const STARTER = `const emir = {
  location: "Ankara, TR",
  school: "TED University · SW Engineering, yr 2",
  currentlyBuilding: ["Memecho", "P2P Home Server"],
  learning: "everything I can get my hands on",
  availableFor: ["internships", "freelance", "coffee"]
};

// try me — hit RUN, or edit first.
console.log(\`hey, I'm \${emir.location.split(',')[0]}.\`);
console.log(\`building: \${emir.currentlyBuilding.join(" + ")}\`);
console.log(\`available for: \${emir.availableFor.join(", ")}\`);`;

// basic tokenizer for highlight (keywords, strings, templates, comments, numbers, punct)
function highlight(code) {
  const tokens = [];
  let i = 0;
  const kw = /^(const|let|var|function|return|if|else|for|while|await|async|new|class|import|from|export|true|false|null|undefined)\b/;
  const ident = /^[A-Za-z_$][A-Za-z0-9_$]*/;
  const num = /^\d+(\.\d+)?/;
  while (i < code.length) {
    const rest = code.slice(i);
    // comments
    if (rest.startsWith('//')) {
      const end = rest.indexOf('\n');
      const j = end === -1 ? rest.length : end;
      tokens.push(['c', rest.slice(0, j)]);
      i += j; continue;
    }
    // template string
    if (rest[0] === '`') {
      let j = 1;
      while (j < rest.length && rest[j] !== '`') { if (rest[j] === '\\') j++; j++; }
      tokens.push(['t', rest.slice(0, j+1)]);
      i += j+1; continue;
    }
    // string
    if (rest[0] === '"' || rest[0] === "'") {
      const q = rest[0];
      let j = 1;
      while (j < rest.length && rest[j] !== q) { if (rest[j] === '\\') j++; j++; }
      tokens.push(['s', rest.slice(0, j+1)]);
      i += j+1; continue;
    }
    // keyword
    const kwm = rest.match(kw);
    if (kwm) { tokens.push(['k', kwm[0]]); i += kwm[0].length; continue; }
    // number
    const nm = rest.match(num);
    if (nm) { tokens.push(['n', nm[0]]); i += nm[0].length; continue; }
    // ident (function calls / props)
    const im = rest.match(ident);
    if (im) {
      const next = rest[im[0].length];
      tokens.push([next === '(' ? 'f' : 'i', im[0]]);
      i += im[0].length; continue;
    }
    // punctuation
    tokens.push(['p', rest[0]]);
    i++;
  }
  const colorMap = {
    c: 'var(--ink-faint)',
    k: 'var(--accent-3)',     // violet
    s: 'var(--accent-2)',     // cyan
    t: 'var(--accent)',       // magenta
    n: 'var(--accent-2)',
    f: 'var(--accent)',
    i: 'var(--ink)',
    p: 'var(--ink-dim)'
  };
  return tokens.map(([k, v], idx) => (
    <span key={idx} style={{ color: colorMap[k] }}>{v}</span>
  ));
}

function Playground() {
  const [code, setCode] = useS_C(STARTER);
  const [output, setOutput] = useS_C([]);
  const [running, setRunning] = useS_C(false);
  const taRef = useR_C(null);

  function run() {
    setRunning(true);
    setOutput([]);
    const logs = [];
    const fakeConsole = {
      log: (...args) => logs.push({ type: 'log', msg: args.map(fmt).join(' ') }),
      warn: (...args) => logs.push({ type: 'warn', msg: args.map(fmt).join(' ') }),
      error: (...args) => logs.push({ type: 'error', msg: args.map(fmt).join(' ') })
    };
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function('console', `"use strict";\n${code}`);
      fn(fakeConsole);
    } catch (e) {
      logs.push({ type: 'error', msg: e.message });
    }
    // animate logs in
    let idx = 0;
    const interval = setInterval(() => {
      if (idx >= logs.length) { clearInterval(interval); setRunning(false); return; }
      setOutput(o => [...o, logs[idx]]);
      idx++;
    }, 120);
  }

  function fmt(v) {
    if (typeof v === 'string') return v;
    try { return JSON.stringify(v); } catch { return String(v); }
  }

  function clear() { setOutput([]); }

  function onTabKey(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = taRef.current;
      const s = ta.selectionStart, end = ta.selectionEnd;
      const val = ta.value;
      const ins = '  ';
      const next = val.slice(0, s) + ins + val.slice(end);
      setCode(next);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + ins.length; });
    }
  }

  const lineCount = code.split('\n').length;

  return (
    <section id="code" className="section" data-screen-label="04 Code">
      <div className="label"><span className="num">04</span> <span>Console · editable</span></div>
      <h2 style={{ maxWidth: 960 }}>
        A little <span style={{ color: 'var(--accent-2)' }}>TypeScript</span> about me. <br/>
        <span style={{ color: 'var(--ink-dim)' }}>Change a field. Hit RUN. See what happens.</span>
      </h2>

      <div style={cpStyles.wrap}>
        {/* editor */}
        <div style={cpStyles.editor}>
          <div style={cpStyles.editorChrome}>
            <span className="mono" style={{ fontSize: 10, letterSpacing: '0.22em', color: 'var(--ink-faint)' }}>about.ts</span>
            <span className="mono" style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.18em' }}>
              TYPESCRIPT · {lineCount} LINES · UTF-8
            </span>
          </div>
          <div style={cpStyles.editorBody}>
            <div style={cpStyles.gutter}>
              {Array.from({length: lineCount}).map((_, i) => (
                <div key={i} style={{ color: 'var(--ink-faint)' }}>{String(i+1).padStart(2,' ')}</div>
              ))}
            </div>
            <div style={cpStyles.codeArea}>
              <pre style={cpStyles.pre}>{highlight(code)}</pre>
              <textarea
                ref={taRef}
                value={code}
                onChange={e => setCode(e.target.value)}
                onKeyDown={onTabKey}
                spellCheck={false}
                style={cpStyles.textarea}
                className="hoverable"
              />
            </div>
          </div>
          <div style={cpStyles.editorFooter}>
            <button className="btn magnetic" style={{ '--btn-c': 'var(--accent)' }} onClick={run} disabled={running}>
              <span>{running ? 'RUNNING…' : 'RUN'}</span><span className="arrow">▶</span>
            </button>
            <button className="btn magnetic" style={{ '--btn-c': 'var(--accent-3)' }} onClick={clear}>
              <span>CLEAR</span><span className="arrow">×</span>
            </button>
            <button className="btn magnetic" style={{ '--btn-c': 'var(--accent-2)' }} onClick={() => setCode(STARTER)}>
              <span>RESET</span><span className="arrow">↺</span>
            </button>
          </div>
        </div>

        {/* console */}
        <div style={cpStyles.console}>
          <div style={cpStyles.editorChrome}>
            <span className="mono" style={{ fontSize: 10, letterSpacing: '0.22em', color: 'var(--accent)' }}>● output</span>
            <span className="mono" style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--ink-faint)', letterSpacing: '0.18em' }}>
              {output.length} MSG
            </span>
          </div>
          <div style={cpStyles.consoleBody}>
            {output.length === 0 && (
              <div style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>// output appears here after you hit RUN</div>
            )}
            {output.map((o, i) => (
              <div key={i} style={{
                color: o.type === 'error' ? '#ff6b6b' : o.type === 'warn' ? '#ffd166' : 'var(--ink)',
                paddingLeft: 14, borderLeft: `2px solid ${o.type === 'error' ? '#ff6b6b' : o.type === 'warn' ? '#ffd166' : 'var(--accent-2)'}`,
                marginBottom: 6
              }}>
                <span style={{ color: 'var(--ink-faint)', fontSize: 10, marginRight: 8 }}>{String(i+1).padStart(2,'0')}</span>
                {o.msg}
              </div>
            ))}
            {running && (
              <div style={{ color: 'var(--accent)', marginTop: 8 }}>▶ executing<span className="blink" style={{color:'var(--accent)'}}>...</span></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const cpStyles = {
  wrap: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 22, minHeight: 480 },
  editor: { display: 'flex', flexDirection: 'column', border: '1px solid var(--line-strong)', background: 'rgba(7,7,11,0.82)', backdropFilter: 'blur(10px)' },
  editorChrome: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderBottom: '1px solid var(--line)', textTransform: 'uppercase' },
  editorBody: { display: 'flex', flex: 1, minHeight: 360 },
  gutter: { padding: '16px 10px 16px 16px', borderRight: '1px solid var(--line)', fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.6, userSelect: 'none', background: 'rgba(0,0,0,0.2)' },
  codeArea: { flex: 1, position: 'relative', padding: '16px 20px' },
  pre: { margin: 0, fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', pointerEvents: 'none' },
  textarea: {
    position: 'absolute', inset: 16, width: 'calc(100% - 40px)', height: 'calc(100% - 32px)',
    background: 'transparent', color: 'transparent', caretColor: 'var(--accent)',
    fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.6, border: 'none', outline: 'none',
    resize: 'none', whiteSpace: 'pre-wrap', wordBreak: 'break-word'
  },
  editorFooter: { display: 'flex', gap: 8, padding: 14, borderTop: '1px solid var(--line)' },
  console: { display: 'flex', flexDirection: 'column', border: '1px solid var(--line-strong)', background: 'rgba(7,7,11,0.82)', backdropFilter: 'blur(10px)' },
  consoleBody: { padding: 20, fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.65, flex: 1, overflowY: 'auto', maxHeight: 520 }
};

Object.assign(window, { Playground });