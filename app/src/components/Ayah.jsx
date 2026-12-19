import { useState } from "react";
import Arabic from "./Arabic";
import AudioBtn from "./AudioBtn";
import WordSheet from "./WordSheet";
import TrText from "./TrText";
import { ayahAudio } from "../data";
import { AyahEnd } from "./Ornaments";
import { useStore } from "../store";
import { ayahTr, glossIsFallback, t, wordGloss } from "../i18n";
// A verse rendered word by word (+ transliteration, + interlinear gloss). Tap a word for its meaning.
export default function Ayah({ k, ayah, highlight = -1, lemmasById, showTr = true, size = 1.5, hideIndex = -1, label, plain, gloss, onPick, picked }) {
  const st = useStore(); const [sheet, setSheet] = useState(null);
  const showGloss = gloss ?? st.settings.gloss; const tr = ayahTr(ayah);
  return (
    <div className={"ayah" + (plain ? " plain" : "") + (picked ? " picked" : "")}>
      {label && <div className="ayah-label"><span>{label}</span><span className="muted">{k}</span></div>}
      <div className="ayah-words" dir="rtl">
        {ayah.w.map((w, i) => {
          const known = w[3] && st.known[w[3]]; const fb = glossIsFallback(w, lemmasById);
          return (
            <button key={i} className={"w" + (i === highlight ? " hi" : "") + (known && i !== highlight ? " kn" : "")} onClick={() => setSheet({ w, i })}>
              <Arabic size={size}>{i === hideIndex ? "‒ ‒ ‒" : w[0]}</Arabic>
              {st.settings.translit && i !== hideIndex && <small className="tl">{w[1]}</small>}
              {showGloss && i !== hideIndex && <small className={"gl" + (fb ? " fb" : "")}>{wordGloss(w, lemmasById)}</small>}
            </button>
          );
        })}
        <AyahEnd n={+k.split(":")[1]} onPick={onPick} picked={picked} />
      </div>
      <div className="ayah-foot">
        <AudioBtn url={ayahAudio(k)} />
        {showTr && tr && <p className="tr"><TrText text={tr} /></p>}
      </div>
      {sheet && <WordSheet w={sheet.w} k={k} i={sheet.i} lemma={sheet.w[3] && lemmasById[sheet.w[3]]} verse={ayah} onClose={() => setSheet(null)} />}
      {showTr && tr && !plain && <p className="src">{t("kuliev")}</p>}
    </div>
  );
}
