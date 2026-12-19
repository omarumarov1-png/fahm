import { useEffect, useRef, useState } from "react";
import { loadSurahs } from "../data";
import { getState } from "../store";
// Copy the Arabic text of the Quran. The clipboard API needs the tap itself; older in-app browsers fall back to a hidden textarea.
export async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch { /* fall back */ }
  try {
    const ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, s.length); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}
const AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
// an ayah as one line, closed with its number in ornate brackets: … ﴿٥﴾
export const ayahText = (v) => `${v.w.map((w) => w[0]).join(" ").replace(/\s+/g, " ").trim()} ﴿${AR(v.a)}﴾`;
const label = (m) => (getState().settings.lang === "en" ? `${m.name}` : `${m.name} («${m.ru}»)`);
export async function ayahWithRef(k, v) {
  const [s] = k.split(":").map(Number); const m = (await loadSurahs())[s - 1];
  return `${ayahText(v)}\n— ${label(m)} ${k}`;
}
// "2:3–5" for a run, "2:3, 7, 9–10" otherwise
export function refList(s, nums) {
  const runs = []; nums.forEach((n) => { const r = runs[runs.length - 1]; if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); });
  return `${s}:` + runs.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");
}
export async function ayahsWithRef(s, verses, nums) {
  const m = (await loadSurahs())[s - 1]; const pick = verses.filter((v) => nums.includes(v.a));
  return `${pick.map(ayahText).join("\n")}\n— ${label(m)} ${refList(s, nums)}`;
}
export async function surahWithRef(s, verses) {
  const m = (await loadSurahs())[s - 1];
  const basmala = s !== 1 && s !== 9 ? "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\n" : "";
  return `سُورَةُ ${m.ar} — ${label(m)}\n\n${basmala}` + verses.map(ayahText).join("\n");
}
const L = { ru: ["Копировать", "Скопировано", "Не удалось скопировать"], en: ["Copy", "Copied", "Couldn’t copy"] };
export default function CopyBtn({ get, label: lbl, className = "" }) {
  const [st, setSt] = useState(0); const tm = useRef(null); useEffect(() => () => clearTimeout(tm.current), []);
  const lang = getState().settings.lang === "en" ? "en" : "ru";
  const go = async () => { const ok = await copyText(await get()); setSt(ok ? 1 : 2); clearTimeout(tm.current); tm.current = setTimeout(() => setSt(0), 1800); };
  return <button className={"chip-toggle copy-btn" + (st === 1 ? " on" : "") + (className ? " " + className : "")} onClick={go}>
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    {st ? L[lang][st] : (lbl || L[lang][0])}</button>;
}
