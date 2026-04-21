// Interactive terminal — real command parser, history, autocomplete, easter eggs
const { useState: useS_T, useEffect: useE_T, useRef: useR_T } = React;

const FS = {
  'about.txt': [
    'EMIR BERK ALAN · software engineer',
    '------------------------------',
    'Second-year Software Engineering @ TED University, Ankara.',
    'I build mobile apps (React Native / Expo), web platforms,',
    'and the occasional desktop tool when the web refuses to.',
    '',
    'Currently obsessed with peer-to-peer systems, map-based UX,',
    'and shipping things that feel genuinely alive to use.'
  ],
  'skills.txt': [
    'langs      · TypeScript · Java · Python · SQL',
    'mobile     · React Native · Expo · Swift bridging',
    'web        · Next.js · React · Node · shadcn/ui',
    'backend    · Supabase · PostgreSQL · .NET',
    'maps/data  · Mapbox · PostGIS',
    'ai         · Claude Code · agentic workflows',
    'misc       · WebGL/GLSL · self-hosting'
  ],
  'contact.txt': [
    'email    · emirberkalan@gmail.com',
    'github   · github.com/emirberk04',
    'linkedin · linkedin.com/in/emir-berk-alan-758085368',
    'location · Ankara, Türkiye (UTC+3)'
  ]
};

const PROJECTS_LIST = [
  { id: 'memecho',    title: 'Memecho',          blurb: 'Map-anchored memories. Drop a moment where it happened.' },
  { id: 'portfolio',  title: 'Portfolio v2',      blurb: 'This site. WebGL shaders, interactive terminal, live JS playground.' },
  { id: 'cyclesync',  title: 'CycleSync AI',     blurb: 'Predictive cycle tracker tuned by on-device ML.' },
  { id: 'jewelry',    title: 'JewelryERP Pro',   blurb: 'ERP rewritten for small jewelers. Inventory, repair, POS.' }
];

const BANNER = [
  '                _                   ',
  '   ___ _ __ ___ (_)_ __   ___  ___ __',
  '  / _ \\\'_ ` _ \\| | \'__| / _ \\/ __/\\ \\',
  ' |  __/ | | | | | |   |  __/\\__ \\ /  ',
  '  \\___|_| |_| |_|_|    \\___||___/\\_\\',
  '',
  "emir-os v2.0.26 · type 'help' or try 'whoami'. tab to complete."
];

const COFFEE = [
  '        ( (',
  '         ) )',
  '      ........',
  '      |      |]',
  '      \\      /',
  '       `----\'',
  '   [ brewing coffee ☕ for sudo user... done. ]'
];

function Terminal() {
  const [history, setHistory] = useS_T(() => [
    { kind: 'raw', lines: BANNER }
  ]);
  const [input, setInput] = useS_T('');
  const [cwd, setCwd] = useS_T('~');
  const [cmdHistory, setCmdHistory] = useS_T([]);
  const [cursorIdx, setCursorIdx] = useS_T(-1);
  const inputRef = useR_T(null);
  const scrollRef = useR_T(null);

  const allCommands = ['help','whoami','about','cat','ls','cd','skills','projects','contact','clear','history','echo','pwd','date','sudo','neofetch','open','theme','matrix','vim','exit','cv'];

  useE_T(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history]);

  const prompt = `emir@terminal:${cwd}$`;

  function push(entry) { setHistory(h => [...h, entry]); }
  function pushOut(text) { push({ kind: 'out', text }); }
  function pushRaw(lines, color) { push({ kind: 'raw', lines, color }); }

  async function animateLines(lines, color) {
    for (let i = 0; i < lines.length; i++) {
      await new Promise(r => setTimeout(r, 40));
      setHistory(h => {
        const last = h[h.length-1];
        if (last && last.kind === 'progressive' && last.id === lines) {
          return [...h.slice(0,-1), { ...last, shown: i+1 }];
        }
        return [...h, { kind: 'progressive', id: lines, color, shown: i+1, all: lines }];
      });
    }
  }

  function run(raw) {
    const cmd = raw.trim();
    push({ kind: 'cmd', prompt, text: cmd });
    if (!cmd) return;
    setCmdHistory(ch => [...ch, cmd]);

    const [base, ...args] = cmd.split(/\s+/);
    switch (base) {
      case 'help':
        pushRaw([
          'AVAILABLE COMMANDS',
          '  whoami           — who is this guy',
          '  about            — short bio',
          '  skills [area]    — stack & tooling',
          '  projects         — what I have shipped',
          '  cat <file>       — print a file',
          '  ls [dir]         — list directory',
          '  cd <dir>         — change directory',
          '  contact          — how to reach me',
          '  neofetch         — system stats',
          '  clear            — wipe the screen',
          '  history          — command history',
          '  echo <text>      — say something back',
          '  sudo coffee      — ☕',
          '  theme <mag|cyn|vio>  — swap lead accent',
          '  matrix           — you know what it does',
          '  vim              — (it is a trap)',
          '  cv [--download]  — résumé',
          '  exit             — try and see',
          '  open <id>        — jump to a section (hero,skills,projects,code,contact)'
        ]);
        break;
      case 'whoami':
        pushRaw([
          'emir · 2nd-year Software Engineering @ TED University',
          'currently: shipping Memecho + building a p2p home-server platform.',
          'favourite stack: React Native + Supabase + a weekend worth of pain.'
        ]);
        break;
      case 'about':
      case 'cat':
        if (base === 'about' || args[0] === 'about.txt') pushRaw(FS['about.txt']);
        else if (args[0] === 'skills.txt') pushRaw(FS['skills.txt']);
        else if (args[0] === 'contact.txt') pushRaw(FS['contact.txt']);
        else pushOut(`cat: ${args[0] || '(missing operand)'}: no such file`);
        break;
      case 'ls': {
        const dir = args[0] || cwd;
        if (dir === '~' || dir === '.' || dir === undefined) {
          pushRaw([
            'drwx--  about.txt',
            'drwx--  skills.txt',
            'drwx--  contact.txt',
            'drwx--  projects/',
            'drwx--  .secrets/   (hidden)'
          ]);
        } else if (dir === 'projects/' || dir === 'projects') {
          pushRaw(PROJECTS_LIST.map(p => `drwx-- ${p.id}.md`));
        } else if (dir === 'skills/' || dir === 'skills') {
          pushRaw(FS['skills.txt']);
        } else pushOut(`ls: ${dir}: no such directory`);
        break;
      }
      case 'cd': {
        const d = args[0] || '~';
        if (d === '..' || d === '~' || d === '/') setCwd('~');
        else if (d === 'projects' || d === 'projects/') setCwd('~/projects');
        else if (d === 'skills' || d === 'skills/') setCwd('~/skills');
        else pushOut(`cd: ${d}: no such directory`);
        break;
      }
      case 'skills':
        pushRaw(FS['skills.txt']);
        break;
      case 'projects':
        pushRaw(PROJECTS_LIST.flatMap(p => [`▸ ${p.title}`, `   ${p.blurb}`, '']));
        break;
      case 'contact':
        pushRaw(FS['contact.txt']);
        break;
      case 'history':
        pushRaw(cmdHistory.map((c, i) => `  ${String(i+1).padStart(3,' ')}  ${c}`));
        break;
      case 'clear':
        setHistory([]);
        break;
      case 'echo':
        pushOut(args.join(' '));
        break;
      case 'pwd':
        pushOut(`/home/emir/${cwd.replace('~','').replace(/^\//,'')}`);
        break;
      case 'date':
        pushOut(new Date().toString());
        break;
      case 'neofetch':
        pushRaw([
          '                         emir@emir-os',
          '     ▄▄▄▄▄▄▄▄▄▄▄        ---------------',
          '    ██░░░░░░░░░██       os:     emir-os 2.0.26',
          '   ██░░██░░░░██░██      host:   ted university',
          '   ██░░██░░░░██░██      shell:  zsh on caffeine',
          '   ██░░░░░░░░░░░██      kernel: 5.15.0-cyberpunk',
          '    ██░░██████░██       uptime: 2 years shipping',
          '     ▀▀▀▀▀▀▀▀▀▀▀        memory: half full, half brave',
          '                         editor: neovim + cursor',
          '                         location: ankara, tr'
        ], 'var(--accent)');
        break;
      case 'sudo':
        if (args[0] === 'coffee') {
          pushRaw(COFFEE, 'var(--accent-2)');
        } else if (args[0] === 'rm') {
          pushOut('nice try. denied.');
        } else {
          pushOut(`[sudo] password for emir: _ · permission denied · only 'sudo coffee' allowed.`);
        }
        break;
      case 'open': {
        const map = { hero: '#hero', terminal: '#terminal', skills: '#skills', projects: '#projects', code: '#code', contact: '#contact' };
        const tgt = map[args[0]];
        if (tgt) { pushOut(`→ navigating to ${tgt}`); setTimeout(() => { document.querySelector(tgt)?.scrollIntoView({ behavior: 'smooth' }); }, 200); }
        else pushOut(`open: unknown target '${args[0] || ''}'. try: hero, skills, projects, code, contact`);
        break;
      }
      case 'theme': {
        const v = args[0];
        const map = { mag:'magenta', magenta:'magenta', cyn:'cyan', cyan:'cyan', vio:'violet', violet:'violet' };
        if (!map[v]) { pushOut(`theme: usage — theme <mag|cyn|vio>`); break; }
        const acc = { magenta:{lead:'#FF006E',second:'#00F0FF',third:'#B026FF'}, cyan:{lead:'#00F0FF',second:'#FF006E',third:'#B026FF'}, violet:{lead:'#B026FF',second:'#00F0FF',third:'#FF006E'} }[map[v]];
        document.documentElement.style.setProperty('--accent', acc.lead);
        document.documentElement.style.setProperty('--accent-2', acc.second);
        document.documentElement.style.setProperty('--accent-3', acc.third);
        pushOut(`theme → ${map[v]} · accent=${acc.lead}`);
        break;
      }
      case 'matrix': {
        pushOut('entering the matrix... ctrl+c / click to exit');
        window.__startMatrix && window.__startMatrix();
        break;
      }
      case 'vim': {
        pushRaw([
          '',
          "~ vim loaded. you're now in NORMAL mode.",
          "~ press :q to quit. press :wq to save and quit.",
          "~ press :q! to force quit. press i for INSERT mode.",
          "~ ...oh wait. this is fake. you can never leave.",
          "~ (just kidding — type 'clear' or refresh)",
          ''
        ], 'var(--accent-3)');
        break;
      }
      case 'exit': {
        pushRaw([
          'logout',
          '',
          '[Process completed — but the browser tab is still open.]',
          "(nice try. you can't escape that easily.)"
        ], 'var(--accent)');
        break;
      }
      case 'cv': {
        if (args[0] === '--download' || args[0] === '-d') {
          pushOut('→ downloading cv.pdf ... (placeholder — drop your CV at assets/cv.pdf)');
          const a = document.createElement('a');
          a.href = 'assets/cv.pdf'; a.download = 'emir-berk-alan-cv.pdf';
          document.body.appendChild(a); a.click(); a.remove();
        } else {
          pushRaw([
            'usage: cv [--download|-d]',
            '  prints a short summary unless --download is passed.',
            '',
            'Emir Berk Alan',
            '  2nd-year Software Engineering · TED University, Ankara',
            '  focus: React Native / full-stack TypeScript / p2p systems',
            '  contact: see `contact` command'
          ]);
        }
        break;
      }
      default:
        pushOut(`${base}: command not found. try 'help'.`);
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(input);
      setInput('');
      setCursorIdx(-1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const next = cursorIdx === -1 ? cmdHistory.length - 1 : Math.max(0, cursorIdx - 1);
      setCursorIdx(next); setInput(cmdHistory[next] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cursorIdx === -1) return;
      const next = cursorIdx + 1;
      if (next >= cmdHistory.length) { setCursorIdx(-1); setInput(''); }
      else { setCursorIdx(next); setInput(cmdHistory[next]); }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.trim();
      const matches = allCommands.filter(c => c.startsWith(partial));
      if (matches.length === 1) setInput(matches[0] + ' ');
      else if (matches.length > 1) pushOut(matches.join('   '));
    } else if (e.key === 'l' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); setHistory([]);
    }
  }

  function focusInput() { inputRef.current?.focus(); }

  return (
    <section id="terminal" className="section" data-screen-label="01 Terminal">
      <div className="label"><span className="num">01</span> <span>Whoami · interactive</span></div>
      <h2 style={{ maxWidth: 820 }}>Talk to it like a shell.<br /><span style={{ color: 'var(--ink-dim)' }}>Type, press ↑ for history, <kbd style={termStyles.kbd}>tab</kbd> to complete, <kbd style={termStyles.kbd}>sudo coffee</kbd> for a treat.</span></h2>

      <div style={termStyles.wrap} onClick={focusInput} className="hoverable">
        {/* traffic light bar */}
        <div style={termStyles.chrome}>
          <div style={{ ...termStyles.light, background: '#FF5F57' }}></div>
          <div style={{ ...termStyles.light, background: '#FEBC2E' }}></div>
          <div style={{ ...termStyles.light, background: '#28C840' }}></div>
          <div style={termStyles.chromeTitle}>— zsh — emir@terminal — 96×34</div>
          <div style={termStyles.chromeBadge}>● REC</div>
        </div>

        <div ref={scrollRef} style={termStyles.body}>
          {history.map((h, i) => {
            if (h.kind === 'cmd') return (
              <div key={i} style={termStyles.line}>
                <span style={{ color: 'var(--accent-2)' }}>{h.prompt}</span>
                <span style={{ marginLeft: 8 }}>{h.text}</span>
              </div>
            );
            if (h.kind === 'out') return <div key={i} style={{ ...termStyles.line, color: 'var(--ink-dim)' }}>{h.text}</div>;
            if (h.kind === 'raw') return (
              <div key={i} style={{ color: h.color || 'var(--ink)', whiteSpace: 'pre' }}>
                {h.lines.map((l, j) => <div key={j} style={termStyles.line}>{l}</div>)}
              </div>
            );
            if (h.kind === 'progressive') return (
              <div key={i} style={{ color: h.color || 'var(--ink)', whiteSpace: 'pre' }}>
                {h.all.slice(0, h.shown).map((l, j) => <div key={j} style={termStyles.line}>{l}</div>)}
              </div>
            );
            return null;
          })}

          {/* active prompt */}
          <div style={termStyles.line}>
            <span style={{ color: 'var(--accent-2)' }}>{prompt}</span>
            <span style={{ marginLeft: 8, position: 'relative', flex: 1 }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                autoFocus
                spellCheck={false}
                style={termStyles.input}
              />
              <span style={{ color: 'var(--accent)' }} className="blink-caret"></span>
            </span>
          </div>
        </div>

        <div style={termStyles.hintBar}>
          <span>hint: try <code>help</code>, <code>neofetch</code>, <code>cat about.txt</code>, <code>sudo coffee</code></span>
          <span style={{ marginLeft: 'auto' }}>↑↓ history · tab complete · ctrl+l clear</span>
        </div>
      </div>
    </section>
  );
}

const termStyles = {
  kbd: { fontFamily: 'var(--mono)', fontSize: '0.7em', padding: '2px 6px', border: '1px solid var(--line-strong)', borderRadius: 4, background: 'rgba(255,255,255,0.04)' },
  wrap: {
    position: 'relative',
    maxWidth: 960,
    border: '1px solid var(--line-strong)',
    background: 'rgba(7,7,11,0.82)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 40px 80px -20px rgba(0,0,0,0.7), 0 0 0 1px rgba(176,38,255,0.08), 0 0 60px -20px var(--accent)',
    overflow: 'hidden'
  },
  chrome: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 14px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
    borderBottom: '1px solid var(--line)'
  },
  light: { width: 12, height: 12, borderRadius: '50%', boxShadow: 'inset 0 0 3px rgba(0,0,0,0.4)' },
  chromeTitle: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-faint)', marginLeft: 12 },
  chromeBadge: { marginLeft: 'auto', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--accent)', letterSpacing: '0.2em' },
  body: {
    padding: '16px 20px',
    minHeight: 400, maxHeight: 520, overflowY: 'auto',
    fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.65,
    color: 'var(--ink)'
  },
  line: { display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', whiteSpace: 'pre-wrap' },
  input: {
    background: 'transparent', border: 'none', outline: 'none',
    color: 'var(--ink)', fontFamily: 'var(--mono)', fontSize: 13,
    width: 'calc(100% - 4px)', caretColor: 'var(--accent)'
  },
  hintBar: {
    display: 'flex', gap: 16, padding: '8px 20px',
    borderTop: '1px solid var(--line)',
    fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink-faint)',
    letterSpacing: '0.1em'
  }
};

Object.assign(window, { Terminal });
