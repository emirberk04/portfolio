// Custom cursor: ring follows with lag, dot follows exactly, grows on hover targets
// Plus magnetic attraction for .magnetic elements
(function(){
  const ring = document.getElementById('cursor-ring');
  const dot = document.getElementById('cursor-dot');
  if (!ring || !dot) return;

  let x = window.innerWidth/2, y = window.innerHeight/2;
  let rx = x, ry = y;
  let targetOnEl = null;

  window.addEventListener('mousemove', e => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%)`;

    // detect hoverable
    const el = document.elementFromPoint(x, y);
    const hover = el && el.closest('a,button,.hoverable,input,textarea,select,[data-hover]');
    if (hover) ring.classList.add('hover'); else ring.classList.remove('hover');

    // magnetic
    const mag = el && el.closest('.magnetic');
    if (mag !== targetOnEl) {
      if (targetOnEl) targetOnEl.style.transform = '';
      targetOnEl = mag;
    }
    if (mag) {
      const r = mag.getBoundingClientRect();
      const cx = r.left + r.width/2, cy = r.top + r.height/2;
      const dx = x - cx, dy = y - cy;
      mag.style.transform = `translate(${dx*0.22}px, ${dy*0.22}px)`;
    }
  });

  window.addEventListener('mouseleave', () => {
    ring.classList.add('hidden'); dot.classList.add('hidden');
  });
  window.addEventListener('mouseenter', () => {
    ring.classList.remove('hidden'); dot.classList.remove('hidden');
  });

  function tick() {
    rx += (x - rx) * 0.18;
    ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(tick);
  }
  tick();
})();
