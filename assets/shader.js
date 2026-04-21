// WebGL plasma / grid / particles shader background
(function(){
  const canvas = document.getElementById('shader-root');
  const ctx = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!ctx) {
    canvas.style.background = 'radial-gradient(ellipse at 30% 20%, #1a0b26 0%, #07070B 60%)';
    return;
  }
  const gl = ctx;
  const isWebGL2 = !!canvas.getContext('webgl2');

  let mode = 'plasma';
  let mouse = [0.5, 0.5];
  let targetMouse = [0.5, 0.5];
  let startTime = performance.now();
  let raf;

  window.addEventListener('mousemove', e => {
    targetMouse[0] = e.clientX / window.innerWidth;
    targetMouse[1] = 1 - e.clientY / window.innerHeight;
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize);

  // vertex shader (fullscreen quad)
  const VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  // ===== PLASMA fragment =====
  const FS_PLASMA = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec2 uMouse;
    uniform vec3 uAccent1;
    uniform vec3 uAccent2;
    uniform vec3 uAccent3;

    // classic hash / noise
    vec2 hash2(vec2 p) {
      p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
      return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p);
      vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(dot(hash2(i+vec2(0,0)), f-vec2(0,0)),
                     dot(hash2(i+vec2(1,0)), f-vec2(1,0)), u.x),
                 mix(dot(hash2(i+vec2(0,1)), f-vec2(0,1)),
                     dot(hash2(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0; float a = 0.5;
      for (int i = 0; i < 5; i++) { v += a*noise(p); p *= 2.0; a *= 0.5; }
      return v;
    }

    void main() {
      vec2 uv = vUv;
      vec2 p = (vUv - 0.5) * vec2(uRes.x/uRes.y, 1.0);

      // cursor gravitational distortion
      vec2 m = (uMouse - 0.5) * vec2(uRes.x/uRes.y, 1.0);
      vec2 d = p - m;
      float dist = length(d);
      p -= normalize(d + 0.0001) * 0.04 / (dist * 6.0 + 0.4);

      float t = uTime * 0.08;
      float n = fbm(p * 1.6 + vec2(t, -t * 0.5));
      float n2 = fbm(p * 3.0 + vec2(-t * 0.8, t * 0.4) + n);
      float n3 = fbm(p * 6.0 + n2 * 2.0);

      float mask1 = smoothstep(0.2, 0.75, n + 0.1);
      float mask2 = smoothstep(0.4, 0.8, n2);
      float mask3 = pow(smoothstep(0.35, 0.9, n3), 2.0);

      vec3 col = vec3(0.027, 0.027, 0.043); // base bg
      col = mix(col, uAccent1 * 0.55, mask1 * 0.55);
      col = mix(col, uAccent3 * 0.6, mask2 * 0.35);
      col = mix(col, uAccent2 * 0.4, mask3 * 0.25);

      // glow near cursor
      float glow = exp(-dist * 8.0) * 0.4;
      col += uAccent1 * glow;

      // vignette
      float v = 1.0 - smoothstep(0.35, 1.1, length(vUv - 0.5) * 1.3);
      col *= 0.35 + v * 0.7;

      // subtle grain
      float grain = fract(sin(dot(vUv * uRes, vec2(12.9898, 78.233))) * 43758.5453);
      col += (grain - 0.5) * 0.025;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // ===== GRID fragment (perspective-warped neon grid) =====
  const FS_GRID = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec2 uMouse;
    uniform vec3 uAccent1;
    uniform vec3 uAccent2;

    void main() {
      vec2 uv = vUv;
      vec2 p = uv - 0.5;
      p.x *= uRes.x / uRes.y;

      // pull mouse into horizon
      float mx = (uMouse.x - 0.5) * 0.3;

      // horizon at y = 0.0
      float horizon = 0.02;
      float yy = p.y + horizon;

      vec3 col = vec3(0.027, 0.027, 0.043);

      // bottom half: floor grid with perspective
      if (yy < 0.0) {
        float z = -1.0 / yy;                          // depth
        float u = (p.x + mx * 0.2) * z * 0.4;
        float v = z * 0.35 + uTime * 0.5;
        float gu = abs(fract(u) - 0.5);
        float gv = abs(fract(v) - 0.5);
        float line = smoothstep(0.48, 0.5, max(gu, gv)) * smoothstep(0.5, 0.48, min(gu, gv) + 0.02);
        float fade = exp(-z * 0.08);
        col += uAccent1 * line * fade * 1.2;

        // thin lines
        float gu2 = smoothstep(0.01, 0.0, abs(fract(u * 4.0) - 0.5));
        col += uAccent2 * gu2 * fade * 0.15;
      } else {
        // top half: sky gradient with stars
        col = mix(vec3(0.02, 0.015, 0.04), vec3(0.08, 0.02, 0.12), smoothstep(0.0, 0.4, yy));
        // distant glow on horizon
        col += uAccent1 * exp(-yy * 20.0) * 0.5;
        // stars
        vec2 sp = floor(vUv * 400.0);
        float s = fract(sin(dot(sp, vec2(12.9898, 78.233))) * 43758.5453);
        if (s > 0.997) col += vec3(1.0) * (s - 0.997) * 300.0;
      }

      // cursor halo
      vec2 mm = uMouse - vUv;
      mm.x *= uRes.x / uRes.y;
      col += uAccent2 * exp(-length(mm) * 6.0) * 0.25;

      // vignette
      col *= 0.4 + (1.0 - smoothstep(0.3, 1.1, length(uv - 0.5) * 1.2)) * 0.7;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // ===== PARTICLES fragment (cheap: simulate dots w/ voronoi-ish) =====
  const FS_PART = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec2 uMouse;
    uniform vec3 uAccent1;
    uniform vec3 uAccent2;
    uniform vec3 uAccent3;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

    void main() {
      vec2 uv = vUv;
      vec2 p = (vUv - 0.5) * vec2(uRes.x/uRes.y, 1.0);

      vec3 col = vec3(0.027, 0.027, 0.043);

      // 3 layers of "particles" at different depths
      for (int layer = 0; layer < 3; layer++) {
        float fl = float(layer);
        float scale = 14.0 + fl * 10.0;
        float speed = 0.05 + fl * 0.04;
        vec2 q = p * scale + vec2(uTime * speed, uTime * speed * 0.5 + fl * 10.0);
        vec2 cell = floor(q);
        vec2 fp = fract(q);
        float h = hash(cell);
        vec2 center = vec2(0.3 + 0.4 * hash(cell + 1.0), 0.3 + 0.4 * hash(cell + 2.0));
        float d = length(fp - center);
        float dot = smoothstep(0.06 - fl*0.015, 0.0, d);
        vec3 c = mix(uAccent1, uAccent2, h);
        if (h > 0.8) c = uAccent3;
        col += c * dot * (0.4 - fl * 0.1);
      }

      // cursor attraction glow
      vec2 mm = (uMouse - 0.5) * vec2(uRes.x/uRes.y, 1.0);
      col += uAccent1 * exp(-length(p - mm) * 4.0) * 0.25;

      // vignette
      col *= 0.4 + (1.0 - smoothstep(0.3, 1.1, length(uv - 0.5) * 1.2)) * 0.7;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(src, type) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('shader compile:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  function linkProg(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(vs, gl.VERTEX_SHADER));
    gl.attachShader(p, compile(fs, gl.FRAGMENT_SHADER));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error('program link:', gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  const progs = {
    plasma: linkProg(VS, FS_PLASMA),
    grid: linkProg(VS, FS_GRID),
    particles: linkProg(VS, FS_PART)
  };

  // fullscreen quad
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);

  function hex(c) {
    c = c.replace('#','');
    return [parseInt(c.slice(0,2),16)/255, parseInt(c.slice(2,4),16)/255, parseInt(c.slice(4,6),16)/255];
  }
  function accentColors() {
    const css = getComputedStyle(document.documentElement);
    return {
      a1: hex((css.getPropertyValue('--accent') || '#FF006E').trim()),
      a2: hex((css.getPropertyValue('--accent-2') || '#00F0FF').trim()),
      a3: hex((css.getPropertyValue('--accent-3') || '#B026FF').trim())
    };
  }

  function render() {
    const now = (performance.now() - startTime) / 1000;
    mouse[0] += (targetMouse[0] - mouse[0]) * 0.06;
    mouse[1] += (targetMouse[1] - mouse[1]) * 0.06;

    if (mode === 'off') {
      gl.clearColor(0.027, 0.027, 0.043, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      raf = requestAnimationFrame(render);
      return;
    }

    const prog = progs[mode] || progs.plasma;
    gl.useProgram(prog);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const { a1, a2, a3 } = accentColors();
    gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), now);
    gl.uniform2f(gl.getUniformLocation(prog, 'uRes'), canvas.width, canvas.height);
    gl.uniform2f(gl.getUniformLocation(prog, 'uMouse'), mouse[0], mouse[1]);
    gl.uniform3fv(gl.getUniformLocation(prog, 'uAccent1'), a1);
    gl.uniform3fv(gl.getUniformLocation(prog, 'uAccent2'), a2);
    gl.uniform3fv(gl.getUniformLocation(prog, 'uAccent3'), a3);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    raf = requestAnimationFrame(render);
  }
  render();

  window.__setShaderMode = (m) => { mode = m; };
})();
