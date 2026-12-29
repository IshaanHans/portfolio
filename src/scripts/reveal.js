// reveal.js: opens [data-reveal] elements from a thin line as they scroll into view.
// data-reveal (horizontal line) or data-reveal="x" (vertical line). reveal(scope) -> { destroy }
export function reveal(scope = document) {
  const none = { destroy() {} };
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return none;
  const off = new AbortController();
  // Anything already on or above the screen, even a sliver, is left alone, so nothing visible is ever shut.
  const items = [...scope.querySelectorAll('[data-reveal]')].filter((el) => el.getBoundingClientRect().top > innerHeight - 1);
  const open = (el, now) => {
    if (el.dataset.revealState !== 'closed') return;
    el.dataset.revealState = now ? 'done' : 'open';
    io.unobserve(el);
  };
  // The tall top margin counts panels that were jumped past as seen.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) open(e.target, e.boundingClientRect.bottom < 0);
  }, { rootMargin: '1000000px 0px -14% 0px' });
  for (const el of items) {
    el.dataset.revealState = 'closed';
    io.observe(el);
    el.addEventListener('transitionend', (e) => { if (e.target === el && e.propertyName === 'clip-path') el.dataset.revealState = 'done'; }, { signal: off.signal });
    el.addEventListener('focusin', () => open(el, true), { signal: off.signal }); // never leave focus on something unseen
  }
  return { destroy() { off.abort(); io.disconnect(); items.forEach((el) => delete el.dataset.revealState); } };
}
