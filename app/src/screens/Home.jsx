import SoundBtn from "../components/SoundBtn";
import OfflineCard from "../components/OfflineCard";
import { allFor } from "../components/Offline";
import { RECITERS } from "../data";
import Ring from "../components/Ring";
import Arabic from "../components/Arabic";
import { Rosette, Star8, toAr, Divider } from "../components/Ornaments";
import { lessonCount, lessonWords } from "../data";
import Ayah from "../components/Ayah";
import { coverage, dueIds, setSetting, streak, useStore } from "../store";
import { meaning, t } from "../i18n";
import { CoursesHome } from "./Phrases";
export default function Home({ data, go }) {
  const st = useStore(); const { lemmas, counts, totalWords } = data;
  const cov = coverage(counts, totalWords, st.known); const n = lessonCount(lemmas);
  const next = [...Array(n).keys()].find((i) => !st.lessonsDone[i]) ?? n - 1;
  const due = dueIds().length;
  return (
    <div className="page home">
      <div className="top-tools"><SoundBtn />{(() => { const dark = st.settings.theme === "dark";
        return <button className="x moon" aria-label={dark ? t("themeLight") : t("night")} title={dark ? t("themeLight") : t("night")} onClick={() => { setSetting("theme", dark ? "light" : "dark"); setSetting("themeSet", true); }}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{dark
            ? <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></g>
            : <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />}</svg></button>; })()}</div>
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
      <OfflineCard key={st.settings.reciter} {...allFor(st.settings.reciter in RECITERS ? st.settings.reciter : "Ghamadi_40kbps")} />
      {st.lastRead && (() => { const m = data.surahs[st.lastRead.s - 1];
        return <button className="resume" onClick={() => go(`read/${st.lastRead.s}/${st.lastRead.a}`)}><span className="resume-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zm0 0v13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg></span>
          <span className="resume-t"><small>{t("continueReading")}</small><b>{m.name} · {st.lastRead.s}:{st.lastRead.a}</b></span><Arabic size={1.25}>{m.ar}</Arabic></button>; })()}
      {(() => { // verse of the day: same short ayah for everyone on a given date
        const keys = Object.keys(data.examples).filter((k) => { const n = data.examples[k].w.length; return n >= 4 && n <= 10; }).sort();
        const k = keys[(Math.floor(Date.now() / 86400000) * 7919) % keys.length]; if (!k) return null; const [su, ay] = k.split(":"); const m = data.surahs[+su - 1];
        return <><Divider /><h2 className="sec">{t("verseDay")}</h2>
          <div className="vday"><Ayah k={k} ayah={data.examples[k]} lemmasById={data.byId} label={st.settings.lang === "en" ? m.name : `${m.name} · ${m.ru}`} size={1.45} />
            <button className="btn ghost vday-go" onClick={() => go(`read/${su}/${ay}`)}>{t("openSurah")} →</button></div></>;
      })()}
      <Divider /><h2 className="sec">{t("coursesSec")}</h2>
      <CoursesHome go={go} />
      <Divider /><h2 className="sec">{t("keys")}</h2>
      <p className="hint">{t("keysHint")}</p>
      <div className="keys-row">{data.affixes.lessons.map((ids, i) => { const done = (st.keysDone || {})[i];
        return <button key={i} className={"key-node" + (done ? " done" : "")} onClick={() => go(`keys/${i}`)}><Star8 size={44} className="num">{done ? "✓" : toAr(i + 1)}</Star8>
          <Arabic size={1.15}>{ids.map((id) => data.affixes.items.find((x) => x.id === id).ar).join(" ")}</Arabic></button>; })}</div>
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
