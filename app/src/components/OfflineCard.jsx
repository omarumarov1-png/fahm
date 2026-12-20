// «Сделать приложение офлайн»: one button that saves the whole app (texts, lessons, all audio) for use without internet
import { useEffect } from "react";
import { useStore } from "../store";
import { useAll, checkAll, startAll, pauseAll, mb } from "../offline";
const S = {
  ru: { title: "Сделать приложение офлайн", get: "Скачать всё", resume: "Докачать", pause: "Пауза", of: "из", failed: "не скачалось",
    ready: "Приложение сохранено — работает без интернета", keep: "Пока идёт загрузка, держите приложение открытым. Можно поставить на паузу и докачать потом.", net: "Нужен интернет, чтобы скачать" },
  en: { title: "Make the app work offline", get: "Download all", resume: "Resume", pause: "Pause", of: "of", failed: "failed",
    ready: "App saved — works without internet", keep: "Keep the app open while it downloads. You can pause and resume later.", net: "Connect to the internet to download" },
};
export default function OfflineCard({ getParts, size, what }) {
  const lang = useStore().settings.lang; const L = S[lang] || S.ru; const a = useAll();
  useEffect(() => { if (!a.run) checkAll(getParts); }, []);
  const full = a.checked && a.total > 0 && a.have >= a.total && !a.run;
  if (full) return <p className="off-ok"><span aria-hidden="true">✓</span> {L.ready}</p>;
  const pct = a.run ? (a.run.n ? Math.floor((a.run.d / a.run.n) * 100) : 0) : a.total ? Math.floor((a.have / a.total) * 100) : 0;
  const started = a.total > 0 && a.have / a.total >= 0.01;
  const online = typeof navigator === "undefined" || navigator.onLine !== false;
  return (
    <section className="off-card">
      <div className="off-head">
        <span className="off-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1-.5 7.97M12 11v9m0 0-3.2-3.2M12 20l3.2-3.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        <div><b>{L.title}</b><small>{what(lang)} · {mb(size)}</small></div>
      </div>
      {(a.run || started) && <div className="pack-bar"><i style={{ width: pct + "%" }} /></div>}
      <div className="off-row">
        <span className="small">{a.run ? `${a.run.d} ${L.of} ${a.run.n || "…"}${a.run.f ? ` · ${a.run.f} ${L.failed}` : ""}` : !online ? L.net : started ? `${pct}%` : ""}</span>
        {a.run ? <button className="btn ghost sm" onClick={pauseAll}>{L.pause}</button>
          : <button className="btn sm" disabled={!online} onClick={() => startAll(getParts)}>{started ? L.resume : L.get}</button>}
      </div>
      {a.run && <p className="small muted off-keep">{L.keep}</p>}
    </section>
  );
}
