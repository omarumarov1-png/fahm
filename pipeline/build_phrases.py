# Phrase + short-ayah courses -> app/public/data/phrases/*, app/public/data/ayat/*
import json, os, re, collections
Q = '../app/public/data/quran'; OUT = '../app/public/data'
W = {}
for f in sorted(os.listdir(Q)):
    d = json.load(open(f'{Q}/{f}'))
    for v in d['v']: W[f"{d['s']}:{v['a']}"] = v
clean_en = lambda s: re.sub(r'\s+', ' ', re.sub(r'<sup[^>]*>.*?</sup>|<[^>]+>', '', s or '')).strip()
strip = lambda w: re.sub(r'[ۖ-ۭؗ-ؚ࣓-ࣿ۞۩]', '', w).strip()
bare = lambda s: re.sub(r'[ً-ٰٟۡ-ۭــٰ]', '', s).replace('ٱ','ا').replace('أ','ا').replace('إ','ا').replace('آ','ا')
def chunked(name, lessons, size=20):
    os.makedirs(f'{OUT}/{name}', exist_ok=True)
    for c in range(0, len(lessons), size):
        json.dump(lessons[c:c + size], open(f'{OUT}/{name}/c{c // size}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---------- phrases ----------
P_ = json.load(open('phrases/merged.json'))
ru = {}
for f in sorted(os.listdir('phrases')):
    if f.startswith('ru_'):
        for line in open('phrases/' + f):
            if line.strip(): i, m = line.rstrip('\n').split('\t'); ru[int(i)] = m.strip()
ph = []
for p in P_:
    m = ru.get(p['id'])
    if not m or m == '-': continue
    v = W[p['k']]
    ph.append({'w': [[a, t, g, l] for a, t, g, l in zip(p['ar'], p['tl'], p['ge'], p['l'])], 'm': m, 'n': p['n'], 'k': p['k'], 'i': p['i'],
               'c': {'ar': ' '.join(strip(w[0]) for w in v['w']), 'ru': v.get('ru', ''), 'en': clean_en(v.get('en'))}})
LP = 6; plessons = []; cur = []
for p in ph:   # never mix lengths inside a lesson
    if cur and (len(cur) == LP or len(cur[0]['w']) != len(p['w'])): plessons.append(cur); cur = []
    cur.append(p)
if cur: plessons.append(cur)
chunked('phrases', plessons)
json.dump({'size': 20, 'lessons': [[len(L[0]['w']), ' · '.join(' '.join(w[0] for w in x['w']) for x in L[:2]), ', '.join(x['m'] for x in L[:2])] for L in plessons]},
          open(f'{OUT}/phrases/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---------- short ayahs, short to long ----------
seen = set(); ay = []
for k, v in W.items():
    n = len(v['w'])
    if n < 2 or n > 15: continue
    b = bare(' '.join(strip(w[0]) for w in v['w']))
    if b in seen: continue
    seen.add(b)
    ease = sum((w[3] or 3000) for w in v['w']) / n
    ay.append((n, ease, k))
ay.sort()
LA = 5; alessons = []
for i in range(0, len(ay), LA):
    grp = ay[i:i + LA]
    alessons.append([{'k': k, 'w': [[strip(w[0]), w[1], w[2], w[3]] for w in W[k]['w']], 'ru': W[k].get('ru', ''), 'en': clean_en(W[k].get('en'))} for _, _, k in grp])
chunked('ayat', alessons)
json.dump({'size': 20, 'lessons': [[len(L[0]['w']), len(L[-1]['w']), L[0]['k']] for L in alessons]},
          open(f'{OUT}/ayat/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('phrases', len(ph), 'lessons', len(plessons), collections.Counter(len(L[0]['w']) for L in plessons))
print('ayahs', len(ay), 'lessons', len(alessons))
