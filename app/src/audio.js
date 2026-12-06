// One shared <audio>: every play starts from a tap (no autoplay), so iOS Safari never blocks it.
let el = null, current = null, onEnd = null;
export function play(url, done) {
  if (!el) { el = new Audio(); el.preload = "auto"; el.addEventListener("ended", () => { current = null; onEnd && onEnd(); }); }
  if (current === url && !el.paused) { el.pause(); current = null; onEnd && onEnd(); return false; }
  onEnd = done || null; current = url; el.src = url;
  el.play().catch(() => { current = null; done && done(); });
  return true;
}
export const stop = () => { if (el) el.pause(); current = null; };
export const isPlaying = (url) => current === url && el && !el.paused;
