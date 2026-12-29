// ring.js: a carousel of equal cards on a ring, seen straight on. No dependencies. Markup and styles: src/components/WorkRing.astro.
// mount(root, options) -> { goTo(index), next(), prev(), destroy(), index, mode }
const RAD = Math.PI / 180;
const DEFAULTS = {
  perspective: 2.38,  // viewing distance, in ring radii. With this the side cards end at the page's margins
  fog: 0.4,           // how far side cards fade
  start: 0,           // index of the first front card
  intro: 24,          // degrees of the one settling turn when first seen; 0 turns it off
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
  let index = reduce.matches ? 0 : o.start; // a plain row starts at its beginning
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
    const fogs = faces.map((f) => {
      const el = Object.assign(document.createElement('span'), { className: 'ring-fog' });
      f.append(el);
      return { el, shown: -1 };
    });
    // Fetch the lazy pictures once the page itself has loaded, so the ring never arrives empty. Hidden ones are left alone.
    const warm = () => track.querySelectorAll('img').forEach((i) => { if (i.offsetWidth) i.loading = 'eager'; });
    document.readyState === 'complete' ? warm() : on(window, 'load', warm);
    // The ring has two places for every card, on opposite sides. A card stands at whichever one faces the front,
    // and moves to the other while it is edge-on and out of sight. So a few cards make a wide ring with gentle turns.
    const step = 180 / n;
    const at = panels.map((_, i) => i * step); // each card's first place, degrees
    const side = new Array(n).fill(null);
    let W = 1, R = 1, P = 1; // card width, ring radius, viewing distance
    const px = (deg) => Math.abs(deg) * R * RAD; // how far a turn moves the front card, so a swipe feels the same on any size of ring
    let angle = 0, velocity = 0, target = 0;     // degrees, degrees per second
    let spring = { w: 11, z: 1 };                // angular frequency, damping ratio
    let frame = 0, last = 0, visible = false, introPending = o.intro > 0;
    root.dataset.mode = 'ring';

    function measure() {
      const h = panels[0].offsetHeight, gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      W = panels[0].offsetWidth;
      R = (W + gap) / 2 / Math.tan(step / 2 * RAD);
      P = R * o.perspective;
      stage.style.perspective = `${P}px`;
      // Whole pixels, so the front card stays sharp
      const snap = (size, room) => Math.round((room - size) / 2) - room / 2;
      track.style.translate = `${snap(W, stage.offsetWidth) + W / 2}px ${snap(h, stage.offsetHeight) + h / 2}px`;
      side.fill(null);
    }

    function draw() {
      track.style.transform = `translateZ(${-R}px) rotateY(${-angle}deg)`;
      for (let i = 0; i < n; i++) {
        const k = Math.round((angle - at[i]) / 180);
        if (k !== side[i]) { side[i] = k; panels[i].style.transform = `translate(-50%, -50%) rotateY(${at[i] + 180 * k}deg) translateZ(${R}px)`; }
        const c = Math.cos((at[i] - angle) * RAD);
        const f = Math.round(Math.min(1, (1 - Math.abs(c)) * 1.15) * o.fog * 50) / 50;
        if (f !== fogs[i].shown) { fogs[i].shown = f; fogs[i].el.style.opacity = f; }
      }
    }
    // Where a spot on the front card shows on screen, in px from the centre: `u` px along the card, the card turned by `deg`.
    const across = (deg, u) => {
      const s = Math.sin(deg * RAD), c = Math.cos(deg * RAD);
      return (R * s + u * c) * P / (P + R - R * c + u * s);
    };
    // The turn that puts that spot under a finger at `x`, so what was grabbed stays put. Past 45 degrees it carries on evenly.
    function grip(x, u) {
      const dir = x < across(0, u) ? -1 : 1, edge = across(dir * 45, u);
      if ((x - edge) * dir >= 0) return dir * 45 + (x - edge) / (R * RAD);
      let lo = -45, hi = 45;
      for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; across(m, u) < x ? (lo = m) : (hi = m); }
      return lo;
    }
    const near = (deg, to) => to + 180 * Math.round((deg - to) / 180); // the place of a card closest to deg
    const nearest = (deg) => ((Math.round(deg / step) % n) + n) % n;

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
      if (px(angle - target) < 0.2 && px(velocity) < 4) return rest();
      draw();
      frame = requestAnimationFrame(tick);
    }
    function rest() { cancelAnimationFrame(frame); frame = 0; velocity = 0; angle = target = near(angle, at[index]); draw(); }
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
        g.mid = r.left + r.width / 2;
        const x = e.clientX - g.mid, i = nearest(angle), t = (near(angle, at[i]) - angle) * RAD, s = Math.sin(t), c = Math.cos(t);
        g.u = Math.max(-W / 2, Math.min(W / 2, (R * s * P - x * (P + R - R * c)) / (x * s - c * P))); // how far along the front card the finger is
        g.at = grip(x, g.u); // start from here, so there is no jump
        stage.setPointerCapture(e.pointerId); stage.dataset.dragging = '';
      }
      angle = g.from + g.at - grip(e.clientX - g.mid, g.u);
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
      if (i === s.from && px(s.turned) > 24) i = (i + Math.sign(s.turned) + n) % n; // even a short swipe moves on one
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
      if (i === index && px(velocity) > 240 && px(coast - near(angle, at[index])) > 16 && Math.sign(velocity) === Math.sign(angle - near(angle, at[index]))) i = (i + Math.sign(velocity) + n) % n;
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
    let width = '';
    function hold0() { // re-measure on real size changes only
      const size = `${stage.offsetWidth} ${panels[0].offsetWidth}`;
      if (size === width) return;
      const first = !width; width = size;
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
        track.style.transform = track.style.translate = stage.style.perspective = '';
        panels.forEach((p, i) => { p.style.transform = ''; p.removeAttribute('aria-hidden'); p.removeAttribute('data-front'); faces[i].removeAttribute('tabindex'); fogs[i].el.remove(); });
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
