// Matrix rain overlay — triggered by `matrix` terminal command
(function(){
  let canvas, ctx, raf, running = false;
  const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789{}[]()<>/\\|=+-*_$#@!?';
  let drops = [];

  function start() {
    if (running) return;
    running = true;
    canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,0.9);cursor:crosshair';
    canvas.width = innerWidth; canvas.height = innerHeight;
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    const fs = 16;
    const cols = Math.ceil(innerWidth / fs);
    drops = Array(cols).fill(0).map(() => Math.random() * -50);
    function stop() { running = false; cancelAnimationFrame(raf); canvas.remove(); window.removeEventListener('keydown', onK); canvas.removeEventListener('click', stop); }
    function onK(e) { if (e.key === 'Escape' || (e.ctrlKey && e.key === 'c')) stop(); }
    window.addEventListener('keydown', onK);
    canvas.addEventListener('click', stop);
    function draw() {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.font = fs + 'px monospace';
      const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF006E';
      for (let i = 0; i < drops.length; i++) {
        const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * fs; const y = drops[i] * fs;
        ctx.fillStyle = Math.random() > 0.98 ? '#fff' : acc;
        ctx.fillText(ch, x, y);
        drops[i] = y > canvas.height && Math.random() > 0.975 ? 0 : drops[i] + 1;
      }
      raf = requestAnimationFrame(draw);
    }
    draw();
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:9999;font-family:monospace;font-size:11px;color:#fff;letter-spacing:0.22em;text-transform:uppercase;background:rgba(0,0,0,0.6);padding:6px 12px;border:1px solid rgba(255,255,255,0.2);pointer-events:none';
    overlay.textContent = '● matrix · click / esc to exit';
    canvas.parentNode.appendChild(overlay);
    canvas.addEventListener('click', () => overlay.remove(), { once: true });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') overlay.remove(); }, { once: true });
  }
  window.__startMatrix = start;
})();
