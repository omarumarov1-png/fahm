// One shared <audio>: every play starts from a tap (no autoplay), so iOS Safari never blocks it.
let el = null, current = null, onEnd = null, seqLive = false, inSeq = false;
const WBW = /audio\.qurancdn\.com\/wbw\//; const WORD_RATE = 1.3;
import { getState } from "./store";
import { remember } from "./offline";
export function play(url, done, { auto = false } = {}) {
  if (getState().settings.muted) { done && done(); return false; }   // sound switched off: nothing plays at all
  if (auto && getState().settings.silent) { done && done(); return false; }   // silent mode: nothing plays by itself
  if (!el) { el = new Audio(); el.preload = "auto"; window.__fahmAudio = el; el.addEventListener("ended", () => { current = null; onEnd && onEnd(); }); }
  if (current === url && !el.paused) { el.pause(); current = null; onEnd && onEnd(); return false; }
  if (!inSeq) seqLive = false;
  onEnd = done || null; current = url; el.src = url;
  // word-by-word clips are slow and padded with silence: play them faster (pitch kept); verse recitation stays at its own pace
  const r = WBW.test(url) ? WORD_RATE : 1; el.defaultPlaybackRate = r; el.playbackRate = r; el.preservesPitch = true; el.webkitPreservesPitch = true;
  if (/^https:\/\/(audio\.qurancdn\.com|everyayah\.com)\//.test(url)) remember("quran-audio-v1", url);   // keep what you listen to
  el.play().catch(() => {
    // Ghamdi file missing / blocked → try Alafasy once for verse audio
    if (url.includes("/Ghamadi_40kbps/")) { const alt = url.replace("/Ghamadi_40kbps/", "/Alafasy_128kbps/"); current = alt; el.src = alt; el.play().catch(() => { current = null; done && done(); }); return; }
    current = null; done && done();
  });
  return true;
}
export const stop = () => { if (el) el.pause(); current = null; seqLive = false; };
export const isPlaying = (url) => current === url && el && !el.paused;
// play several clips one after another (a phrase = its words); a new play() or stop() cancels the rest
let seqId = 0;
export function playSeq(urls, done, opts) {
  const id = ++seqId; let i = 0; seqLive = true;
  const step = () => { if (id !== seqId) return; if (i >= urls.length) { seqLive = false; done && done(); return; } inSeq = true; const ok = play(urls[i++], step, opts); inSeq = false; if (!ok && i >= urls.length) seqLive = false; };
  step();
}
export const stopSeq = () => { seqId++; stop(); };
// is something still sounding (a clip, or a phrase sequence between its words)?
export const audioBusy = () => seqLive || (current !== null && el && !el.paused && !el.ended);
// auto-advance: wait at least minMs AND until the voice has finished (+ a short breath), but never longer than maxMs.
// returns a handle for cancelWait (a tap on the verdict still skips at once)
export function waitAudio(minMs, fn, maxMs = 9000) {
  const h = { t: null, dead: false }; const t0 = Date.now(); let quietSince = 0;
  const tick = () => {
    if (h.dead) return; const el2 = Date.now() - t0;
    if (el2 >= maxMs) { fn(); return; }
    if (audioBusy()) quietSince = 0; else if (!quietSince) quietSince = Date.now();
    if (el2 >= minMs && quietSince && Date.now() - quietSince >= 250) { fn(); return; }
    h.t = setTimeout(tick, 80);
  };
  h.t = setTimeout(tick, Math.min(minMs, 300));
  return h;
}
export const cancelWait = (h) => { if (!h) return; if (typeof h === "object") { h.dead = true; clearTimeout(h.t); } else clearTimeout(h); };
// warm the cache with the clips a lesson is about to play, so the voice starts at once
export function prefetch(urls) { urls.forEach((u, k) => u && setTimeout(() => remember("quran-audio-v1", u), k * 60)); }
