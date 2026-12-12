// Static data shipped with the app (built by ~/fahm/pipeline from Quranic Arabic Corpus + quran.com)
const BASE = import.meta.env.BASE_URL;
const cache = {};
const get = (p) => (cache[p] ||= fetch(BASE + p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));

export const loadLemmas = () => get("data/lemmas.json");      // {lemmas:[{id,ar,root,pos,count,ru,en,forms,ex}], counts:[...], totalWords}
export const loadExamples = () => get("data/examples.json");  // {"s:a": {w:[[ar,translit,en,lemmaRank]], ru, en}}
export const loadSurahs = () => get("data/surahs.json");
export const DATA_VERSION = 4;   // bump when data/quran/*.json changes (busts the runtime cache)
export const loadSurah = (s) => get(`data/quran/${String(s).padStart(3, "0")}.json?v=${DATA_VERSION}`);

export const WORDS_PER_LESSON = 5;
export const lessonCount = (lemmas) => Math.ceil(lemmas.length / WORDS_PER_LESSON);
export const lessonWords = (lemmas, i) => lemmas.slice(i * WORDS_PER_LESSON, (i + 1) * WORDS_PER_LESSON);

const p3 = (n) => String(n).padStart(3, "0");
export const wordAudio = (key, wordIndex) => { const [s, a] = key.split(":"); return `https://audio.qurancdn.com/wbw/${p3(s)}_${p3(a)}_${p3(wordIndex)}.mp3`; };
import { getState } from "./store";
export const RECITERS = { Ghamadi_40kbps: "Саад аль-Гамиди", Alafasy_128kbps: "Мишари аль-Афаси" };
export const ayahAudio = (key) => { const [s, a] = key.split(":"); const r = getState().settings.reciter in RECITERS ? getState().settings.reciter : "Ghamadi_40kbps"; return `https://everyayah.com/data/${r}/${p3(s)}${p3(a)}.mp3`; };

// where (which word) a lemma appears inside an example ayah
export const lemmaIndexIn = (ayah, id) => ayah.w.findIndex((w) => w[3] === id);
export const loadSurahStats = () => get("data/surah_stats.json");   // [{t: total words, c: {lemmaRank: count}}] per surah (top-300 lemmas only)
// affix ("keys") track: prefixes/suffixes with examples; AFFIX map is used by the word sheet everywhere
export const AFFIX = {};
export const loadAffixes = () => get("data/affixes.json").then((d) => { d.items.forEach((it) => { AFFIX[it.id] = it; }); return d; });

// phrase & ayah courses (pipeline/build_phrases.py): index + chunks of 20 lessons, loaded on demand
export const loadPhrIndex = () => get("data/phrases/index.json");   // {size, lessons:[[words, previewAr, previewRu]]}
export const loadPhrLesson = (i) => loadPhrIndex().then((x) => get(`data/phrases/c${Math.floor(i / x.size)}.json`).then((c) => c[i % x.size]));
export const loadAyaIndex = () => get("data/ayat/index.json");      // {size, lessons:[[minWords, maxWords, firstKey]]}
export const loadAyaLesson = (i) => loadAyaIndex().then((x) => get(`data/ayat/c${Math.floor(i / x.size)}.json`).then((c) => c[i % x.size]));
export const phraseAudio = (p) => p.w.map((_, j) => wordAudio(p.k, p.i + j + 1));
