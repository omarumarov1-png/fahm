import { useEffect, useMemo, useRef, useState } from "react";
import Arabic from "../components/Arabic";
import AudioBtn from "../components/AudioBtn";
import SoundBtn from "../components/SoundBtn";
import { Divider, Rosette, Star8, toAr } from "../components/Ornaments";
import { ayahAudio, loadAyaIndex, loadAyaLesson, loadPhrIndex, loadPhrLesson, phraseAudio, wordAudio } from "../data";
import { play, playSeq, stop, stopSeq, waitAudio, cancelWait, prefetch } from "../audio";
import { finishAya, finishPhr, getState, useStore } from "../store";
import { ayahTr, t, wordGloss } from "../i18n";
import { useTop } from "../top";

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const en = () => getState().settings.lang === "en";
const ear = () => { const s = getState().settings; return !s.silent && !s.muted && s.listenEx !== false; };
const fmt = (k, o) => t(k).replace(/\{(\w)\}/g, (_, x) => o[x]);
const arText = (w) => w.map((x) => x[0]).join(" ");
const tlText = (w) => w.map((x) => x[1]).join(" ");
const phMeaning = (p, byId) => (en() ? p.w.map((x) => wordGloss(x, byId)).join(" ") : p.m);
const refName = (data, k) => { const [s, a] = k.split(":"); const m = data.surahs[+s - 1]; return `${en() ? m.name : m.ru || m.name} ${s}:${a}`; };
function useLoad(fn, dep) {
  const [v, setV] = useState(null); const [err, setErr] = useState(false);
  useEffect(() => { let live = true; setV(null); fn().then((x) => live && setV(x)).catch(() => live && setErr(true)); return () => { live = false; }; }, [dep]);
  return [v, err];
}
const Loading = ({ err }) => <div className="page center">{err ? <p>{t("loadFail") !== "loadFail" ? t("loadFail") : "Не удалось загрузить. Проверьте интернет."}</p> : <div className="spinner" />}</div>;

// a row of words with reading (and gloss) under each; tap = hear the word
function WordRow({ k, start = 0, w, byId, size = 2, gloss }) {
  const [hi, setHi] = useState(-1);
  return <div className="abc-words" dir="rtl">{w.map((x, j) => <button key={j} className={"abc-w" + (j === hi ? " hi" : "")} onClick={() => { setHi(j); play(wordAudio(k, start + j + 1), () => setHi(-1)); }}>
    <Arabic size={size}>{x[0]}</Arabic><small lang="en" className="abc-wtl">{x[1]}</small>{gloss && <small className="muted">{wordGloss(x, byId)}</small>}</button>)}</div>;
}
function SeqBtn({ urls, label }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSeq(), []);
  return <button className={"audio big" + (on ? " on" : "")} aria-label={label || "play"} onClick={() => { if (on) { stopSeq(); setOn(false); return; } setOn(true); playSeq(urls, () => setOn(false)); }}>
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{on ? <path d="M7 6h3v12H7zM14 6h3v12h-3z" fill="currentColor" /> : <path d="M5 9v6h4l5 4V5L9 9H5zm11.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="currentColor" />}</svg>
    {label && <span>{label}</span>}</button>;
}
const Top = ({ p, go, back }) => <div className="quiz-top"><button className="x" onClick={() => { stopSeq(); go(back); }} aria-label="close">✕</button><div className="bar"><i style={{ width: `${p * 100}%` }} /></div><SoundBtn /></div>;
const Done = ({ r, next, nextLabel, go, back, backLabel }) => (
  <div className="page done-page"><div className="burst"><Rosette size={150} /></div><h1>{t("done")}</h1><p className="score">{r.right} / {r.total}</p>
    <div className="hero-actions">{next != null && <button className="btn big" onClick={() => go(next)}>{nextLabel} →</button>}<button className="btn ghost" onClick={() => go(back)}>{backLabel}</button></div></div>);

// ---------- drill: answers move on by themselves (tap the verdict to skip the wait) ----------
// q: {kind, ask, head, opts:[{label, ar?}], ans, sol:{ar, tl, tr}, play?:()=>void, build?:{words, bank}, find?:{words, ans}}
function Drill({ qs, top, onDone }) {
  const [qi, setQi] = useState(0); useTop(qi); const [pick, setPick] = useState(null); const [built, setBuilt] = useState([]); const [right, setRight] = useState(0);
  const timer = useRef(null); const nextRef = useRef(null); useEffect(() => () => cancelWait(timer.current), []);
  const q = qs[qi];
  useEffect(() => { setPick(null); setBuilt([]); if (q && q.play) q.play(); }, [qi]);
  if (!q) return null;
  const finish = (ok, p) => { setPick(p); if (ok) setRight((r) => r + 1); if (q.after) q.after();
    cancelWait(timer.current); timer.current = waitAudio(ok ? 900 : 1900, () => nextRef.current()); };
  const answer = (i) => { if (pick) return; finish(i === q.ans, i === q.ans ? "ok" : { i }); };
  const tapBank = (j) => { if (pick || built.includes(j)) return; const nb = [...built, j]; setBuilt(nb);
    if (nb.length === q.build.words.length) { const ok = nb.every((b, n) => q.build.bank[b] === q.build.words[n]); finish(ok, ok ? "ok" : "no"); } };
  const next = () => { cancelWait(timer.current); stopSeq(); if (qi + 1 < qs.length) setQi(qi + 1); else onDone({ right: right, total: qs.length }); };
  nextRef.current = next;
  const ok = pick === "ok";
  return (
    <div className="page quiz">{top(qi)}
      <p className="ask">{q.ask}</p>
      {q.head}
      {q.build && <>
        <div className={"abc-slots" + (pick ? (ok ? " good" : " bad") : "")} dir="rtl">{q.build.words.map((_, n) => <button key={n} className="abc-slot" onClick={() => !pick && setBuilt(built.slice(0, n))}>{built[n] != null ? <Arabic size={1.5}>{q.build.bank[built[n]]}</Arabic> : <span>…</span>}</button>)}</div>
        <div className="abc-bank" dir="rtl">{q.build.bank.map((b, j) => <button key={j} className={"opt" + (built.includes(j) ? " gone" : "")} onClick={() => tapBank(j)}><Arabic size={1.5}>{b}</Arabic></button>)}</div></>}
      {q.find && <div className="abc-words" dir="rtl">{q.find.words.map((w, j) => <button key={j} className={"abc-w" + (pick ? (j === q.ans ? " hi" : pick.i === j ? " wrong" : "") : "")} onClick={() => answer(j)}><Arabic size={1.8}>{w}</Arabic></button>)}</div>}
      {q.opts && <div className={"opts" + (q.arOpts ? " ar-opts" : "")}>{q.opts.map((o, i) => {
        const cls = pick ? (i === q.ans ? " right" : pick.i === i ? " wrongpick" : " dim") : "";
        return <button key={i} className={"opt ph-opt" + cls} onClick={() => answer(i)}>{o.ar ? <Arabic size={q.arSize || 1.5}>{o.ar}</Arabic> : o.label}</button>; })}</div>}
      {pick && <button className={"abc-fb tap " + (ok ? "good" : "bad")} onClick={next} aria-label={t("next")}><b>{ok ? t("correct") : t("wrong")}</b>
        {q.sol.ar && <Arabic size={1.3}>{q.sol.ar}</Arabic>} {q.sol.tl && <span lang="en">{q.sol.tl}</span>} {q.sol.tr && <span>— {q.sol.tr}</span>}
        <i className="verdict-timer" style={{ animationDuration: ok ? "900ms" : "1900ms" }} /></button>}
    </div>);
}

// ---------- phrase lesson ----------
function phraseQs(P, byId) {
  const qs = []; const hear = ear();
  P.forEach((p) => {
    const sol = { ar: arText(p.w), tl: tlText(p.w), tr: phMeaning(p, byId) };
    const others = (n) => shuffle(P.filter((x) => x !== p)).slice(0, n);
    const kinds = shuffle(["meaning", "arabic", "build", ...(hear ? ["hear"] : [])]).slice(0, 2);
    kinds.forEach((kind) => {
      if (kind === "meaning") { const o = shuffle([p, ...others(3)]); qs.push({ ask: t("qPhrMeaning"), head: <div className="big-word"><Arabic size={2.2}>{sol.ar}</Arabic></div>, opts: o.map((x) => ({ label: phMeaning(x, byId) })), ans: o.indexOf(p), sol, after: () => playSeq(phraseAudio(p), null, { auto: true }) }); }
      if (kind === "arabic") { const o = shuffle([p, ...others(3)]); qs.push({ ask: t("qPhrArabic"), head: <div className="big-word plain"><p className="ph-m">{sol.tr}</p></div>, opts: o.map((x) => ({ ar: arText(x.w) })), ans: o.indexOf(p), arOpts: false, sol, after: () => playSeq(phraseAudio(p), null, { auto: true }) }); }
      if (kind === "build") { const extra = shuffle(P.filter((x) => x !== p).flatMap((x) => x.w.map((w) => w[0])).filter((w) => !p.w.some((y) => y[0] === w))).slice(0, 2);
        const words = p.w.map((w) => w[0]); qs.push({ ask: t("qPhrBuild"), head: <p className="ph-m">{sol.tr}</p>, build: { words, bank: shuffle([...words, ...extra]) }, sol, after: () => playSeq(phraseAudio(p), null, { auto: true }) }); }
      if (kind === "hear") { const o = shuffle([p, ...others(2)]); qs.push({ ask: t("qPhrHear"), head: <div className="big-word"><SeqBtn urls={phraseAudio(p)} /></div>, play: () => playSeq(phraseAudio(p), null, { auto: true }), opts: o.map((x) => ({ ar: arText(x.w) })), ans: o.indexOf(p), sol }); }
    });
  });
  return shuffle(qs);
}
export function PhraseLesson({ data, idx, go }) {
  const st = useStore(); const [P, err] = useLoad(() => loadPhrLesson(idx), idx); const [ix] = useLoad(loadPhrIndex, 0);
  const [step, setStep] = useState(0); useTop(step); const [res, setRes] = useState(null);
  const qs = useMemo(() => (P ? phraseQs(P, data.byId) : []), [P]);
  useEffect(() => { if (P) prefetch(P.flatMap(phraseAudio)); }, [P]);
  if (!P) return <Loading err={err} />;
  const n = P.length, total = n + qs.length;
  if (res) return <Done r={res} go={go} back="phr" backLabel={t("allLessons")} next={ix && idx + 1 < ix.lessons.length ? `phr/${idx + 1}` : null} nextLabel={`${t("lesson")} ${idx + 2}`} />;
  if (step >= n) return <Drill qs={qs} top={(i) => <Top p={(n + i) / total} go={go} back="phr" />} onDone={(r) => { finishPhr(idx, 8 + r.right * 2); setRes(r); }} />;
  const p = P[step]; const tr = en() ? p.c.en : p.c.ru;
  return (
    <div className="page card-page"><Top p={step / total} go={go} back="phr" />
      <div className="word-card illum abc-card" key={step}>
        <p className="ask">{t("phrase")} · {step + 1}/{n}</p>
        <WordRow k={p.k} start={p.i} w={p.w} byId={data.byId} size={2.3} gloss />
        <div className="abc-actions"><SeqBtn urls={phraseAudio(p)} /></div>
        <p className="ph-m">{phMeaning(p, data.byId)}</p>
        <p className="muted">{t("meets")} <b>{p.n}</b> {t("times")}</p>
        <Divider />
        <div className="ph-ctx"><p className="ask small">{t("inAyah")} · {refName(data, p.k)}</p>
          <Arabic size={1.35}>{p.c.ar}</Arabic>{tr && <p className="tr">{tr}</p>}
          <div className="abc-actions"><AudioBtn url={ayahAudio(p.k)} /></div></div>
        {st.settings.lang !== "en" && <p className="src">{t("phrSrc")}</p>}
      </div>
      <div className="sticky-actions"><button className="btn big" onClick={() => setStep(step + 1)}>{t("next")}</button></div>
    </div>);
}

// ---------- ayah lesson: read 5 verses, then drills ----------
function ayahQs(V, byId) {
  const qs = []; const hear = ear();
  V.forEach((v) => {
    const sol = { ar: arText(v.w), tl: "", tr: "" };
    const words = v.w.map((w) => w[0]);
    if (v.w.length <= 8) qs.push({ ask: t("qAyaBuild"), head: <p className="abc-tl abc-tl-s" lang="en">{tlText(v.w)}</p>, build: { words, bank: shuffle(words) }, sol, after: () => play(ayahAudio(v.k), null, { auto: true }) });
    const cand = v.w.map((w, j) => j).filter((j) => wordGloss(v.w[j], byId));
    const j = cand[Math.floor(Math.random() * cand.length)];
    if (j != null) qs.push({ ask: t("qAyaFind") + ": «" + wordGloss(v.w[j], byId) + "»", head: null, find: { words }, ans: j, sol: { ar: v.w[j][0], tl: v.w[j][1], tr: "" }, after: () => play(wordAudio(v.k, j + 1), null, { auto: true }) });
  });
  V.slice(0, 3).forEach((v) => { const o = shuffle([v, ...shuffle(V.filter((x) => x !== v)).slice(0, 2)]);
    qs.push({ ask: t("qAyaMeaning"), head: <div className="big-word"><Arabic size={1.6}>{arText(v.w)}</Arabic></div>, opts: o.map((x) => ({ label: ayahTr(x) })), ans: o.indexOf(v), sol: { ar: "", tl: "", tr: "" } }); });
  if (hear) V.slice(2, 5).forEach((v) => { const o = shuffle([v, ...shuffle(V.filter((x) => x !== v)).slice(0, 2)]);
    qs.push({ ask: t("qAyaHear"), head: <div className="big-word"><AudioBtn url={ayahAudio(v.k)} big /></div>, play: () => play(ayahAudio(v.k), null, { auto: true }), opts: o.map((x) => ({ ar: arText(x.w) })), ans: o.indexOf(v), arSize: 1.3, sol: { ar: "", tl: "", tr: "" } }); });
  return shuffle(qs);
}
export function AyatLesson({ data, idx, go }) {
  const [V, err] = useLoad(() => loadAyaLesson(idx), idx); const [ix] = useLoad(loadAyaIndex, 0);
  const [step, setStep] = useState(0); useTop(step); const [res, setRes] = useState(null);
  const qs = useMemo(() => (V ? ayahQs(V, data.byId) : []), [V]);
  if (!V) return <Loading err={err} />;
  const n = V.length, total = n + qs.length;
  if (res) return <Done r={res} go={go} back="ayat" backLabel={t("allLessons")} next={ix && idx + 1 < ix.lessons.length ? `ayat/${idx + 1}` : null} nextLabel={`${t("lesson")} ${idx + 2}`} />;
  if (step >= n) return <Drill qs={qs} top={(i) => <Top p={(n + i) / total} go={go} back="ayat" />} onDone={(r) => { finishAya(idx, 8 + r.right * 2); setRes(r); }} />;
  const v = V[step];
  return (
    <div className="page card-page"><Top p={step / total} go={go} back="ayat" />
      <div className="word-card illum abc-card" key={step}>
        <p className="ask">{t("ayahWord")} · {step + 1}/{n} · {refName(data, v.k)}</p>
        <WordRow k={v.k} w={v.w} byId={data.byId} size={2} gloss />
        <div className="abc-actions"><AudioBtn url={ayahAudio(v.k)} big /></div>
        <Divider /><p className="tr">{ayahTr(v)}</p><p className="src">{t("trSrc")}</p>
      </div>
      <div className="sticky-actions"><button className="btn big" onClick={() => { stop(); setStep(step + 1); }}>{t("next")}</button></div>
    </div>);
}

// ---------- lesson lists ----------
function CourseList({ kind, go }) {
  const st = useStore(); const isP = kind === "phr";
  const [ix, err] = useLoad(isP ? loadPhrIndex : loadAyaIndex, kind);
  const done = (isP ? st.phrDone : st.ayaDone) || {};
  const [shown, setShown] = useState(0);
  if (!ix) return <Loading err={err} />;
  const L = ix.lessons; const next = L.findIndex((_, i) => !done[i]); const cur = next < 0 ? L.length - 1 : next;
  const limit = Math.max(shown, cur + 30);
  const groupOf = (x) => (isP ? fmt("phrWords", { n: x[0] }) : x[0] === x[1] ? fmt("ayaWords1", { a: x[0] }) : fmt("ayaWords", { a: x[0], b: x[1] }));
  const rows = []; let last = null;
  L.slice(0, limit).forEach((x, i) => {
    const g = isP ? x[0] : x[0]; if (g !== last) { rows.push(<p key={"g" + i} className="ph-lvl">{isP ? groupOf(x) : fmt("ayaWords1", { a: x[0] })}</p>); last = g; }
    rows.push(<button key={i} className={"abc-verse ph-row" + (done[i] ? " done" : "") + (i === cur ? " cur" : "")} onClick={() => go(`${kind}/${i}`)}>
      <span className="abc-vt"><b>{t("lesson")} {i + 1}</b><small>{isP ? x[2] : x[2]}</small></span>
      {isP ? <Arabic size={1.15} className="abc-vh">{x[1]}</Arabic> : <span className="ph-num">{done[i] ? "✓" : i + 1}</span>}</button>);
  });
  return (
    <div className="page">
      <div className="quiz-top"><button className="x" onClick={() => go("")} aria-label="back">←</button><h1 className="abc-h">{isP ? t("phrases") : t("ayat")}</h1></div>
      <p className="hint">{isP ? t("phrasesHint") : t("ayatHint")}</p>
      <button className="btn big abc-cont" onClick={() => go(`${kind}/${cur}`)}>{Object.keys(done).length ? t("continue") : t("start")} · {t("lesson")} {cur + 1}</button>
      <div className="abc-list">{rows}</div>
      {limit < L.length && <button className="btn ghost ph-more" onClick={() => setShown(limit + 60)}>{t("showMore")} ({L.length - limit})</button>}
    </div>);
}
export const PhraseList = (p) => <CourseList kind="phr" {...p} />;
export const AyatList = (p) => <CourseList kind="ayat" {...p} />;

// ---------- home section ----------
export function CoursesHome({ go }) {
  const st = useStore(); const [pi] = useLoad(loadPhrIndex, 0); const [ai] = useLoad(loadAyaIndex, 0);
  const card = (kind, title, hint, ix, done, icon) => { const n = ix ? ix.lessons.length : 0; const d = Object.keys(done || {}).length; const nx = ix ? Math.max(0, ix.lessons.findIndex((_, i) => !(done || {})[i])) : 0;
    return <button className="abc-home" onClick={() => go(`${kind}/${nx}`)}><Star8 size={46} className="num">{icon}</Star8>
      <span><b>{title}</b><small>{hint}</small><small>{t("lesson")} {nx + 1}{n ? ` · ${d} / ${n}` : ""}</small></span><i>→</i></button>; };
  return (
    <div className="ph-home">
      {card("phr", t("phrases"), t("phrasesHint"), pi, st.phrDone, toAr(2))}
      <button className="btn ghost ph-more" onClick={() => go("phr")}>{t("allLessons")}</button>
      {card("ayat", t("ayat"), t("ayatHint"), ai, st.ayaDone, toAr(5))}
      <button className="btn ghost ph-more" onClick={() => go("ayat")}>{t("allLessons")}</button>
    </div>);
}
