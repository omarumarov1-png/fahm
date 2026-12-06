import { useMemo, useState } from "react";
import Quiz from "../components/Quiz";
import { buildQuiz } from "../quiz";
import { addXp, dueIds } from "../store";
import { t } from "../i18n";
import { Rosette } from "../components/Ornaments";
export default function Review({ data, go }) {
  const { lemmas, examples, byId } = data;
  const [ids] = useState(() => dueIds().sort(() => Math.random() - 0.5).slice(0, 12));
  const [done, setDone] = useState(null);
  const qs = useMemo(() => buildQuiz(ids, lemmas, examples, { pool: lemmas.filter((l) => l.id <= Math.max(40, ...ids, 0) + 10) }), [ids]);
  if (!ids.length) return <div className="page center"><p className="muted">{t("nothingDue")}</p><button className="btn" onClick={() => go("")}>{t("backHome")}</button></div>;
  if (done) return <div className="page done-page"><div className="burst"><Rosette size={150} /></div><h1>{done.right} / {done.total}</h1><button className="btn big" onClick={() => go("")}>{t("backHome")}</button></div>;
  return <Quiz questions={qs} lemmasById={byId} onExit={() => go("")} onDone={(r) => { addXp(r.right * 2); setDone(r); }} />;
}
