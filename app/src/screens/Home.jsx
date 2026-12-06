import Ring from "../components/Ring";
import Arabic from "../components/Arabic";
import { Rosette, Star8, toAr, Divider } from "../components/Ornaments";
import { lessonCount, lessonWords } from "../data";
import { coverage, dueIds, streak, useStore } from "../store";
import { meaning, t } from "../i18n";
export default function Home({ data, go }) {
  const st = useStore(); const { lemmas, counts, totalWords } = data;
  const cov = coverage(counts, totalWords, st.known); const n = lessonCount(lemmas);
  const next = [...Array(n).keys()].find((i) => !st.lessonsDone[i]) ?? n - 1;
  const due = dueIds().length;
  return (
    <div className="page home">
      <section className="hero">
        <div className="medallion"><Rosette /><Ring value={cov} size={176}><b>{(cov * 100).toFixed(1)}%</b><span>{t("ofQuran")}</span></Ring></div>
        <p className="hero-sub">{t("know")} <b>{(cov * 100).toFixed(1)}%</b> {t("ofQuran")}</p>
        <div className="stats">
          <div><b>{Object.keys(st.known).length}</b><span>{t("words")}</span></div>
          <div><b>{streak(st.days)}</b><span>{t("streak")}</span></div>
          <div><b>{st.xp}</b><span>{t("xp")}</span></div>
        </div>
        <div className="hero-actions">
          <button className="btn big" onClick={() => go(`lesson/${next}`)}>{st.lessonsDone[0] ? t("continue") : t("start")} · {t("lesson")} {next + 1}</button>
          {due > 0 && <button className="btn alt" onClick={() => go("review")}>{t("review")} · {due}</button>}
        </div>
      </section>
      <Divider /><h2 className="sec">{t("path")}</h2>
      <div className="path">
        {[...Array(n).keys()].map((i) => {
          const ws = lessonWords(lemmas, i); const done = st.lessonsDone[i]; const open = i <= next;
          const part = i % 10 === 0 ? <div key={"p" + i} className="part"><Star8 size={30} className="part-star">{toAr(i / 10 + 1)}</Star8><span>{t("part")} {i / 10 + 1} · {t("wordsRange")} {i * 5 + 1}–{Math.min(lemmas.length, i * 5 + 50)}</span></div> : null;
          return [part,
            <button key={i} className={"node" + (done ? " done" : "") + (i === next ? " cur" : "") + (open ? "" : " locked")} onClick={() => open && go(`lesson/${i}`)} title={open ? "" : t("locked")}>
              <Star8 size={52} className="num">{done ? "✓" : toAr(i + 1)}</Star8>
              <span className="node-words"><Arabic size={1.15}>{ws.map((w) => w.ar).join("  ·  ")}</Arabic><small>{ws.map((w) => meaning(w)).join(", ")}</small></span>
            </button>];
        })}
      </div>
    </div>
  );
}
