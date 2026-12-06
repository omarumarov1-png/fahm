# Фахм — понимать Коран

PWA for learning to *understand* the Quran through its most frequent words, always shown inside real verses.

- `pipeline/` — builds `app/public/data` from the Quranic Arabic Corpus morphology (mustafa0x fork of v0.4, GPL, corpus.quran.com) + quran.com API (Uthmani text, English word-by-word, word audio, Kuliev RU / Sahih International EN translations). Russian meanings of the 300 lemmas (`pipeline/glosses.tsv`) are the app's own translation of the English glosses.
  `python3 fetch_qc.py && python3 build_lemmas.py && python3 build_app_data.py` (raw downloads go to `pipeline/raw/`, not committed).
- `app/` — React + Vite + vite-plugin-pwa. `npm install --cache /tmp/npm-cache-workaround`, `npx vite build`, `npx vite preview`.
