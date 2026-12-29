// The small "Replay" button beside an animation that plays once. Hidden by CSS when motion is reduced.
export function replayButton(what, play) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'replay', textContent: 'Replay' });
  b.setAttribute('aria-label', `Replay ${what}`);
  b.addEventListener('click', play);
  return b;
}
