// proof.js: plays the CRM's privacy check once. Black bars cover the private details, then each figure in the answer
// lights up with the same figure in the data. Without it (or once it ends) the page shows the finished result.
import { replayButton } from './replay.js';

export function mount(figure) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [sent, shown] = ['.sent', '.shown'].map((s) => figure.querySelector(s));
  sent.querySelectorAll('.bar').forEach((b, i) => b.style.setProperty('--i', i));
  // The same number, wherever it appears, lights up together: "2 staff" with "2 employees".
  const order = [];
  figure.querySelectorAll('mark').forEach((m) => {
    const n = m.textContent.replace(/\D/g, '');
    if (!order.includes(n)) order.push(n);
    m.style.setProperty('--i', order.indexOf(n));
  });
  let began = 0, timers = [];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      if (el === shown && !began) continue; // the bars always go first
      io.unobserve(el);
      if (el === sent) { began = performance.now(); io.unobserve(shown); io.observe(shown); }
      // Side by side, the answer keeps time with the data. Stacked on a phone, it starts when it is reached.
      const wait = el === sent ? 850 : Math.max(120, 1010 - (performance.now() - began));
      el.style.setProperty('--wait', `${wait}ms`);
      el.dataset.play = 'on';
      timers.push(setTimeout(() => { delete el.dataset.play; }, wait + order.length * 320 + 700));
    }
  }, { threshold: 0.5 });
  function arm() {
    timers.forEach(clearTimeout); timers = []; began = 0;
    io.disconnect();
    [sent, shown].forEach((el) => { el.dataset.play = 'armed'; io.observe(el); });
  }
  if (figure.getBoundingClientRect().top >= innerHeight * 0.9) arm(); // if it is already on screen, leave it finished
  figure.querySelector('figcaption').append(replayButton('the privacy check', arm));
}
