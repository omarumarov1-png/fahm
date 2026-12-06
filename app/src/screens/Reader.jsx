import { useEffect, useState } from "react";
import Arabic from "../components/Arabic";
import Ayah from "../components/Ayah";
import { SurahBanner, Star8, toAr, Divider } from "../components/Ornaments";
import { loadSurah, loadSurahStats, ayahAudio } from "../data";
import { play, stop } from "../audio";
import { useStore } from "../store";
import { t } from "../i18n";
const pct = (stat, known) => { let n = 0; for (const id in stat.c) if (known[id]) n += stat.c[id]; return n / stat.t; };
export function SurahList({ data, go }) {
  const st = useStore(); const [stats, setStats] = useState(null);
  useEffect(() => { loadSurahStats().then(setStats); }, []);
  return (
    <div className="page">
      <h1 className="title">{t("surahs")}</h1><Divider />
      <div className="slist">
        {data.surahs.map((s) => { const p = stats ? pct(stats[s.s - 1], st.known) : 0;
          return (
            <button key={s.s} className="srow" onClick={() => go(`read/${s.s}`)}>
              <Star8 size={44} className="snum">{toAr(s.s)}</Star8>
              <span className="sname"><b>{s.name}</b><small>{st.settings.lang === "en" ? s.en : s.ru} · {s.verses}</small></span>
              <span className="sright"><Arabic size={1.3}>{s.ar}</Arabic><span className="mini"><i style={{ width: `${p * 100}%` }} /></span></span>
            </button>
          ); })}
      </div>
    </div>
  );
}
export function Surah({ data, s, go }) {
  const [d, setD] = useState(null); const st = useStore(); const [cur, setCur] = useState(0);
  useEffect(() => { setD(null); setCur(0); loadSurah(s).then(setD); window.scrollTo(0, 0); return () => stop(); }, [s]);
  const playFrom = (a) => {
    if (!d || a > d.v.length) { setCur(0); return; }
    setCur(a); const el = document.getElementById(`ay-${a}`); el && el.scrollIntoView({ behavior: "smooth", block: "center" });
    play(ayahAudio(`${s}:${a}`), () => { setCur((c) => { if (c === a) setTimeout(() => playFrom(a + 1), 120); return c; }); });
  };
  const toggle = () => { if (cur) { stop(); setCur(0); } else playFrom(1); };
  const meta = data.surahs[s - 1];
  if (!d) return <div className="page center"><div className="spinner" /></div>;
  let tot = 0, kn = 0; d.v.forEach((v) => v.w.forEach((w) => { tot++; if (w[3] && st.known[w[3]]) kn++; }));
  return (
    <div className="page reader">
      <div className="reader-head"><button className="x" onClick={() => go("read")}>←</button><span className="muted">{meta.name} · {Math.round((kn / tot) * 100)}% {t("understood")}</span></div>
      <SurahBanner ar={"سُورَةُ " + meta.ar} sub={`${st.settings.lang === "en" ? meta.en : meta.ru} · ${meta.verses} ${t("ayahs")}`} num={s} />
      <p className="hint">{t("tapWord")}</p>
      {s !== 1 && s !== 9 && <p className="basmala"><Arabic size={1.7}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</Arabic></p>}
      <div className="listen-bar"><button className={"btn listen" + (cur ? " on" : "")} onClick={toggle}>{cur ? `■ ${t("stopSurah")} · ${cur}/${d.v.length}` : `▶ ${t("listenSurah")}`}</button></div>
      <div className="mushaf">{d.v.map((v) => <div key={v.a} id={`ay-${v.a}`} className={cur === v.a ? "playing" : ""}><Ayah k={`${s}:${v.a}`} ayah={v} lemmasById={data.byId} size={1.5} plain /></div>)}</div>
      <Divider />
      <div className="reader-nav">
        {s > 1 && <button className="btn ghost" onClick={() => go(`read/${s - 1}`)}>← {data.surahs[s - 2].name}</button>}
        {s < 114 && <button className="btn ghost" onClick={() => go(`read/${s + 1}`)}>{data.surahs[s].name} →</button>}
      </div>
    </div>
  );
}
