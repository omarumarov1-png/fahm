import { useState } from "react";
import TrText from "./TrText";
import WordSheet from "./WordSheet";
import { AyahEnd } from "./Ornaments";
import { useStore } from "../store";
import { ayahTr } from "../i18n";
// Mushaf-style page: the surah flows as continuous Arabic with ayah medallions; the translation follows each passage
// (passages of ~40 words, so the meaning stays next to its text). Every word is tappable.
export default function SurahText({ s, verses, lemmasById, cur, target, sel, onPick }) {
  const st = useStore(); const [sheet, setSheet] = useState(null);
  const groups = []; let g = [], n = 0;
  verses.forEach((v) => { g.push(v); n += v.w.length; if (n >= 40) { groups.push(g); g = []; n = 0; } });
  if (g.length) groups.push(g);
  return (
    <div className="chumash">
      {groups.map((pv, gi) => (
        <section key={gi} className="para">
          <p className="heb-flow ar-flow" dir="rtl" lang="ar">
            {pv.map((v) => (
              <span key={v.a} id={`ay-${v.a}`} className={"pv" + (cur === v.a || target === v.a ? " target" : "") + (sel && sel.has(v.a) ? " picked" : "")}>
                {v.w.map((w, i) => <span key={i}><button className={"fw ar" + (w[3] && st.known[w[3]] ? " kn" : "")} style={{ fontSize: `calc(1.5em * ${st.settings.size})` }} onClick={() => setSheet({ w, i, v })}>{w[0]}</button> </span>)}
                <AyahEnd n={v.a} onPick={onPick} picked={sel && sel.has(v.a)} />{" "}
              </span>
            ))}
          </p>
          {st.settings.showTr && <p className="tr-flow">{pv.map((v) => <span key={v.a}><TrText text={ayahTr(v)} n={v.a} /> </span>)}</p>}
          {gi < groups.length - 1 && <div className="para-mark open"><span /><span className="pm-dot">۞</span><span /></div>}
        </section>
      ))}
      {sheet && <WordSheet w={sheet.w} k={`${s}:${sheet.v.a}`} i={sheet.i} lemma={sheet.w[3] && lemmasById[sheet.w[3]]} verse={sheet.v} onClose={() => setSheet(null)} />}
    </div>
  );
}
