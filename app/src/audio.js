// One shared <audio>: every play starts from a tap (no autoplay), so iOS Safari never blocks it.
let el = null, current = null, onEnd = null;
import { getState } from "./store";
import { remember } from "./offline";
export function play(url, done, { auto = false } = {}) {
  if (getState().settings.muted) { done && done(); return false; }   // sound switched off: nothing plays at all
  if (auto && getState().settings.silent) { done && done(); return false; }   // silent mode: nothing plays by itself
  if (!el) { el = new Audio(); el.preload = "auto"; window.__fahmAudio = el; el.addEventListener("ended", () => { current = null; onEnd && onEnd(); }); }
  if (current === url && !el.paused) { el.pause(); current = null; onEnd && onEnd(); return false; }
  onEnd = done || null; current = url; el.src = url;
  if (/^https:\/\/(audio\.qurancdn\.com|everyayah\.com)\//.test(url)) remember("quran-audio-v1", url);   // keep what you listen to
  el.play().catch(() => {
    // Ghamdi file missing / blocked → try Alafasy once for verse audio
    if (url.includes("/Ghamadi_40kbps/")) { const alt = url.replace("/Ghamadi_40kbps/", "/Alafasy_128kbps/"); current = alt; el.src = alt; el.play().catch(() => { current = null; done && done(); }); return; }
    current = null; done && done();
  });
  return true;
}
export const stop = () => { if (el) el.pause(); current = null; };
export const isPlaying = (url) => current === url && el && !el.paused;
// play several clips one after another (a phrase = its words); a new play() or stop() cancels the rest
let seqId = 0;
export function playSeq(urls, done, opts) {
  const id = ++seqId; let i = 0;
  const step = () => { if (id !== seqId) return; if (i >= urls.length) { done && done(); return; } play(urls[i++], step, opts); };
  step();
}
export const stopSeq = () => { seqId++; stop(); };
