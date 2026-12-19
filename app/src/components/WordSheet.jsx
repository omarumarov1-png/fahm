import { createPortal } from "react-dom";
import Arabic from "./Arabic";
import TrText from "./TrText";
import AudioBtn from "./AudioBtn";
import { wordAudio, WORDS_PER_LESSON, AFFIX } from "../data";
import { ayahTr, cleanGloss, meaning, t } from "../i18n";
import { useStore } from "../store";
import CopyBtn, { ayahText, ayahWithRef } from "./CopyBtn";
export default function WordSheet({ w, k, i, lemma, verse, onClose }) {
  const st = useStore();
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="grip" />
        <div className="sheet-top"><Arabic size={2.2}>{w[0]}</Arabic><AudioBtn url={wordAudio(k, i + 1)} big /></div>
        {st.settings.translit && <p className="tl-big">{w[1]}</p>}
        <p className="wbw">{cleanGloss(w[2])}</p>
        {w[4] && <div className="chips">{w[4].split(",").map((id, n) => AFFIX[id] && <span key={n} className={"chip " + AFFIX[id].kind}><Arabic size={1.25}>{AFFIX[id].ar}</Arabic> {meaning(AFFIX[id])}</span>)}</div>}
        {lemma ? (
          <div className="lemma-box">
            <div><Arabic size={1.4}>{lemma.ar}</Arabic> — <b>{meaning(lemma)}</b></div>
            <div className="muted">{lemma.root ? <>{t("root")}: <Arabic size={1.15}>{lemma.root.split("").join(" ")}</Arabic> · </> : ""}{t("meets")} {lemma.count} {t("times")}</div>
            <div className="muted">{st.known[lemma.id] ? "✓ " + t("learned") : `${t("learnThis")} ${Math.floor((lemma.id - 1) / WORDS_PER_LESSON) + 1}`}</div>
          </div>
        ) : null}
        {verse && ayahTr(verse) && <p className="sheet-tr"><TrText text={ayahTr(verse)} n={+k.split(":")[1]} /></p>}
        {verse && <div className="sheet-copy"><CopyBtn get={() => (k ? ayahWithRef(k, verse) : ayahText(verse))} label={st.settings.lang === "en" ? "Copy ayah" : "Копировать аят"} /></div>}
        <button className="btn ghost" onClick={onClose}>OK</button>
      </div>
    </div>, document.body);
}
