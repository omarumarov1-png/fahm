import { useMemo, useState } from "react";
import Arabic from "../components/Arabic";
import AudioBtn from "../components/AudioBtn";
import Ayah from "../components/Ayah";
import Quiz from "../components/Quiz";
import { lessonWords, wordAudio } from "../data";
import { buildQuiz, examplesFor } from "../quiz";
import { Divider, Rosette } from "../components/Ornaments";
import { SilentBtn } from "../components/Quiz";
import { coverage, finishLesson, learn, useStore } from "../store";
import { meaning, t } from "../i18n";
import { useTop } from "../top";
export default function Lesson({ data, idx, go }) {
  const st = useStore(); const { lemmas, examples, counts, totalWords, byId } = data;
  const words = lessonWords(lemmas, idx);
  const [step, setStep] = useState(0); useTop(step);            // 0..words.length-1 = intro cards, then quiz, then result
  const [result, setResult] = useState(null);
  const [before] = useState(() => coverage(counts, totalWords, st.known));
  const quiz = useMemo(() => buildQuiz(words.map((w) => w.id), lemmas, examples, { newOnes: true }), [idx]);
  if (result) {
    const after = coverage(counts, totalWords);
    return (
      <div className="page done-page">
        <div className="burst"><Rosette size={150} /></div>
        <h1>{t("done")}</h1>
        <p className="big-num">+{((after - before) * 100).toFixed(1)}%</p>
        <p className="muted">{t("plus")}: <b>{(after * 100).toFixed(1)}%</b></p>
        <p className="score">{result.right} / {result.total}</p>
        <div className="hero-actions">
          <button className="btn big" onClick={() => go(`lesson/${idx + 1}`)}>{t("lesson")} {idx + 2} →</button>
          <button className="btn ghost" onClick={() => go("")}>{t("backHome")}</button>
        </div>
      </div>
    );
  }
  if (step >= words.length) return <Quiz questions={quiz} lemmasById={byId} onExit={() => go("")}
    onDone={(r) => { learn(words.map((w) => w.id)); finishLesson(idx, 10 + r.right * 2); setResult(r); }} />;
  const w = words[step]; const exs = examplesFor(w, examples); const ex = exs[0];
  const sName = (k) => { const s = data.surahs[+k.split(":")[0] - 1]; return st.settings.lang === "en" ? s.name : `${s.name} · ${s.ru}`; };
  return (
    <div className="page card-page">
      <div className="quiz-top"><button className="x" onClick={() => go("")}>✕</button><div className="bar"><i style={{ width: `${(step / (words.length + 1)) * 100}%` }} /></div><SilentBtn /></div>
      <div className="word-card illum" key={step}>
        <p className="ask">{t("newWord")} · {step + 1}/{words.length}</p>
        <div className="big-word"><Arabic size={3}>{w.ar}</Arabic></div>
        {ex && <AudioBtn url={wordAudio(ex.key, ex.i + 1)} big />}
        <h2 className="meaning">{meaning(w)}</h2>
        <p className="muted">{w.root ? <>{t("root")}: <Arabic size={1.15}>{w.root.split("").join(" ")}</Arabic> · </> : ""}{t("meets")} <b>{w.count}</b> {t("times")}</p>
        {w.forms.length > 1 && <p className="forms"><Arabic size={1.3}>{w.forms.join("   ·   ")}</Arabic></p>}
        {exs.length > 0 && <><Divider /><p className="ask small">{t("inSurahs")}</p>
          {exs.map((e) => <Ayah key={e.key} k={e.key} ayah={e.ayah} highlight={e.i} lemmasById={byId} label={sName(e.key)} size={1.4} />)}</>}
      </div>
      <div className="sticky-actions"><button className="btn big" onClick={() => setStep(step + 1)}>{t("next")}</button></div>
    </div>
  );
}
