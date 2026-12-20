import { useMemo, useState } from "react";
import Arabic from "../components/Arabic";
import Ayah from "../components/Ayah";
import Quiz from "../components/Quiz";
import SegWord from "../components/SegWord";
import { Divider, Rosette } from "../components/Ornaments";
import { finishKeys, useStore } from "../store";
import { meaning, t } from "../i18n";
import { useTop } from "../top";
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
// lemma-like objects so the shared Quiz can run them (ids are strings → never enter the word SRS)
const asLemma = (it) => ({ id: "a:" + it.id, ar: it.ar, ru: it.ru, en: it.en, pos: it.kind, it });
function buildKeysQuiz(items, all) {
  const qs = [];
  items.forEach((it) => {
    const l = asLemma(it); const others = shuffle(all.filter((o) => o.id !== it.id && o.kind === it.kind)).slice(0, 3).map(asLemma);
    const opts = shuffle([l, ...others]);
    it.ex.forEach((e, n) => { if (n < 2) qs.push({ kind: "affix", id: l.id, lemma: l, ex: e, options: opts.map((o) => ({ id: o.id, ru: o.ru, en: o.en })) }); });
    qs.push({ kind: "arabic", id: l.id, lemma: l, options: shuffle([l, ...others]).map((o) => ({ id: o.id, ar: o.ar })) });
  });
  const out = shuffle(qs); out.splice(Math.floor(out.length / 2), 0, { kind: "match", pairs: items.map(asLemma) });
  return out;
}
export default function Keys({ data, idx, go }) {
  const st = useStore(); const { affixes, examples, byId } = data;
  const items = affixes.lessons[idx].map((id) => affixes.items.find((x) => x.id === id));
  const [step, setStep] = useState(0); useTop(step); const [result, setResult] = useState(null);
  const quiz = useMemo(() => buildKeysQuiz(items, affixes.items), [idx]);
  if (result) return (
    <div className="page done-page"><div className="burst"><Rosette size={150} /></div><h1>{t("done")}</h1><p className="score">{result.right} / {result.total}</p>
      <div className="hero-actions">{idx + 1 < affixes.lessons.length && <button className="btn big" onClick={() => go(`keys/${idx + 1}`)}>{t("keys")} {idx + 2} →</button>}<button className="btn ghost" onClick={() => go("")}>{t("backHome")}</button></div></div>);
  if (step >= items.length) return <Quiz questions={quiz} lemmasById={byId} onExit={() => go("")} onDone={(r) => { finishKeys(idx); setResult(r); }} />;
  const it = items[step];
  return (
    <div className="page card-page">
      <div className="quiz-top"><button className="x" onClick={() => go("")}>✕</button><div className="bar"><i style={{ width: `${(step / (items.length + 1)) * 100}%` }} /></div></div>
      <div className="word-card illum" key={step}>
        <p className="ask">{it.kind === "pre" ? t("prefix") : t("suffix")} · {step + 1}/{items.length}</p>
        <div className="big-word"><Arabic size={3}>{it.ar}</Arabic></div>
        <h2 className="meaning">{meaning(it)}</h2>
        <p className="muted">{t("meets")} <b>{it.count}</b> {t("times")}</p>
        <Divider /><p className="ask small">{t("keyExamples")}</p>
        {it.ex.map((e) => { const a = examples[e.k]; const s = data.surahs[+e.k.split(":")[0] - 1];
          return (<div key={e.k} className="key-ex"><div className="key-word"><SegWord segs={e.segs} hi={e.hi} size={2.1} /></div>
            {a && <Ayah k={e.k} ayah={a} highlight={e.wi} lemmasById={byId} label={st.settings.lang === "en" ? s.name : `${s.name} · ${s.ru}`} size={1.4} />}</div>); })}
      </div>
      <div className="sticky-actions"><button className="btn big" onClick={() => setStep(step + 1)}>{t("next")}</button></div>
    </div>
  );
}
