// Progress lives in this browser (localStorage). SRS = SM-2-lite like Muhkam's Practice.
import { useSyncExternalStore } from "react";
const KEY = "fahm-v1";
const DAY = 86400000;
const blank = () => ({ known: {}, lessonsDone: {}, keysDone: {}, phrDone: {}, ayaDone: {}, xp: 0, days: [], settings: { lang: "ru", translit: true, size: 1, reciter: "Ghamadi_40kbps", theme: "light", silent: false, listenEx: true, view: "text", showTr: true, gloss: true } });
let state = (() => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return blank(); } })();
state.settings = { ...blank().settings, ...(state.settings || {}) };
if (!state.settings.themeSet) state.settings = { ...state.settings, theme: "light" };   // white mushaf page is the default for everyone
if (!state.settings.reciterSet) state.settings = { ...state.settings, reciter: "Ghamadi_40kbps" };
const subs = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } subs.forEach((f) => f()); };
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);
export const getState = () => state;
const today = () => new Date().toISOString().slice(0, 10);

export function markDay() { if (!state.days.includes(today())) { state = { ...state, days: [...state.days, today()].slice(-400) }; save(); } }
export function streak(days = state.days) {
  let n = 0, d = new Date();
  if (!days.includes(d.toISOString().slice(0, 10))) d = new Date(Date.now() - DAY);   // still counts until today ends
  while (days.includes(d.toISOString().slice(0, 10))) { n++; d = new Date(d.getTime() - DAY); }
  return n;
}
// card: {ease, interval (days), due (ms), reps, lapses}
export function grade(id, correct) {
  if (typeof id !== "number") return;      // affix items ("a:wa") are practised in lessons, not in the word SRS
  const c = state.known[id] || { ease: 2.5, interval: 0, due: 0, reps: 0, lapses: 0 };
  let { ease, interval, reps, lapses } = c;
  if (correct) { reps += 1; interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease); ease = Math.min(3, ease + 0.05); }
  else { lapses += 1; reps = 0; interval = 0; ease = Math.max(1.3, ease - 0.2); }
  const due = Date.now() + (interval ? interval * DAY : 10 * 60 * 1000);
  state = { ...state, known: { ...state.known, [id]: { ease, interval, reps, lapses, due } } }; save();
}
export function learn(ids) {
  const k = { ...state.known };
  ids.forEach((id) => { if (!k[id]) k[id] = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: Date.now() + DAY }; });
  state = { ...state, known: k }; save();
}
export function finishLesson(i, xp) { state = { ...state, lessonsDone: { ...state.lessonsDone, [i]: true }, xp: state.xp + xp }; markDay(); save(); }
export function finishKeys(i) { state = { ...state, keysDone: { ...(state.keysDone || {}), [i]: true }, xp: state.xp + 15 }; markDay(); save(); }
export function finishPhr(i, xp) { state = { ...state, phrDone: { ...(state.phrDone || {}), [i]: true }, xp: state.xp + xp }; markDay(); save(); }
export function finishAya(i, xp) { state = { ...state, ayaDone: { ...(state.ayaDone || {}), [i]: true }, xp: state.xp + xp }; markDay(); save(); }
export function addXp(xp) { state = { ...state, xp: state.xp + xp }; markDay(); save(); }
export const dueIds = () => Object.entries(state.known).filter(([, c]) => c.due <= Date.now()).map(([id]) => +id);
export function setSetting(k, v) { state = { ...state, settings: { ...state.settings, [k]: v } }; save(); }
// last reading position (surah, ayah) for "continue reading"
export function setLastRead(s, a) { if (state.lastRead && state.lastRead.s === s && state.lastRead.a === a) return; state = { ...state, lastRead: { s, a, t: Date.now() } }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } }
// progress transfer (Safari and the home-screen app have separate storage on iOS): a copy-paste code
export function exportProgress() {
  const { settings, ...data } = state;
  return "fahm1:" + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
export function importProgress(code) {
  const m = String(code || "").trim().match(/^fahm1:([A-Za-z0-9+/=\s]+)$/);
  if (!m) return false;
  let d; try { d = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g, ""))))); } catch { return false; }
  if (!d || typeof d.known !== "object") return false;
  const known = { ...state.known };   // merge: keep the stronger card of each word
  for (const id in d.known) { const a = known[id], b = d.known[id]; if (!a || (b.reps || 0) > (a.reps || 0) || ((b.reps || 0) === (a.reps || 0) && (b.interval || 0) > (a.interval || 0))) known[id] = b; }
  state = { ...state, known, lessonsDone: { ...(d.lessonsDone || {}), ...state.lessonsDone }, keysDone: { ...(d.keysDone || {}), ...(state.keysDone || {}) }, phrDone: { ...(d.phrDone || {}), ...(state.phrDone || {}) }, ayaDone: { ...(d.ayaDone || {}), ...(state.ayaDone || {}) },
    xp: Math.max(state.xp || 0, d.xp || 0), days: [...new Set([...(state.days || []), ...(d.days || [])])].sort().slice(-400), lastRead: state.lastRead || d.lastRead };
  save(); return true;
}
export function resetAll() { state = blank(); save(); }
// share of all Quran words whose lemma you know
export function coverage(counts, totalWords, known = state.known) {
  let n = 0; for (const id in known) n += counts[id - 1] || 0;
  return n / totalWords;
}
