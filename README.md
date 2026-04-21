# emirberk.dev — Portfolio v2

Personal developer portfolio with a cyberpunk / terminal aesthetic.

## Stack

- **React 18** — loaded via CDN, transpiled in-browser with Babel (no build step)
- **WebGL/GLSL** — custom fragment shaders for the animated background (plasma, neon grid, particles)
- **Vanilla JS** — custom cursor, matrix rain overlay, Web Audio FX
- **Formspree** — contact form submissions

## Structure

```
index.html              # entry point, CSS design tokens, TWEAKS config
app.jsx                 # React root, nav scrollspy, konami code
assets/
  shader.js             # WebGL background (3 shader modes)
  cursor.js             # custom cursor with magnetic effect
  sfx.js                # Web Audio click & keypress sounds
  matrix.js             # matrix rain easter egg
components/
  boot.jsx              # BIOS-style boot sequence (plays once)
  hero.jsx              # glitch-decrypt name, typewriter roles
  terminal.jsx          # interactive shell emulator
  motherboard.jsx       # skills section as an isometric PCB
  projects.jsx          # holographic tilt cards + modal
  playground.jsx        # live JS editor with syntax highlighting
  contact.jsx           # transmit form (Formspree)
```

## Running locally

```bash
python3 -m http.server 3000
```

Then open `http://localhost:3000`.

## Easter eggs

- Konami code: `↑ ↑ ↓ ↓ ← → ← → B A`
- Terminal: `sudo coffee`, `matrix`, `vim`, `exit`
