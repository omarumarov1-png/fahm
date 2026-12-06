import { useState } from "react";
import Arabic from "./Arabic";
import AudioBtn from "./AudioBtn";
import WordSheet from "./WordSheet";
import { ayahAudio } from "../data";
import { AyahEnd } from "./Ornaments";
import { useStore } from "../store";
import { ayahTr, t } from "../i18n";
// A verse rendered word by word. highlight = word index; known words get a soft tint; tap a word for its meaning.
export default function Ayah({ k, ayah, highlight = -1, lemmasById, showTr = true, size = 1.5, hideIndex = -1, label, plain }) {
  const st = useStore(); const [sheet, setSheet] = useState(null);
  return (
    <div className={"ayah" + (plain ? " plain" : "")}>
      {label && <div className="ayah-label"><span>{label}</span><span className="muted">{k}</span></div>}
      <div className="ayah-words" dir="rtl">
        {ayah.w.map((w, i) => {
          const known = w[3] && st.known[w[3]];
          return (
            <button key={i} className={"w" + (i === highlight ? " hi" : "") + (known && i !== highlight ? " kn" : "")} onClick={() => setSheet({ w, i })}>
              <Arabic size={size}>{i === hideIndex ? "‒ ‒ ‒" : w[0]}</Arabic>
              {st.settings.translit && i !== hideIndex && <small className="tl">{w[1]}</small>}
            </button>
          );
        })}
        <AyahEnd n={+k.split(":")[1]} />
      </div>
      <div className="ayah-foot">
        <AudioBtn url={ayahAudio(k)} />
        {showTr && <p className="tr">{ayahTr(ayah)}</p>}
      </div>
      {sheet && <WordSheet w={sheet.w} k={k} i={sheet.i} lemma={sheet.w[3] && lemmasById[sheet.w[3]]} onClose={() => setSheet(null)} />}
      {showTr && <p className="src">{t("kuliev")}</p>}
    </div>
  );
}
