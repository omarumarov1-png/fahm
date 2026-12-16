import { useState } from "react";
import { exportProgress, importProgress, resetAll, setSetting, useStore } from "../store";
import { t } from "../i18n";
import Arabic from "../components/Arabic";
import { RECITERS } from "../data";
import Offline from "../components/Offline";
export default function Settings() {
  const s = useStore().settings; const [sure, setSure] = useState(false);
  return (
    <div className="page settings">
      <h1 className="title">{t("settings")}</h1>
      <Offline />
      <div className="set"><span>{t("language")}</span><div className="seg">{[["ru", "Русский"], ["en", "English"]].map(([v, l]) => <button key={v} aria-pressed={s.lang === v} onClick={() => setSetting("lang", v)}>{l}</button>)}</div></div>
      <div className="set"><span>{t("theme")}</span><div className="seg">{[["light", t("themeLight")], ["dark", t("themeDark")], ["auto", t("themeAuto")]].map(([v, l]) => <button key={v} aria-pressed={(s.theme || "light") === v} onClick={() => { setSetting("theme", v); setSetting("themeSet", true); }}>{l}</button>)}</div></div>
      <div className="set"><span>{t("sound")}<small className="muted block">{t("soundHint")}</small></span><div className="seg">{[[false, t("on")], [true, t("off")]].map(([v, l]) => <button key={l} aria-pressed={!!s.muted === v} onClick={() => setSetting("muted", v)}>{l}</button>)}</div></div>
      <div className="set"><span>{t("silent")}<small className="muted block">{t("silentHint")}</small></span><div className="seg">{[[false, t("off")], [true, t("on")]].map(([v, l]) => <button key={l} aria-pressed={!!s.silent === v} onClick={() => setSetting("silent", v)}>{l}</button>)}</div></div>
      <div className="set"><span>{t("listenEx")}</span><div className="seg">{[[true, t("on")], [false, t("off")]].map(([v, l]) => <button key={l} aria-pressed={s.listenEx !== false === v} onClick={() => setSetting("listenEx", v)}>{l}</button>)}</div></div>
      <div className="set"><span>{t("translit")}</span><div className="seg">{[[true, "On"], [false, "Off"]].map(([v, l]) => <button key={l} aria-pressed={s.translit === v} onClick={() => setSetting("translit", v)}>{l}</button>)}</div></div>
      <div className="set col"><span>{t("reciter")}</span><div className="seg">{Object.entries(RECITERS).map(([v, l]) => <button key={v} aria-pressed={s.reciter === v} onClick={() => { setSetting("reciter", v); setSetting("reciterSet", true); }}>{l}</button>)}</div><p className="muted small">{t("reciterNote")}</p></div>
      <div className="set col"><span>{t("textSize")}</span><input type="range" min="0.8" max="1.6" step="0.1" value={s.size} onChange={(e) => setSetting("size", +e.target.value)} />
        <Arabic size={1.6}>ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ</Arabic></div>
      <Transfer />
      <div className="set col"><span>{t("about")}</span><p className="muted small">{t("sources")}</p></div>
      <button className={"btn " + (sure ? "danger" : "ghost")} onClick={() => { if (sure) { resetAll(); setSure(false); } else setSure(true); }}>{sure ? t("resetSure") : t("reset")}</button>
    </div>
  );
}

function Transfer() {
  const [code, setCode] = useState(""); const [msg, setMsg] = useState(""); const [shown, setShown] = useState("");
  const copy = () => { const c = exportProgress(); setShown(c);
    navigator.clipboard && navigator.clipboard.writeText(c).then(() => setMsg(t("copied")), () => setMsg("")); };
  return (
    <div className="set col transfer"><span>{t("transfer")}</span><p className="muted small">{t("transferHint")}</p>
      <button className="btn" onClick={copy}>{t("copyCode")}</button>
      {shown && <textarea className="code" readOnly value={shown} onFocus={(e) => e.target.select()} rows={3} />}
      <textarea className="code" placeholder={t("pasteHere")} value={code} onChange={(e) => { setCode(e.target.value); setMsg(""); }} rows={3} />
      <button className="btn ghost" disabled={!code.trim()} onClick={() => { const ok = importProgress(code); setMsg(ok ? t("loaded") : t("badCode")); if (ok) setCode(""); }}>{t("load")}</button>
      {msg && <p className="small transfer-msg">{msg}</p>}
    </div>
  );
}
