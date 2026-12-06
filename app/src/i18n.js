import { getState } from "./store";
const T = {
  ru: { home: "Главная", read: "Чтение", review: "Повторение", settings: "Настройки", know: "вы понимаете", ofQuran: "слов Корана", continue: "Продолжить", lesson: "Урок", start: "Начать",
    words: "слов", due: "к повторению", streak: "дней подряд", path: "Путь", newWord: "Новое слово", meets: "встречается в Коране", times: "раз", root: "корень", inAyah: "В аяте", next: "Дальше",
    check: "Проверить", correct: "Верно!", wrong: "Правильно:", choose: "Выберите значение", chooseAr: "Выберите слово", listen: "Послушайте и выберите", match: "Соедините пары", inContext: "Что значит выделенное слово?",
    done: "Урок пройден!", plus: "Коран, который вы понимаете", backHome: "На главную", nothingDue: "Сейчас повторять нечего — загляните позже или пройдите новый урок.", startReview: "Повторить",
    surahs: "Суры", understood: "понятно", tapWord: "Нажмите на слово, чтобы увидеть значение", translation: "Перевод", appMeaning: "значение — перевод приложения", kuliev: "Перевод смыслов: Э. Кулиев",
    language: "Язык", translit: "Транслитерация", textSize: "Размер арабского текста", reset: "Сбросить прогресс", resetSure: "Нажмите ещё раз, чтобы стереть весь прогресс", about: "О данных",
    sources: "Морфология: Quranic Arabic Corpus (corpus.quran.com). Текст, пословные значения (англ.) и аудио слов: quran.com. Перевод смыслов: Эльмир Кулиев. Чтецы: Саад аль-Гамиди, Мишари аль-Афаси (everyayah.com). Русские значения отдельных слов — перевод приложения.",
    learned: "изучено", xp: "XP", locked: "Сначала пройдите предыдущие уроки", learnThis: "Это слово есть в уроке", lessonN: "урок", inSurahs: "Это слово в разных сурах", ayahs: "аятов", reciter: "Чтец", part: "Часть", wordsRange: "слова", reciterNote: "Аяты звучат голосом выбранного чтеца; отдельные слова — пословная запись quran.com.", listenSurah: "Слушать суру", stopSurah: "Стоп" },
  en: { home: "Home", read: "Read", review: "Review", settings: "Settings", know: "you understand", ofQuran: "of Quran words", continue: "Continue", lesson: "Lesson", start: "Start",
    words: "words", due: "due", streak: "day streak", path: "Path", newWord: "New word", meets: "appears in the Quran", times: "times", root: "root", inAyah: "In the verse", next: "Next",
    check: "Check", correct: "Correct!", wrong: "Answer:", choose: "Choose the meaning", chooseAr: "Choose the word", listen: "Listen and choose", match: "Match the pairs", inContext: "What does the highlighted word mean?",
    done: "Lesson complete!", plus: "of the Quran you understand", backHome: "Home", nothingDue: "Nothing to review right now — come back later or take a new lesson.", startReview: "Review",
    surahs: "Surahs", understood: "understood", tapWord: "Tap a word to see its meaning", translation: "Translation", appMeaning: "meaning", kuliev: "Translation: Sahih International",
    language: "Language", translit: "Transliteration", textSize: "Arabic text size", reset: "Reset progress", resetSure: "Tap again to erase all progress", about: "About the data",
    sources: "Morphology: Quranic Arabic Corpus (corpus.quran.com). Text, word-by-word meanings and word audio: quran.com. Translation: Sahih International. Reciters: Saad al-Ghamdi, Mishary Alafasy (everyayah.com).",
    learned: "learned", xp: "XP", locked: "Finish the previous lessons first", learnThis: "This word is in lesson", lessonN: "lesson", inSurahs: "This word across the surahs", ayahs: "verses", reciter: "Reciter", part: "Part", wordsRange: "words", reciterNote: "Verses play in the chosen reciter's voice; single words use the quran.com word-by-word recording.", listenSurah: "Listen to the surah", stopSurah: "Stop" },
};
export const t = (k) => (T[getState().settings.lang] || T.ru)[k] || k;
export const meaning = (lemma) => (getState().settings.lang === "en" ? lemma.en : lemma.ru);
export const ayahTr = (a) => (getState().settings.lang === "en" ? a.en : a.ru);
