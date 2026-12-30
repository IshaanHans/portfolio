// current.js: names the project you're in, in the sticky bar. The name links back to the top of that project.
export function mount(nav, projects) {
  const now = Object.assign(document.createElement('a'), { className: 'now' });
  now.setAttribute('aria-current', 'location');
  let shown = null, waiting = false;
  function check() {
    waiting = false;
    const line = nav.getBoundingClientRect().bottom + 1; // the project right under the bar
    const at = projects.find((p) => { const r = p.getBoundingClientRect(); return r.top <= line && r.bottom > line; }) ?? null;
    if (at === shown) return;
    shown = at;
    if (!at) { now.remove(); return; }
    now.textContent = at.querySelector('h3').textContent;
    now.href = `#${at.id}`;
    if (!now.isConnected) nav.querySelector('.me').after(now);
  }
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(check); } };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  check();
}
