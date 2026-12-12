// Builds a mixed exercise set for given lemma ids. Every item is grounded in real Quran data.
import { lemmaIndexIn, wordAudio } from "./data";
import { getState } from "./store";
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);

function distractors(target, pool, n = 3) {
  const same = pool.filter((l) => l.id !== target.id && l.pos === target.pos && l.ru !== target.ru);
  const other = pool.filter((l) => l.id !== target.id && l.pos !== target.pos);
  return pick(same.length >= n ? same : [...same, ...other], n);
}
// first example ayah where the lemma really occurs, with the word's index
export function examplesFor(lemma, examples) {
  const out = [];
  for (const k of lemma.ex) { const a = examples[k]; if (!a) continue; const i = lemmaIndexIn(a, lemma.id); if (i >= 0) out.push({ key: k, ayah: a, i }); }
  return out;
}
export const exampleFor = (lemma, examples, random = false) => { const all = examplesFor(lemma, examples); return all.length ? all[random ? Math.floor(Math.random() * all.length) : 0] : null; };
export function buildQuiz(ids, lemmas, examples, { pool, newOnes = false } = {}) {
  const byId = Object.fromEntries(lemmas.map((l) => [l.id, l]));
  const targets = ids.map((id) => byId[id]).filter(Boolean);
  const P = pool || lemmas.slice(0, Math.max(40, Math.max(...ids) + 20));
  const qs = [];
  targets.forEach((l, n) => {
    const ex = exampleFor(l, examples, true);
    const opts = (k) => shuffle([l, ...distractors(l, P)]).map((o) => ({ id: o.id, ...k(o) }));
    const kinds = newOnes ? ["meaning", "arabic", ex ? "context" : "meaning", ex ? "listen" : "arabic"] : [["meaning", "arabic", "context", "listen"][(n + Date.now()) % 4]];
    kinds.forEach((kind) => {
      if ((kind === "context" || kind === "listen") && !ex) kind = "meaning";
      if (kind === "listen" && (getState().settings.silent || getState().settings.muted || !getState().settings.listenEx)) kind = "arabic";   // listening exercises off / silent mode
      qs.push({ kind, id: l.id, lemma: l, ex, options: kind === "arabic" || kind === "listen" ? opts((o) => ({ ar: o.ar })) : opts((o) => ({ ru: o.ru, en: o.en })),
        audio: ex ? wordAudio(ex.key, ex.i + 1) : null });
    });
  });
  let out = shuffle(qs);
  if (targets.length >= 4) out.splice(Math.min(out.length, Math.floor(out.length / 2)), 0, { kind: "match", pairs: pick(targets, Math.min(5, targets.length)) });
  return out;
}
