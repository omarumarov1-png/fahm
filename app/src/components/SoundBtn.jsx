// Global sound switch: off = nothing plays (recordings and device voice), listening exercises are skipped.
import { setSetting, useStore } from "../store";
import { stop } from "../audio";
import { t } from "../i18n";
export default function SoundBtn({ className = "" }) {
  const off = !!useStore().settings.muted;
  return <button className={"x snd " + className + (off ? " off" : "")} aria-pressed={!off} aria-label={off ? t("soundOff") : t("soundOn")} title={off ? t("soundOff") : t("soundOn")}
    onClick={() => { if (!off) stop(); setSetting("muted", !off); }}>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />{off
      ? <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />}</svg></button>;
}
