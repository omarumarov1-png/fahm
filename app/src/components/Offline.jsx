import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { abs, countCached, download, removeAll, persist, usage, mb, useInstall, checkAll, useAll } from "../offline";
import OfflineCard from "./OfflineCard";
import { loadSurahs, loadLemmas, loadExamples, loadPhrIndex, loadAyaIndex, wordAudio, phraseAudio, lemmaIndexIn, DATA_VERSION, RECITERS } from "../data";

const p3 = (n) => String(n).padStart(3, "0");
const AUDIO = "quran-audio-v1";
const S = {
  ru: { title: "Офлайн", hint: "Скачайте то, чем пользуетесь, — и Фахм будет работать без интернета. То, что вы уже слушали онлайн, сохраняется само.",
    install: "Установить приложение", installed: "Приложение установлено ✓", iosHow: "Чтобы установить: в Safari нажмите «Поделиться» ↑, затем «На экран „Домой“».", otherHow: "Чтобы установить: в меню браузера выберите «Установить приложение» или «Добавить на главный экран».",
    get: "Скачать", stop: "Пауза", del: "Удалить", ready: "Сохранено", of: "из", failed: "не скачалось", retry: "докачать", used: "Занято на устройстве",
    text: ["Тексты Корана и курсы", "Все 114 сур, переводы, фразы и аяты курсов — нужно для работы без сети"],
    words: ["Звук слов в уроках", "Произношение всех 600 слов из уроков"],
    phrases: ["Звук курса фраз", "Каждое слово всех фраз курса"],
    recite: ["Чтение всего Корана", "Все 6236 аятов голосом чтеца"], needText: "сначала скачайте тексты" },
  en: { title: "Offline", hint: "Download what you use and Fahm works without internet. Anything you have already played online is kept automatically.",
    install: "Install the app", installed: "App installed ✓", iosHow: "To install: in Safari tap Share ↑, then “Add to Home Screen”.", otherHow: "To install: choose “Install app” or “Add to Home screen” in the browser menu.",
    get: "Download", stop: "Pause", del: "Delete", ready: "Saved", of: "of", failed: "failed", retry: "retry", used: "Used on this device",
    text: ["Quran text and courses", "All 114 surahs, translations, phrase and verse courses — needed to work offline"],
    words: ["Word audio for lessons", "Pronunciation of all 600 lesson words"],
    phrases: ["Phrase course audio", "Every word of every phrase"],
    recite: ["Recitation of the whole Quran", "All 6236 verses in the reciter's voice"], needText: "download the texts first" },
};

// each pack resolves to [{cache, urls}]
export async function partsFor(id, reciter) {
  if (id === "text") {
    const [surahs, pi, ai] = await Promise.all([loadSurahs(), loadPhrIndex(), loadAyaIndex()]);
    const chunks = (dir, ix) => Array.from({ length: Math.ceil(ix.lessons.length / ix.size) }, (_, i) => abs(`data/${dir}/c${i}.json`));
    return [
      { cache: "quran-text-v4", urls: surahs.map((s) => abs(`data/quran/${p3(s.s)}.json?v=${DATA_VERSION}`)) },
      { cache: "courses-v1", urls: [abs("data/phrases/index.json"), abs("data/ayat/index.json"), ...chunks("phrases", pi), ...chunks("ayat", ai)] },
    ];
  }
  if (id === "words") {
    const [L, ex] = await Promise.all([loadLemmas(), loadExamples()]);
    const urls = new Set();
    L.lemmas.forEach((l) => l.ex.forEach((k) => { const a = ex[k]; if (!a) return; const i = lemmaIndexIn(a, l.id); if (i >= 0) urls.add(wordAudio(k, i + 1)); }));
    return [{ cache: AUDIO, urls: [...urls] }];
  }
  if (id === "phrases") {
    const pi = await loadPhrIndex();
    const n = Math.ceil(pi.lessons.length / pi.size), urls = new Set();
    for (let i = 0; i < n; i++) {
      const r = await fetch(abs(`data/phrases/c${i}.json`)); const c = await r.json();
      c.forEach((les) => les.forEach((p) => phraseAudio(p).forEach((u) => urls.add(u))));
    }
    return [{ cache: AUDIO, urls: [...urls] }];
  }
  const surahs = await loadSurahs();
  const urls = [];
  surahs.forEach((s) => { for (let a = 1; a <= s.verses; a++) urls.push(`https://everyayah.com/data/${reciter}/${p3(s.s)}${p3(a)}.mp3`); });
  return [{ cache: AUDIO, urls }];
}
const SIZE = { text: 11e6, words: 89e6, phrases: 187e6, recite: { Ghamadi_40kbps: 460e6, Alafasy_128kbps: 1.8e9 } };
// «Сделать приложение офлайн»: every pack at once, recitation in the reciter chosen in Settings
export const allFor = (reciter) => ({
  getParts: async () => (await Promise.all(["text", "words", "phrases", "recite"].map((id) => partsFor(id, reciter)))).flat(),
  size: SIZE.text + SIZE.words + SIZE.phrases + (SIZE.recite[reciter] || SIZE.recite.Ghamadi_40kbps),
  what: (lang) => (lang === "en" ? `Quran text, translations, all courses and all audio, recitation — ${RECITERS[reciter]}` : `Текст Корана, переводы, все курсы и весь звук, чтение — ${RECITERS[reciter]}`),
});

export default function Offline() {
  const st = useStore().settings; const L = S[st.lang] || S.ru;
  const reciter = st.reciter in RECITERS ? st.reciter : "Ghamadi_40kbps";
  const inst = useInstall(); const all = useAll();
  const [stat, setStat] = useState({}); const [run, setRun] = useState(null); const [use, setUse] = useState(null);
  const ctl = useRef(null);
  const packs = ["text", "words", "phrases", "recite"];
  const refresh = async () => {
    const out = {};
    for (const id of packs) {
      try { const parts = await partsFor(id, reciter); let h = 0, n = 0; for (const p of parts) { h += await countCached(p.cache, p.urls); n += p.urls.length; } out[id] = { h, n }; }
      catch { out[id] = { h: 0, n: 0, needText: true }; }
    }
    setStat(out); setUse(await usage()); checkAll(allFor(reciter).getParts);
  };
  useEffect(() => { refresh(); return () => ctl.current && ctl.current.abort(); }, [reciter]);
  const wasAll = useRef(false); useEffect(() => { if (wasAll.current && !all.run) refresh(); wasAll.current = !!all.run; }, [all.run]);
  const start = async (id) => {
    if (run) return;
    persist();
    const ac = new AbortController(); ctl.current = ac;
    try {
      const parts = await partsFor(id, reciter);
      const total = parts.reduce((a, p) => a + p.urls.length, 0); let base = 0, failed = 0;
      for (const p of parts) {
        const r = await download(p.cache, p.urls, (d, n, f) => setRun({ id, d: base + d, n: total, f: failed + f }), ac.signal);
        base += p.urls.length; failed += r.failed;
        if (ac.signal.aborted) break;
      }
    } catch { /* offline or aborted */ }
    setRun(null); ctl.current = null; refresh();
  };
  const del = async (id) => { const parts = await partsFor(id, reciter); for (const p of parts) await removeAll(p.cache, p.urls); refresh(); };
  const size = (id) => (id === "recite" ? SIZE.recite[reciter] : SIZE[id]);
  return (
    <div className="set col offline">
      <span>{L.title}</span>
      <p className="muted small">{L.hint}</p>
      {inst.installed ? <p className="small ok">{L.installed}</p>
        : inst.canPrompt ? <button className="btn" onClick={inst.prompt}>{L.install}</button>
          : <p className="small muted">{inst.ios ? L.iosHow : L.otherHow}</p>}
      <OfflineCard key={reciter} {...allFor(reciter)} />
      {packs.map((id) => {
        const s = stat[id] || { h: 0, n: 0 }; const r = run && run.id === id ? run : null;
        const full = s.n && s.h >= s.n;
        const pct = r ? Math.floor((r.d / r.n) * 100) : s.n ? Math.floor((s.h / s.n) * 100) : 0;
        return (
          <div key={id} className="pack">
            <div className="pack-head"><b>{L[id][0]}{id === "recite" ? ` — ${RECITERS[reciter]}` : ""}</b><em>{mb(size(id))}</em></div>
            <p className="muted small">{L[id][1]}</p>
            <div className="pack-bar"><i style={{ width: pct + "%" }} /></div>
            <div className="pack-row">
              <span className="small">{s.needText ? L.needText : full ? `✓ ${L.ready}` : r ? `${r.d} ${L.of} ${r.n}${r.f ? ` · ${r.f} ${L.failed}` : ""}` : s.h ? `${pct}%` : ""}</span>
              {r ? <button className="btn ghost sm" onClick={() => ctl.current && ctl.current.abort()}>{L.stop}</button>
                : !full ? <button className="btn sm" disabled={!!run || !!all.run || (s.needText && id !== "text")} onClick={() => start(id)}>{s.h ? L.retry : L.get}</button>
                  : <button className="btn ghost sm" disabled={!!run || !!all.run} onClick={() => del(id)}>{L.del}</button>}
            </div>
          </div>
        );
      })}
      {use && use.usage > 0 && <p className="muted small">{L.used}: {mb(use.usage)}</p>}
    </div>
  );
}
