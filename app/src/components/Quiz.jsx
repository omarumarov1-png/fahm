import { useEffect, useMemo, useRef, useState } from "react";
import Arabic from "./Arabic";
import AudioBtn from "./AudioBtn";
import Ayah from "./Ayah";
import { meaning, t } from "../i18n";
import { grade, setSetting, useStore } from "../store";
import { play, waitAudio, cancelWait, prefetch } from "../audio";
import SegWord from "./SegWord";
import SilentBtn from "./SoundBtn";
import { useTop } from "../top";
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* not supported */ } };

// Runs a list of questions; calls onDone({right, total}) at the end.
export default function Quiz({ questions, lemmasById, onDone, onExit }) {
  const [i, setI] = useState(0); useTop(i);
  const [picked, setPicked] = useState(null);   // option index
  const [score, setScore] = useState({ right: 0, total: 0 });
  const q = questions[i];
  const progress = (i + (picked !== null ? 1 : 0)) / questions.length;
  const timer = useRef(null); const latest = useRef(null);
  const next = () => { cancelWait(timer.current); timer.current = null; setPicked(null); if (i + 1 >= questions.length) onDone(latest.current || score); else setI(i + 1); };
  useEffect(() => () => cancelWait(timer.current), []);
  useEffect(() => { prefetch(questions.map((x) => x.audio)); }, []);
  const nextRef = useRef(next); nextRef.current = next;
  const answer = (k) => {
    if (picked !== null) return;
    const ok = q.options[k].id === q.id; setPicked(k);
    grade(q.id, ok); buzz(ok ? 15 : [30, 40, 30]);
    setScore((s) => { const n = { right: s.right + (ok ? 1 : 0), total: s.total + 1 }; latest.current = n; return n; });
    if (q.audio && (q.kind === "meaning" || q.kind === "arabic")) play(q.audio, null, { auto: true });   // hear the word after answering (off in silent mode)
    timer.current = waitAudio(ok ? 550 : 1200, () => nextRef.current());      // move on by itself once the word has been heard in full; a tap skips the wait
  };
  return (
    <div className="quiz">
      <div className="quiz-top">
        <button className="x" onClick={onExit} aria-label="close">✕</button>
        <div className="bar"><i style={{ width: `${progress * 100}%` }} /></div>
        <SilentBtn />
      </div>
      <div className="q" key={i}>
        {q.kind === "match" ? <Match pairs={q.pairs} onFinish={(ok) => { setScore((s) => { const n = { right: s.right + ok, total: s.total + q.pairs.length }; latest.current = n; return n; }); setTimeout(() => nextRef.current(), 0); }} />
          : <Question q={q} picked={picked} answer={answer} lemmasById={lemmasById} />}
      </div>
      {picked !== null && q.kind !== "match" && (
        <button className={"verdict " + (q.options[picked].id === q.id ? "good" : "bad")} onClick={next} aria-label={t("next")}>
          <span>{q.options[picked].id === q.id ? <b>{t("correct")}</b> : <><b>{t("wrong")}</b> <Arabic>{q.lemma.ar}</Arabic> — {meaning(q.lemma)}</>}</span>
          <i className="verdict-timer" style={{ animationDuration: q.options[picked].id === q.id ? "550ms" : "1200ms" }} />
        </button>
      )}
    </div>
  );
}

export { SilentBtn };
function Question({ q, picked, answer, lemmasById }) {
  const l = q.lemma;
  const heads = {
    meaning: () => <><p className="ask">{t("choose")}</p><div className="big-word"><Arabic size={2.6}>{l.ar}</Arabic></div></>,
    arabic: () => <><p className="ask">{t("chooseAr")}</p><div className="big-word plain">{meaning(l)}</div></>,
    listen: () => <><p className="ask">{t("listen")}</p><div className="big-word"><AudioBtn url={q.audio} big label="▶" /></div></>,
    affix: () => q.ex && <><p className="ask">{t("whatPart")}</p><div className="big-word"><SegWord segs={q.ex.segs} hi={q.ex.hi} size={2.6} /><small className="muted">{q.ex.k}</small></div></>,
    context: () => <><p className="ask">{t("inContext")}</p><Ayah k={q.ex.key} ayah={q.ex.ayah} highlight={q.ex.i} lemmasById={lemmasById} showTr={false} size={1.45} /></>,
  };
  const head = heads[q.kind] ? heads[q.kind]() : null;
  const ar = q.kind === "arabic" || q.kind === "listen";
  return (
    <>
      {head}
      <div className={"opts" + (ar ? " ar-opts" : "")}>
        {q.options.map((o, k) => {
          const state = picked === null ? "" : o.id === q.id ? " right" : k === picked ? " wrongpick" : " dim";
          return <button key={k} className={"opt" + state} onClick={() => answer(k)}>{ar ? <Arabic size={1.7}>{o.ar}</Arabic> : meaning(o)}</button>;
        })}
      </div>
    </>
  );
}

function Match({ pairs, onFinish }) {
  const left = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs]);
  const right = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs]);
  const [sel, setSel] = useState(null), [done, setDone] = useState({}), [bad, setBad] = useState(null), [miss, setMiss] = useState(0);
  useEffect(() => { if (Object.keys(done).length === pairs.length) { const tm = setTimeout(() => onFinish(Math.max(0, pairs.length - miss)), 280); return () => clearTimeout(tm); } }, [done]);
  const tap = (side, id) => {
    if (done[id]) return;
    if (!sel || sel.side === side) { setSel({ side, id }); return; }
    if (sel.id === id) { setDone((d) => ({ ...d, [id]: true })); grade(id, true); buzz(15); setSel(null); }
    else { setBad([sel.id, id]); setMiss((m) => m + 1); buzz([30, 40, 30]); setTimeout(() => setBad(null), 500); setSel(null); }
  };
  const cls = (side, id) => "opt" + (done[id] ? " right gone" : "") + (sel && sel.side === side && sel.id === id ? " sel" : "") + (bad && bad.includes(id) && !done[id] ? " shake" : "");
  return (
    <>
      <p className="ask">{t("match")}</p>
      <div className="match">
        <div>{left.map((l) => <button key={l.id} className={cls("a", l.id)} onClick={() => tap("a", l.id)}><Arabic size={1.6}>{l.ar}</Arabic></button>)}</div>
        <div>{right.map((l) => <button key={l.id} className={cls("m", l.id)} onClick={() => tap("m", l.id)}>{meaning(l)}</button>)}</div>
      </div>
    </>
  );
}
