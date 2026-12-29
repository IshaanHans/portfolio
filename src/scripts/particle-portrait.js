// Halftone portrait that gathers from loose dots and gives way under a finger. No dependencies.
//
//   <div class="portrait"><img src="img/portrait-dots.svg" ...><canvas aria-hidden="true"></canvas></div>
//   mount(canvas, { src: 'portrait-dots.bin', img });
//
// The canvas fills the picture's box (position:absolute; inset:0; width:100%; height:100%). Dots land exactly on the
// ones in `img`, wherever CSS puts it, so either can stand in for the other. The image is never needed twice: it is
// made transparent (not hidden, so its alt text stays) only while the canvas is showing the portrait.
//
// Intro: plays if the page is holding the image back (opacity 0). If the image is already showing, the finished portrait
// stays put, the canvas stays empty, and it takes over at the first touch. Reduced motion, no WebGL or a failed download: the image, untouched.
//
// Options: src, img (required) | palette ['#fff', '#a6300f', '#17181c'] (shirt, skin, ink)
//          intro 'auto' | true (always) | false | duration 1800 (ms, last dot included)
//          radius (reach of the push, CSS px; default 13% of the image width, 44 to 90) | onSettle()
// Returns { ready, destroy, setPalette, replay, stats }. ready resolves to 'intro', 'touch' or 'still'.

const VERT = `
attribute vec2 home, from, off; attribute vec3 color; attribute float size, delay;
uniform vec2 view, origin; uniform float scale, time, span; varying vec3 vColor; varying float vR, vA;
void main() {
  float t = clamp((time - delay) / span, 0.0, 1.0), k = 1.0 - pow(1.0 - t, 4.0);
  vec2 p = origin + (home + from * (1.0 - k) + off) * scale;
  gl_Position = vec4(p.x / view.x * 2.0 - 1.0, 1.0 - p.y / view.y * 2.0, 0.0, 1.0);
  vR = size * scale - 0.13; // the trim matches how browsers weigh small round caps
  gl_PointSize = 2.0 * vR + 2.0; vColor = color; vA = min(1.0, t * 6.0);
}`;
const FRAG = `
precision mediump float; varying vec3 vColor; varying float vR, vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * (2.0 * vR + 2.0);
  gl_FragColor = vec4(vColor, 1.0) * (vA * clamp(vR + 0.5 - d, 0.0, 1.0));
}`;

const STIFF = 158, DAMP = 20;           // back home: half a second, a slight overshoot
const PUSH_STIFF = 520, PUSH_DAMP = 40; // under the finger: quick, no overshoot
const WAVE = 1.25;                      // ripple speed, image widths per second

export function decode(buf) {
  const v = new DataView(buf), b = new Uint8Array(buf);
  if (v.getUint32(0) !== 0x48543032) throw new Error('portrait: wrong file');
  const w = v.getUint16(4, true), h = v.getUint16(6, true), n = v.getUint16(8, true), K = b[10] / 10, a = b[11] * Math.PI / 180;
  const [i0, , k0, k1] = [12, 14, 16, 18].map((p) => v.getInt16(p, true)), cols = k1 - k0 + 1, c = Math.cos(a), s = Math.sin(a);
  const count = [0, 0, 0];
  for (let p = 20; p < b.length; p++) if (b[p] < 45) count[(b[p] / 15) | 0]++;
  // Drawn in the image's order: shirt, skin, ink.
  const at = [0, count[0], count[0] + count[1]], home = new Float32Array(n * 2), size = new Float32Array(n), hue = new Uint8Array(n);
  for (let p = 20, cell = 0; p < b.length; p++) {
    const t = b[p];
    if (t > 44) { cell += t - 44; continue; }
    const i = (i0 + ((cell / cols) | 0)) * K, k = (k0 + (cell % cols)) * K, q = (t / 15) | 0, j = at[q]++; cell++;
    home[j * 2] = Math.round((w / 2 + i * c - k * s) * 10) / 10; home[j * 2 + 1] = Math.round((h / 2 + i * s + k * c) * 10) / 10;
    size[j] = (12 + 4 * (t % 15)) / 20; hue[j] = q;
  }
  return { w, h, n, home, size, hue };
}

export function mount(canvas, options) {
  const { src, img, intro = 'auto', duration = 1800, radius, onSettle } = options;
  let palette = options.palette || ['#fff', '#a6300f', '#17181c'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const abort = new AbortController(), on = { passive: true, signal: abort.signal };
  const stats = { frames: 0, running: false };
  let data, gl, paint, recolor, grain, off, vel;
  let frame = 0, last = 0, time = duration, visible = true, dead = false, awake = false, shown = false;
  let W = 0, H = 0, scale = 1, ox = 0, oy = 0, snap = [0, 0, 1], pointer = null, down = null, waves = [];

  const ready = reduced.matches ? Promise.resolve('still') : fetch(src, { signal: abort.signal }).then((r) => {
    if (!r.ok) throw new Error('portrait: ' + r.status);
    return r.arrayBuffer();
  }).then((buf) => {
    if (dead) return 'still';
    const play = intro === true || (intro === 'auto' && getComputedStyle(img).opacity === '0');
    data = decode(buf);
    off = new Float32Array(data.n * 2); vel = new Float32Array(data.n * 2);
    grain = Float32Array.from({ length: data.n }, (_, k) => 0.2 + 1.2 * ((k * 0.61803) % 1));
    listen();
    if (!play) return 'touch'; // WebGL starts at the first touch
    time = 0;
    if (!show()) { time = duration; return 'still'; }
    run();
    return 'intro';
  }).catch((e) => { if (!dead) console.warn(e.message); return 'still'; });

  // Puts the canvas on screen in place of the image. False if WebGL isn't there.
  function show() {
    if (shown) return true;
    if (!gl && !setup()) return false;
    shown = true; measure(); draw(true); img.style.opacity = 0;
    return true;
  }
  function hide() { shown = false; stop(); img.style.opacity = ''; gl && !gl.isContextLost() && gl.clear(gl.COLOR_BUFFER_BIT); }

  function starts() {
    // A loose cloud round each dot's place. The eyes come together first, the shoulders last.
    const { n, home, w, h } = data, a = new Float32Array(n * 5), cx = w * 0.42, cy = h * 0.4;
    measure();
    const x0 = -ox / scale, y0 = -oy / scale, x1 = x0 + W / scale, y1 = y0 + H / scale;
    let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < n; k++) {
      const x = home[k * 2], y = home[k * 2 + 1], ang = rnd() * 6.2832, far = (0.06 + 0.34 * rnd() * rnd()) * w, dx = x - cx, dy = y - cy;
      let fx = Math.cos(ang) * far + dx * 0.2, fy = Math.sin(ang) * far + dy * 0.2;
      // A dot that would start outside the canvas starts nearer home, so the cloud has no cut edge.
      const room = Math.min((fx < 0 ? x - x0 : x1 - x) / Math.abs(fx), (fy < 0 ? y - y0 : y1 - y) / Math.abs(fy));
      if (room > 0 && room < 1) { const f = room * (0.25 + 0.7 * rnd()); fx *= f; fy *= f; }
      a.set([x, y, fx, fy, (Math.min(1, Math.hypot(dx, dy) / h) * 0.75 + rnd() * 0.25) * 0.36 * duration], k * 5);
    }
    return a;
  }

  function setup() {
    gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
    if (!gl) return false;
    let u, moved, hues;
    const build = () => {
      const prog = gl.createProgram();
      for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
        const sh = gl.createShader(type); gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(prog, sh);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      u = Object.fromEntries(['view', 'origin', 'scale', 'time', 'span'].map((k) => [k, gl.getUniformLocation(prog, k)]));
      const buffer = (arr, use, ...attrs) => {
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, use);
        for (const [name, count, type, norm, stride, at] of attrs) {
          const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, count, type, norm, stride, at);
        }
        return b;
      };
      buffer(starts(), gl.STATIC_DRAW, ['home', 2, gl.FLOAT, false, 20, 0], ['from', 2, gl.FLOAT, false, 20, 8], ['delay', 1, gl.FLOAT, false, 20, 16]);
      buffer(data.size, gl.STATIC_DRAW, ['size', 1, gl.FLOAT, false, 0, 0]);
      moved = buffer(off, gl.DYNAMIC_DRAW, ['off', 2, gl.FLOAT, false, 0, 0]);
      hues = buffer(tint(), gl.STATIC_DRAW, ['color', 3, gl.UNSIGNED_BYTE, true, 0, 0]);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      return true;
    };
    if (!build()) { gl = null; return false; }
    recolor = () => { gl.bindBuffer(gl.ARRAY_BUFFER, hues); gl.bufferData(gl.ARRAY_BUFFER, tint(), gl.STATIC_DRAW); };
    paint = (dirty) => {
      if (dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, moved); gl.bufferSubData(gl.ARRAY_BUFFER, 0, off); }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.view, canvas.width, canvas.height); gl.uniform2f(u.origin, snap[0], snap[1]); gl.uniform1f(u.scale, snap[2]);
      gl.uniform1f(u.time, time); gl.uniform1f(u.span, 0.64 * duration);
      gl.drawArrays(gl.POINTS, 0, data.n);
    };
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); hide(); }, { signal: abort.signal });
    canvas.addEventListener('webglcontextrestored', () => { time = duration; off.fill(0); vel.fill(0); awake = false; build(); }, { signal: abort.signal });
    return true;
  }
  function tint() {
    const rgb = palette.map((c) => { const f = c.length === 4 ? c.replace(/\w/g, '$&$&') : c, n = parseInt(f.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
    const out = new Uint8Array(data.n * 3);
    for (let k = 0; k < data.n; k++) out.set(rgb[data.hue[k]], k * 3);
    return out;
  }

  // Where the image sits inside the canvas. Changing the canvas size clears it, so a draw always follows.
  function measure() {
    const c = canvas.getBoundingClientRect(), r = img.getBoundingClientRect();
    if (!c.width || !r.width) return false;
    W = c.width; H = c.height;
    ox = r.left - c.left; oy = r.top - c.top; scale = r.width / data.w;
    // Browsers paint both boxes on whole device pixels, so work from those edges or the dots drift from the image's.
    const real = devicePixelRatio || 1, down = Math.min(1, 2 / real), px = (v) => Math.round(v * real);
    const l = px(r.left), t = px(r.top), pw = Math.round((px(c.right) - px(c.left)) * down), ph = Math.round((px(c.bottom) - px(c.top)) * down);
    // An SVG keeps its shape inside that box, centred.
    const w = px(r.right) - l, h = px(r.bottom) - t, k = Math.min(w / data.w, h / data.h);
    snap = [(l - px(c.left) + (w - k * data.w) / 2) * down, (t - px(c.top) + (h - k * data.h) / 2) * down, k * down];
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    return true;
  }
  function draw(dirty) { if (shown && gl && !gl.isContextLost()) paint(dirty); }

  // Each dot springs to its home plus whatever the pointer adds there, so a pointer at rest lets everything rest too.
  function step(dt) {
    const { n, home, w } = data; let busy = false;
    const live = pointer && pointer.on, R = (radius || Math.max(44, Math.min(90, w * scale * 0.13))) / scale, R2 = R * R;
    let px = 0, py = 0, sx = 0, sy = 0;
    if (live) {
      px = pointer.x; py = pointer.y;
      const l = Math.hypot(pointer.vx, pointer.vy) * 0.05, c = 0.05 * (l > R / 2 ? R / 2 / l : 1), fade = Math.exp(-dt * 14);
      sx = pointer.vx * c; sy = pointer.vy * c; pointer.vx *= fade; pointer.vy *= fade;
      busy = Math.abs(pointer.vx) + Math.abs(pointer.vy) > 4;
    }
    for (const v of waves) { v.r0 = v.r; v.r += WAVE * w * dt; }
    waves = waves.filter((v) => v.r0 < v.max);
    for (let k = 0; k < n; k++) {
      const i = k * 2, j = i + 1, hx = home[i], hy = home[j];
      let tx = 0, ty = 0, st = STIFF, da = DAMP;
      if (live) {
        const dx = hx - px, dy = hy - py, d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = 1 - d / R, e = grain[k], g = f * R * 0.62 / d * e, tw = e - 0.8; // uneven: a scatter, not a clean hole
          tx = (dx - dy * tw) * g + sx * f * e; ty = (dy + dx * tw) * g + sy * f * e; st = PUSH_STIFF; da = PUSH_DAMP;
        }
      }
      for (let q = 0; q < waves.length; q++) {
        const v = waves[q], dx = hx - v.x, dy = hy - v.y, d2 = dx * dx + dy * dy;
        if (d2 >= v.r0 * v.r0 && d2 < v.r * v.r) {
          const d = Math.sqrt(d2) || 1, a = v.kick * grain[k] * (1 - d / v.max) / d;
          if (a > 0) { vel[i] += dx * a; vel[j] += dy * a; }
        }
      }
      let x = off[i], y = off[j], vx = vel[i], vy = vel[j];
      if (x === 0 && y === 0 && vx === 0 && vy === 0 && tx === 0 && ty === 0) continue;
      vx += ((tx - x) * st - vx * da) * dt; vy += ((ty - y) * st - vy * da) * dt; x += vx * dt; y += vy * dt;
      if (Math.abs(vx) + Math.abs(vy) < 1.5 && Math.abs(tx - x) + Math.abs(ty - y) < 0.12) { x = tx; y = ty; vx = vy = 0; } else busy = true;
      off[i] = x; off[j] = y; vel[i] = vx; vel[j] = vy;
    }
    return busy || waves.length > 0;
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min(50, last ? now - last : 16.7), dirty = awake; last = now;
    let moving = false;
    if (time < duration) { time = Math.min(duration, time + dt); if (time < duration) moving = true; else onSettle && onSettle(); }
    if (awake) {
      const steps = Math.max(1, Math.ceil(dt / 9)); let live = false;
      for (let s = 0; s < steps; s++) live = step(dt / steps / 1000);
      awake = live; moving = moving || live;
    }
    draw(dirty); stats.frames++;
    if (moving) run(); else stop();
  }
  function run() { if (!frame && !dead && shown && visible && !document.hidden) { stats.running = true; frame = requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; stats.running = false; }
  function resume() { if (time < duration || awake) run(); }
  function wake() { if (reduced.matches || !show()) return; awake = true; run(); }

  function place(e) {
    if (!shown && !measure()) return;
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - ox) / scale, y = (e.clientY - r.top - oy) / scale, t = e.timeStamp, p = pointer;
    if (p && p.on) {
      const gap = Math.max(8, t - p.t) / 1000;
      if (x !== p.x || y !== p.y) { p.vx = (x - p.x) / gap; p.vy = (y - p.y) / gap; }
      p.x = x; p.y = y; p.t = t;
    } else pointer = { x, y, t, vx: 0, vy: 0, on: true };
  }
  function release() { down = null; if (pointer && pointer.on) { pointer.on = false; wake(); } }

  function listen() {
    canvas.style.touchAction = 'pan-y'; // vertical scrolling stays with the browser
    canvas.style.webkitTapHighlightColor = 'transparent';
    canvas.addEventListener('pointermove', (e) => { place(e); wake(); }, on);
    canvas.addEventListener('pointerdown', (e) => { place(e); down = { x: e.clientX, y: e.clientY, t: e.timeStamp }; wake(); }, on);
    canvas.addEventListener('pointerup', (e) => {
      if (down && e.timeStamp - down.t < 350 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10) {
        place(e); waves.push({ x: pointer.x, y: pointer.y, r: 0, r0: 0, max: data.w * 0.95, kick: data.w * 0.55 });
        if (waves.length > 4) waves.shift();
      }
      down = null; if (e.pointerType !== 'mouse' && pointer) pointer.on = false;
      wake();
    }, on);
    canvas.addEventListener('pointerleave', release, on);
    canvas.addEventListener('pointercancel', release, on); // the browser took the touch to scroll
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : resume()), on);
    reduced.addEventListener('change', () => { if (reduced.matches) { off.fill(0); vel.fill(0); waves = []; awake = false; time = duration; hide(); } }, on);
    const ro = new ResizeObserver(() => { if (shown && measure()) draw(true); }); ro.observe(canvas); ro.observe(img);
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; visible ? resume() : stop(); }); io.observe(canvas);
    abort.signal.addEventListener('abort', () => { ro.disconnect(); io.disconnect(); });
  }

  return {
    ready, stats,
    setPalette(p) { palette = p; if (gl) { recolor(); draw(); } },
    replay() { if (data && !reduced.matches) { time = 0; if (show()) run(); } },
    destroy() { if (dead) return; dead = true; abort.abort(); hide(); },
  };
}
