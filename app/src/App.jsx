import { useEffect, useState } from "react";
import { loadAffixes, loadExamples, loadLemmas, loadSurahs } from "./data";
import Keys from "./screens/Keys";
import { useStore } from "./store";
import { t } from "./i18n";
import Home from "./screens/Home";
import Lesson from "./screens/Lesson";
import Review from "./screens/Review";
import { Surah, SurahList } from "./screens/Reader";
import Settings from "./screens/Settings";
import { AyatLesson, AyatList, PhraseLesson, PhraseList } from "./screens/Phrases";
import { autoAll } from "./offline";
import { allFor } from "./components/Offline";
import { getState } from "./store";
import { RECITERS } from "./data";
const I = {
  home: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>,
  read: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zm0 0v13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>,
  review: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  settings: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" strokeWidth="2"/></svg>,
};
const route = () => location.hash.replace(/^#\/?/, "");
export default function App() {
  const st = useStore();
  useEffect(() => { const tm = setTimeout(() => { const r = getState().settings.reciter; autoAll(allFor(r in RECITERS ? r : "Ghamadi_40kbps").getParts); }, 4000); return () => clearTimeout(tm); }, []);   // offline by default
  useEffect(() => { const th = st.settings.theme || "auto"; if (th === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", th); }, [st.settings.theme]);
  const [r, setR] = useState(route()); const [data, setData] = useState(null); const [err, setErr] = useState(null);
  useEffect(() => { const f = () => { setR(route()); if (!/^read\/\d+\/\d+/.test(route())) window.scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { Promise.all([loadLemmas(), loadExamples(), loadSurahs(), loadAffixes()]).then(([L, ex, s, af]) =>
    setData({ ...L, examples: ex, surahs: s, affixes: af, byId: Object.fromEntries(L.lemmas.map((l) => [l.id, l])), lemmas: L.lemmas })).catch(setErr); }, []);
  const go = (p) => { location.hash = "/" + p; };
  if (err) return <div className="page center"><p>Не удалось загрузить данные. Проверьте интернет и обновите страницу.</p></div>;
  if (!data) return <div className="page center"><div className="spinner" /></div>;
  const [a, b, c] = r.split("/");
  const full = a === "lesson" || a === "review" || a === "keys" || ((a === "phr" || a === "ayat") && b !== undefined && b !== "");
  let screen;
  if (a === "lesson") screen = b < Math.ceil(data.lemmas.length / 5) ? <Lesson key={b} data={data} idx={+b} go={go} /> : <Home data={data} go={go} />;
  else if (a === "review") screen = <Review data={data} go={go} />;
  else if (a === "keys") screen = <Keys key={b} data={data} idx={Math.min(+b || 0, data.affixes.lessons.length - 1)} go={go} />;
  else if (a === "read") screen = b ? <Surah data={data} s={Math.min(Math.max(1, +b || 1), 114)} v={+c || 0} go={go} /> : <SurahList data={data} go={go} />;
  else if (a === "phr") screen = b ? <PhraseLesson key={b} data={data} idx={Math.max(0, +b || 0)} go={go} /> : <PhraseList data={data} go={go} />;
  else if (a === "ayat") screen = b ? <AyatLesson key={b} data={data} idx={Math.max(0, +b || 0)} go={go} /> : <AyatList data={data} go={go} />;
  else if (a === "settings") screen = <Settings />;
  else screen = <Home data={data} go={go} />;
  const tab = (id, label, icon) => <button aria-current={(a || "") === id} onClick={() => go(id)}><span className="ti">{icon}</span>{label}</button>;
  return (
    <div className={"app" + (full ? " full" : "")}>
      <main>{screen}</main>
      {!full && <nav className="tabs">{tab("", t("home"), I.home)}{tab("read", t("read"), I.read)}{tab("review", t("review"), I.review)}{tab("settings", t("settings"), I.settings)}</nav>}
    </div>
  );
}
