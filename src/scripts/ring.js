// ring.js: tilted cylinder carousel. No dependencies. Markup and styles: src/components/WorkRing.astro.
// mount(root, options) -> { goTo(index), next(), prev(), destroy(), index, mode }
const RAD = Math.PI / 180;
const DEFAULTS = {
  pitch: -14,         // degrees: looking down into the ring
  roll: 0,            // degrees: sideways lean
  perspective: 2.6,   // viewing distance, in ring radii
  fog: 0.72,          // how far side panels fade
  start: 0,           // index of the first front panel
  intro: 38,          // degrees of the one settling turn when first seen; 0 turns it off
  onChange: null,     // ({ index, project, view }) once a new panel is chosen
};

export function mount(root, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const stage = root.querySelector('.ring-stage');
  const track = root.querySelector('.ring-track');
  const panels = [...track.querySelectorAll('.ring-panel')];
  const faces = panels.map((p) => p.querySelector('.ring-face'));
  const nameEl = root.querySelector('[data-ring-link]');
  const viewEl = root.querySelector('[data-ring-view]');
  const live = root.querySelector('.ring-live');
  const n = panels.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let index = Math.min(Math.max(o.start, 0), n - 1);
  let current = null;

  function caption(i) {
    const d = panels[i].dataset;
    if (caption.shown === i) return;
    caption.shown = i;
    if (nameEl) { nameEl.textContent = d.project; nameEl.setAttribute('href', faces[i].getAttribute('href')); }
    if (viewEl) viewEl.textContent = d.credit ? `${d.view}. ${d.credit}` : d.view;
  }
  function commit(i, announce = true) {
    caption(i);
    if (i === commit.last) return;
    commit.last = i;
    const { project, view } = panels[i].dataset;
    if (announce && live) live.textContent = `${project}: ${view}`;
    if (announce) o.onChange?.({ index: i, project, view });
  }

  /* ---------- 3D mode ---------- */
  function ring() {
    const off = new AbortController();
    const on = (el, type, fn, opt) => el.addEventListener(type, fn, { signal: off.signal, ...opt });
    const added = panels.map((p, i) => {
      const back = Object.assign(document.createElement('span'), { className: 'ring-back' });
      const fog = Object.assign(document.createElement('span'), { className: 'ring-fog' });
      p.append(back); faces[i].append(fog);
      // The far side shows the same picture, faded and the right way round, so no text is mirrored.
      const img = faces[i].querySelector('img');
      const paint = () => { if (!img.currentSrc) return; const u = `url("${img.currentSrc}")`; back.style.backgroundImage = u; if ('cutout' in p.dataset) p.style.setProperty('--cut', u); };
      paint(); on(img, 'load', paint); // also fires when <picture> swaps for dark mode
      return { back, fog, shown: -1 };
    });
    // Fetch the lazy pictures once the page itself has loaded, so the ring never arrives empty.
    const warm = () => track.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    document.readyState === 'complete' ? warm() : on(window, 'load', warm);
    const at = new Array(n).fill(0); // each panel's angle on the ring, degrees
    let R = 1, P = 1, lift = 0;
    let angle = 0, velocity = 0, target = 0;     // degrees, degrees per second
    let spring = { w: 11, z: 1 };                // angular frequency, damping ratio
    let frame = 0, last = 0, visible = false, introPending = o.intro > 0;
    root.dataset.mode = 'ring';

    // Panels keep their own widths. Find the radius at which they and the gaps close the circle.
    function measure() {
      const w = panels.map((p) => p.offsetWidth), hs = panels.map((p) => p.offsetHeight), h = Math.max(...hs);
      const gap = parseFloat(getComputedStyle(root.querySelector('.ring-track')).columnGap) || 16;
      const sweep = (r) => w.reduce((s, x) => s + 2 * Math.atan(x / 2 / r) + gap / r, 0);
      let lo = 20, hi = 20000;
      for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; sweep(m) > 2 * Math.PI ? (lo = m) : (hi = m); }
      R = hi;
      let a = 0;
      w.forEach((x, i) => {
        const half = Math.atan(x / 2 / R) / RAD + gap / R / 2 / RAD;
        if (i) a += half;
        at[i] = a;
        a += half;
        panels[i].style.transform = `translate(-50%, -50%) translateY(${(h - hs[i]) / 2}px) rotateY(${at[i]}deg) translateZ(${R}px)`;
      });
      P = R * o.perspective;
      const sin = Math.sin(-o.pitch * RAD), cos = Math.cos(o.pitch * RAD);
      const scale = (z) => P / (P - z);
      const front = scale(R * cos - R), back = scale(-R * cos - R);
      const bottom = (R * sin + (h / 2) * cos) * front, top = (-R * sin - (h / 2) * cos) * back;
      const frontTop = (R * sin - (h / 2) * cos) * front;
      lift = -(bottom + Math.min(top, frontTop)) / 2; // centre the whole ring in the stage
      stage.style.perspective = `${P}px`;
      stage.style.perspectiveOrigin = `50% calc(50% + ${lift}px)`;
    }

    function draw() {
      track.style.transform = `translate3d(0, ${lift}px, ${-R}px) rotateZ(${o.roll}deg) rotateX(${o.pitch}deg) rotateY(${-angle}deg)`;
      for (let i = 0; i < n; i++) {
        const c = Math.cos((at[i] - angle) * RAD);
        const f = c < -0.2 ? added[i].shown : Math.round(Math.min(1, (1 - c) * 1.15) * o.fog * 50) / 50;
        if (f !== added[i].shown) { added[i].shown = f; added[i].fog.style.opacity = f; }
      }
    }
    // Which angle on the ring sits under a finger `x` px from the centre. Used so the exact spot
    // that was grabbed stays under the finger; past 60 degrees from the front it carries on evenly.
    const screenX = (deg) => (R * Math.sin(deg * RAD) * P) / (P + R * (1 - Math.cos(deg * RAD) * Math.cos(o.pitch * RAD)));
    function grip(x) {
      const a = Math.abs(x), edge = screenX(60);
      if (a >= edge) return Math.sign(x) * (60 + (a - edge) / (R * RAD));
      let lo = 0, hi = 60;
      for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; screenX(m) < a ? (lo = m) : (hi = m); }
      return Math.sign(x) * lo;
    }
    const near = (deg, to) => to + 360 * Math.round((deg - to) / 360); // the copy of `to` closest to deg
    function nearest(deg) {
      let best = 0, gap = Infinity;
      for (let i = 0; i < n; i++) { const g = Math.abs(near(deg, at[i]) - deg); if (g < gap) { gap = g; best = i; } }
      return best;
    }

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      // Exact step of a damped spring, so it behaves the same at 60 and 120Hz.
      const { w, z } = spring, x = angle - target;
      if (z < 1) {
        const wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt);
        const b = (velocity + z * w * x) / wd;
        angle = target + e * (x * c + b * s);
        velocity = e * ((b * wd - z * w * x) * c - (x * wd + z * w * b) * s);
      } else {
        const b = velocity + w * x, e = Math.exp(-w * dt);
        angle = target + (x + b * dt) * e;
        velocity = (b - w * (x + b * dt)) * e;
      }
      if (Math.abs(angle - target) < 0.03 && Math.abs(velocity) < 0.6) return rest();
      draw();
      frame = requestAnimationFrame(tick);
    }
    function rest() { cancelAnimationFrame(frame); frame = 0; velocity = 0; angle = target = at[index]; draw(); }
    function run() {
      if (!visible) return rest();
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }
    function hold() { cancelAnimationFrame(frame); frame = 0; introPending = false; }

    function select(i, w = 11, z = 1, deg = near(angle, at[i])) {
      introPending = false;
      index = i; target = deg; spring = { w, z };
      expose(); commit(i); run();
    }
    // Only the front panel is exposed. Panel links are never tab stops: the caption link is.
    function expose() { panels.forEach((p, i) => { p.toggleAttribute('data-front', i === index); i === index ? p.removeAttribute('aria-hidden') : p.setAttribute('aria-hidden', 'true'); }); }

    /* gesture */
    let g = null, swallowClick = false;
    on(stage, 'pointerdown', (e) => {
      if (g || !e.isPrimary || e.button) return;
      swallowClick = false;
      if (e.pointerType === 'touch' && (e.clientX < 20 || e.clientX > innerWidth - 20)) return; // the phone's own back swipe
      const spinning = frame !== 0;
      const caught = spinning && Math.abs(velocity) > 25;
      if (swipe) { clearTimeout(swipe.timer); swipe = null; }
      hold(); // a finger on the ring stops it where it is
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, from: angle, locked: false, caught, spinning, moves: [] };
      if (e.pointerType === 'mouse') { e.preventDefault(); root.focus({ preventScroll: true }); }
    });
    on(window, 'pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      if (!g.locked) {
        const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y);
        if (Math.max(dx, dy) < 6) return;
        if (e.pointerType !== 'mouse' && dy > dx) return release(true); // a page scroll: leave it to the browser
        g.locked = true;
        const r = stage.getBoundingClientRect();
        g.mid = r.left + r.width / 2; g.at = grip(e.clientX - g.mid); // start from here, so there is no jump
        stage.setPointerCapture(e.pointerId); stage.dataset.dragging = '';
      }
      angle = g.from + g.at - grip(e.clientX - g.mid);
      g.moves.push({ t: e.timeStamp, a: angle });
      if (g.moves.length > 8) g.moves.shift();
      if (!g.draw) g.draw = requestAnimationFrame(() => { if (g) g.draw = 0; draw(); caption(nearest(angle)); });
    });
    on(window, 'pointerup', (e) => { if (g && e.pointerId === g.id) release(false, e.timeStamp); });
    on(window, 'pointercancel', (e) => { if (g && e.pointerId === g.id) release(true); });

    /* trackpad: a sideways two-finger swipe turns the ring; up and down always scrolls the page */
    let swipe = null;
    on(stage, 'wheel', (e) => {
      if (g || e.ctrlKey) return; // ctrlKey is a pinch
      const unit = e.deltaMode === 1 ? 16 : 1, dx = e.deltaX * unit, dy = e.deltaY * unit;
      if (!swipe || e.timeStamp - swipe.t > 160) swipe = { x: 0, y: 0, turned: 0, peak: 0, low: 0, on: false, done: false };
      const s = swipe;
      s.t = e.timeStamp; s.x += Math.abs(dx); s.y += Math.abs(dy);
      if (!s.on) {
        if (s.x <= s.y * 1.2) return; // a page scroll: leave it to the browser
        s.on = true; hold(); velocity = 0; s.from = index;
      }
      e.preventDefault(); // also stops the browser going back a page
      const size = Math.abs(dx);
      if (s.done) { // the trackpad's own glide is still arriving; only a fresh swipe counts
        s.low = Math.min(s.low, size);
        if (size < s.low * 2 + 6) return;
        Object.assign(s, { done: false, peak: 0, turned: 0, from: index }); hold(); velocity = 0;
      }
      s.peak = Math.max(s.peak, size);
      const turn = Math.max(-40, Math.min(40, dx / (R * RAD)));
      angle += turn; s.turned += turn;
      if (!s.draw) s.draw = requestAnimationFrame(() => { s.draw = 0; if (!s.done) { draw(); caption(nearest(angle)); } });
      clearTimeout(s.timer);
      if (s.peak > 20 && size < s.peak * 0.2) land(s, size); else s.timer = setTimeout(land, 110, s, 0);
    }, { passive: false });
    function land(s, size) {
      clearTimeout(s.timer); s.done = true; s.low = size;
      if (g || !stage.isConnected || off.signal.aborted) return;
      let i = nearest(angle);
      if (i === s.from && Math.abs(s.turned) > 5) i = (i + Math.sign(s.turned) + n) % n; // even a short swipe moves on one
      select(i, 11, 1);
    }

    function release(cancelled, now = 0) {
      const { locked, caught, spinning, moves, draw: pending } = g;
      cancelAnimationFrame(pending); g = null; delete stage.dataset.dragging;
      swallowClick = !cancelled && (locked || caught);
      velocity = 0;
      const end = moves[moves.length - 1];
      if (!cancelled && locked && moves.length > 1 && now - end.t < 50) {
        const before = moves[moves.length - 2];
        const first = moves.find((m) => end.t - m.t <= 60) ?? before;
        const v = (a, b) => (b.a - a.a) / Math.max(b.t - a.t, 4) * 1000;
        const recent = v(first === end ? before : first, end), lastV = v(before, end);
        velocity = recent * lastV < 0 ? lastV : recent; // a flick back wins
        velocity = Math.max(-1100, Math.min(1100, velocity));
      }
      if (!locked && !spinning) return; // a plain tap or a page scroll on a still ring: nothing moved
      const coast = angle + Math.max(-150, Math.min(150, velocity * 0.24)); // where it would drift to
      let i = nearest(coast);
      // A clear flick always turns at least one panel, even a short one.
      if (i === index && Math.abs(velocity) > 60 && Math.abs(coast - near(angle, at[index])) > 4 && Math.sign(velocity) === Math.sign(angle - near(angle, at[index]))) i = (i + Math.sign(velocity) + n) % n;
      Math.abs(velocity) > 40 ? select(i, 7.5, 0.86, near(coast, at[i])) : select(i, 13, 1);
    }

    on(stage, 'click', (e) => {
      const panel = e.target.closest?.('.ring-panel');
      if (swallowClick) { swallowClick = false; e.preventDefault(); e.stopPropagation(); return; }
      if (!panel) return;
      const i = panels.indexOf(panel);
      if (i !== index) { e.preventDefault(); select(i); } // the front one follows its link
    }, { capture: true });
    on(stage, 'dragstart', (e) => e.preventDefault());
    on(root, 'keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) { e.preventDefault(); select((index + step + n) % n, 17); }
    });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) { if (frame) rest(); return; }
      if (introPending && e.intersectionRatio >= 0.5) { introPending = false; target = at[index]; spring = { w: 4.2, z: 1 }; run(); }
    }, { threshold: [0, 0.5] });
    const ro = new ResizeObserver(() => { hold0(); });
    let width = 0;
    function hold0() { // re-measure on real size changes only
      if (stage.offsetWidth === width) return;
      const first = !width; width = stage.offsetWidth;
      measure();
      if (first && introPending) { target = at[index]; angle = target - o.intro; draw(); } else rest();
    }
    faces.forEach((f) => { f.tabIndex = -1; });
    root.tabIndex = -1;
    expose(); hold0(); commit(index, false);
    ro.observe(stage); io.observe(stage);

    return {
      goTo: (i) => select(((i % n) + n) % n),
      step: (d) => select((index + d + n) % n),
      stop() {
        off.abort(); io.disconnect(); ro.disconnect(); cancelAnimationFrame(frame); if (g) cancelAnimationFrame(g.draw);
        delete root.dataset.mode; root.removeAttribute('tabindex'); delete stage.dataset.dragging;
        track.style.transform = stage.style.perspective = stage.style.perspectiveOrigin = '';
        panels.forEach((p, i) => { p.style.transform = ''; p.style.removeProperty('--cut'); p.removeAttribute('aria-hidden'); p.removeAttribute('data-front'); faces[i].removeAttribute('tabindex'); added[i].back.remove(); added[i].fog.remove(); });
      },
    };
  }

  /* ---------- Row mode (reduced motion) ---------- */
  function row() {
    root.dataset.mode = 'row';
    const off = new AbortController();
    let frame = 0, settle = 0, chosen = -1;
    const left = (p) => p.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft);
    const show = (i, announce) => { index = i; commit(i, announce); };
    const goTo = (i) => { i = ((i % n) + n) % n; chosen = i; track.scrollTo({ left: left(panels[i]), behavior: 'auto' }); show(i, true); };
    track.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        if (chosen >= 0) return; // the last panels can't reach the left edge, so keep what was asked for
        let best = 0; panels.forEach((p, i) => { if (Math.abs(left(p) - track.scrollLeft) < Math.abs(left(panels[best]) - track.scrollLeft)) best = i; });
        index = best; caption(best);
      });
      clearTimeout(settle); settle = setTimeout(() => { chosen < 0 ? commit(index) : (chosen = -1); }, 160);
    }, { signal: off.signal, passive: true });
    show(index, false);
    if (index) goTo(index);
    return { goTo, step: (d) => goTo(index + d), stop() { off.abort(); cancelAnimationFrame(frame); clearTimeout(settle); delete root.dataset.mode; } };
  }

  const start = () => { current?.stop(); caption.shown = -1; current = reduce.matches ? row() : ring(); };
  const buttons = new AbortController();
  root.querySelector('[data-ring-prev]')?.addEventListener('click', () => current.step(-1), { signal: buttons.signal });
  root.querySelector('[data-ring-next]')?.addEventListener('click', () => current.step(1), { signal: buttons.signal });
  reduce.addEventListener('change', start, { signal: buttons.signal });
  start();

  return {
    goTo: (i) => current.goTo(i), next: () => current.step(1), prev: () => current.step(-1),
    get index() { return index; }, get mode() { return root.dataset.mode; },
    destroy() { buttons.abort(); current?.stop(); current = null; },
  };
}
