// Audio FX — CRT click + mechanical keyboard sounds via WebAudio (no assets needed)
(function(){
  let enabled = false;
  let ac = null;

  function ctx() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function click() {
    if (!enabled) return;
    const a = ctx();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'square';
    o.frequency.value = 1800 + Math.random() * 400;
    g.gain.value = 0.0;
    o.connect(g).connect(a.destination);
    const now = a.currentTime;
    g.gain.setValueAtTime(0.0, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    o.start(now); o.stop(now + 0.05);
  }

  function key() {
    if (!enabled) return;
    const a = ctx();
    // noise burst for mechanical "thock"
    const buf = a.createBuffer(1, a.sampleRate * 0.04, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i/d.length, 3);
    }
    const src = a.createBufferSource(); src.buffer = buf;
    const bp = a.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.value = 1400 + Math.random() * 600;
    bp.Q.value = 4;
    const g = a.createGain(); g.gain.value = 0.12;
    src.connect(bp).connect(g).connect(a.destination);
    src.start();
  }

  window.__sfx = {
    click, key,
    set enabled(v) { enabled = v; },
    get enabled() { return enabled; }
  };

  // Wire up globally: buttons click, terminal input keys
  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .hoverable')) click();
  });
  document.addEventListener('keydown', (e) => {
    if (!enabled) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) key();
  });
})();
