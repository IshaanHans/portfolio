// pidog.js: the robot wakes up once when it is scrolled to, and two of its labels become buttons.
// It is one photo. While something moves, clipped copies of it stand in: the body, with the raised arm and the head on top.
// The moves copy the team's demo video: the head snaps to an angle in about a third of a second, holds, then settles.
// The raised paw does a handshake, one of the actions in the project's README. A click or tap on the robot gets another.
import { replayButton } from './replay.js';

const SVG = 'http://www.w3.org/2000/svg', W = 999, H = 1197; // the photo's own size; every point below is measured on it
const HEAD = [[480, 0], [730, 0], [730, 108], [830, 108], [862, 262], [846, 266], [806, 291], [738, 291], [724, 268], [702, 271], [533, 389], [505, 372], [462, 250], [462, 210]];
const PIVOT = [630, 330];
const ARM = [[606, 868], [628, 880], [660, 868], [684, 859], [702, 850], [716, 836], [795, 829], [800, 835], [850, 830], [872, 822], [884, 806], [999, 800], [999, 900], [908, 892], [880, 895], [850, 906], [838, 914], [806, 942], [744, 972], [694, 994], [596, 1024], [556, 1008], [544, 972], [545, 930], [562, 890]];
const ELBOW = [622, 905];
const PLATE = '706,629 850,545 898,617 776,711'; // the metal round the lights, so no glow spills past it
const LED = { from: [772.5, 651], to: [868, 586], count: 11 };
// The colours and moods in the project's README.
const MOODS = [
  ['Happy replies turn them green.', '#1fd65f'], ['Excited replies turn them yellow.', '#ffd21a'], ['Curious replies turn them cyan.', '#19dcf0'],
  ['Sad replies turn them blue.', '#3d7bff'], ['Warnings turn them red.', '#ff3b30'], ['Neutral replies turn them pink.', '#ff6fc0'],
];
const SERVO = 'cubic-bezier(0.77, 0, 0.175, 1)', OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --ease-in-out and --ease-out
const pc = ([x, y]) => `${((x / W) * 100).toFixed(2)}% ${((y / H) * 100).toFixed(2)}%`;
const svg = (tag, attrs, parent) => { const e = document.createElementNS(SVG, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

export function mount(kit) {
  const img = kit.querySelector('img'), labels = kit.querySelector('ul');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let rig = null, busy = 0;

  /* The moving copies */
  // They are made once, as soon as the photo loads, and wait behind it almost invisible. So they are always ready to show,
  // and starting or ending a move is only a swap (.kit.moving in global.css), never a blank frame.
  // The painted parts are trimmed to the photo's own outline, or slivers of them flash up around the elbow.
  const trim = (e) => { e.style.mask = `url("${img.currentSrc}") 0 0 / 100% 100% no-repeat`; };
  function prepare() {
    if (rig) { rig.photos.forEach((e) => { e.src = img.currentSrc; }); trim(rig.under); return; } // another size was picked for a new window size
    img.decoding = 'sync';
    const layer = (clip) => Object.assign(document.createElement('img'), { decoding: 'sync', src: img.currentSrc, alt: '', className: 'kit-layer', style: `clip-path:${clip}` });
    const body = layer(`polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${[HEAD, ARM].map((p) => [...p, p[0]].map(pc).join(', ')).join(', 0 0, ')}, 0 0)`);
    const head = layer(`polygon(${HEAD.map(pc).join(', ')})`);
    head.style.transformOrigin = pc(PIVOT);
    const arm = layer(`polygon(${ARM.map(pc).join(', ')})`);
    arm.style.transformOrigin = pc(ELBOW);
    // Dark parts that show in the gap when the head lifts off its neck.
    const under = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'kit-layer' });
    svg('path', { d: 'M560 372 700 262 800 262 790 300 700 345 575 392Z', fill: '#0c0d10' }, under);
    // The far leg and the elbow plate, where the raised arm hides them in the photo.
    svg('path', { d: 'M800 834 838 826 852 842 804 850Z', fill: '#1c1d22' }, under);
    const metal = svg('linearGradient', { id: 'leg-metal', x1: 0, y1: 0, x2: 0.35, y2: 1 }, under);
    [[0, '#9a9ea5'], [0.45, '#c3c7cc'], [1, '#dcdfe2']].forEach(([offset, c]) => svg('stop', { offset, 'stop-color': c }, metal));
    svg('path', { d: 'M842 828 876 818 910 895 846 920Q836 878 842 828Z', fill: 'url(#leg-metal)' }, under);
    svg('path', { d: 'M598 846 692 838 690 872Q664 912 612 912 590 896 598 846Z', fill: '#aeb2b7' }, under);
    const all = Object.assign(document.createElement('div'), { className: 'kit-rig' });
    trim(under);
    all.append(under, body, arm, head);
    img.after(all);
    rig = { body, head, arm, under, photos: [body, arm, head] };
  }
  function build() { if (rig) kit.classList.add('moving'); return rig; }
  function clear() {
    if (!rig) return;
    kit.classList.remove('moving');
    [rig.body, rig.head, rig.arm, rig.under].forEach((e) => { e.getAnimations().forEach((a) => a.cancel()); e.style.transform = ''; });
  }
  const rest = () => { if (!busy && !shaking) clear(); };
  const turn = (deg) => ({ transform: `rotate(${deg}deg)` });
  async function move(frames, duration, el = rig?.head) { if (!el) return; busy++; await el.animate(frames, { duration, easing: 'linear', fill: 'both' }).finished.catch(() => {}); busy--; }

  /* The chest lights: covers over the photo's own lit strip, so they can be off or another colour */
  const lights = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'kit-lights', 'aria-hidden': 'true' });
  svg('filter', { id: 'led-soft', x: '-50%', y: '-50%', width: '200%', height: '200%' }, lights).append(svg('feGaussianBlur', { stdDeviation: 5 }));
  svg('clipPath', { id: 'led-plate' }, lights).append(svg('polygon', { points: PLATE }));
  const plate = svg('g', { 'clip-path': 'url(#led-plate)' }, lights);
  const angle = (Math.atan2(LED.to[1] - LED.from[1], LED.to[0] - LED.from[0]) * 180) / Math.PI;
  const cells = Array.from({ length: LED.count }, (_, i) => {
    const t = i / (LED.count - 1), x = LED.from[0] + (LED.to[0] - LED.from[0]) * t, y = LED.from[1] + (LED.to[1] - LED.from[1]) * t;
    const g = svg('g', { transform: `translate(${x} ${y}) rotate(${angle})` }, plate);
    svg('rect', { x: -9, y: -22, width: 18, height: 44, fill: '#a9abb4', filter: 'url(#led-soft)' }, g);
    const glow = svg('rect', { x: -8, y: -18, width: 16, height: 36, fill: 'none', filter: 'url(#led-soft)', opacity: 0.75 }, g);
    return { g, glow };
  });
  // Strip and lamps go on top of every glow, so no cell covers its neighbour.
  cells.forEach((c) => {
    const g = svg('g', { transform: c.g.getAttribute('transform') }, plate);
    c.strip = svg('rect', { x: -6.2, y: -10.5, width: 12.4, height: 21 }, g);
    c.lamp = svg('rect', { x: -4.4, y: -9.5, width: 8.8, height: 19, rx: 4 }, g);
    c.parts = [c.g, g];
  });
  labels.before(lights);
  const cover = (on) => { lights.style.display = on ? '' : 'none'; };
  const mix = (hex, other, share) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - share) + other * share))})`;
  function paint(colour) {
    cells.forEach((c) => {
      c.parts.forEach((p) => { p.getAnimations().forEach((a) => a.cancel()); });
      c.glow.setAttribute('fill', colour || 'none');
      c.strip.setAttribute('fill', colour ? mix(colour, 0, 0.45) : '#24262c');
      c.lamp.setAttribute('fill', colour ? mix(colour, 255, 0.72) : '#4a4d56');
    });
    cover(true);
  }

  paint(null); cover(false); // off, and out of sight until it is needed

  /* Two labels that do something */
  function button(item, act) {
    const b = item.querySelector('b'), btn = Object.assign(document.createElement('button'), { type: 'button', textContent: b.textContent });
    b.replaceChildren(btn);
    btn.addEventListener('click', act);
  }
  const lit = labels.querySelector('.lit'), said = document.createElement('span');
  said.setAttribute('aria-live', 'polite');
  said.append(...[...lit.childNodes].filter((c) => c.nodeType === 3));
  lit.append(said);
  const usual = said.textContent;
  let mood = -1;
  button(lit, () => {
    finish();
    mood = (mood + 1) % MOODS.length;
    said.textContent = ` ${MOODS[mood][0]}`;
    paint(MOODS[mood][1]);
    if (!still.matches) cells.forEach((c, i) => c.parts.forEach((p) => p.animate({ opacity: [0.25, 1] }, { duration: 260, delay: i * 18, easing: OUT, fill: 'backwards' })));
  });
  let backing = false;
  if (!still.matches) button(labels.querySelector('.eyes'), async () => {
    if (backing) return;
    finish(); backing = true;
    for (let i = 0; i < 3; i++) {
      const ring = svg('circle', { cx: 692, cy: 58, r: 118, class: 'kit-ping' }, pings);
      ring.animate([{ transform: 'scale(0.24)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 620, delay: i * 130, easing: OUT, fill: 'both' }).finished.then(() => ring.remove(), () => ring.remove());
    }
    if (build()) {
      const away = [{ transform: 'none', easing: SERVO }, { transform: 'translateX(-2.2%)', offset: 0.3 }, { transform: 'translateX(-2.2%)', offset: 0.65, easing: SERVO }, { transform: 'none' }];
      const tilt = [{ transform: 'none', easing: SERVO }, { transform: 'translateX(-2.2%) rotate(-6deg)', offset: 0.3 }, { transform: 'translateX(-2.2%) rotate(-6deg)', offset: 0.65, easing: SERVO }, { transform: 'none' }];
      await Promise.all([move(tilt, 1300), move(away, 1300, rig.body), move(away, 1300, rig.arm), move(away, 1300, rig.under), move(away, 1300, lights)]);
      lights.getAnimations().forEach((a) => a.cancel());
      rest();
    }
    backing = false;
  });
  const pings = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'kit-lights kit-pings', 'aria-hidden': 'true' });
  labels.before(pings);

  /* A handshake for every click or tap on the robot. It uses `rotate`, so it adds to any other move the arm is making,
     and it starts from where the arm is, so quick taps never make it jump. */
  let shaking = null, asked = false;
  function shake() {
    if (still.matches) return;
    if (kit.dataset.play === 'on') { asked = true; return; } // still waking up, with its paw out already: this one comes next
    finish();
    if (!build()) return;
    const now = getComputedStyle(rig.arm).rotate, at = (deg, offset) => ({ rotate: `${deg}deg`, offset, easing: SERVO });
    shaking?.cancel();
    const mine = shaking = rig.arm.animate([{ rotate: now === 'none' ? '0deg' : now, easing: SERVO }, at(-10, 0.22), at(2, 0.42), at(-10, 0.6), at(2, 0.78), at(0, 1)], { duration: 1150, fill: 'both' });
    mine.finished.then(() => { if (mine === shaking) { shaking = null; rest(); } }, () => {});
  }
  if (!still.matches) {
    const paw = Object.assign(document.createElement('button'), { type: 'button', className: 'kit-shake' });
    paw.setAttribute('aria-label', 'Shake hands with PiDog');
    paw.addEventListener('click', shake);
    labels.before(paw);
    kit.parentNode.querySelector('figcaption').prepend(Object.assign(document.createElement('span'), { className: 'kit-tip', textContent: 'Tap the robot to shake hands.' }));
  }

  const loaded = () => img.complete && img.naturalWidth;
  img.addEventListener('load', prepare);
  if (loaded()) prepare();

  /* Waking up: only if it hasn't been seen yet */
  let done = true, turnNo = 0;
  function finish() { // straight to the end, for anyone who presses a button first
    if (done) return;
    done = true; io.disconnect(); delete kit.dataset.play; cover(false);
    clear();
  }
  const lower = () => { if (!done && build()) { rig.head.style.transform = 'rotate(9deg)'; rig.arm.style.transform = 'rotate(15deg)'; } };
  const io = new IntersectionObserver(async ([e]) => {
    // Three quarters of the robot, so its paw is showing, or of the screen where the robot is taller than that.
    if (done || e.intersectionRect.height < 0.75 * Math.min(e.boundingClientRect.height, innerHeight)) return;
    io.disconnect();
    const mine = turnNo;
    lower();
    kit.dataset.play = 'on';
    cells.forEach((c, i) => c.parts.forEach((p) => p.animate({ opacity: [1, 0] }, { duration: 120, delay: 520 + i * 45, fill: 'both' })));
    await Promise.all([
      move([{ ...turn(9), easing: SERVO }, { ...turn(-5), offset: 0.38 }, { ...turn(-5), offset: 0.7, easing: SERVO }, turn(0)], 1150),
      // The paw is lifted, given two small shakes, and held out as it is in the photo.
      move([{ ...turn(15), easing: SERVO }, { ...turn(-10), offset: 0.3, easing: SERVO }, { ...turn(-3), offset: 0.45, easing: SERVO }, { ...turn(-10), offset: 0.6, easing: SERVO }, { ...turn(-3), offset: 0.75, easing: SERVO }, turn(0)], 1500, rig?.arm),
      new Promise((r) => setTimeout(r, 1700)),
    ]);
    if (mine !== turnNo) return; // a replay has started since
    finish();
    if (asked) { asked = false; shake(); }
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
  function arm() {
    done = false; asked = false; turnNo++;
    kit.dataset.play = 'armed';
    paint(null);
    loaded() ? lower() : img.addEventListener('load', lower, { once: true });
    io.observe(kit);
  }
  if (!still.matches && kit.getBoundingClientRect().top > innerHeight * 0.9) arm();
  if (!still.matches) kit.parentNode.querySelector('figcaption').append(' ', replayButton('PiDog waking up', () => {
    if (backing) return;
    finish(); shaking?.cancel(); shaking = null; clear();
    mood = -1; said.textContent = usual;
    arm();
  }));
  still.addEventListener('change', finish);
}
