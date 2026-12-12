# Recurring Quranic phrases (2–7 words, ≥3 occurrences), maximal, no dangling function word at the end.
import json, os, re, collections
Q = '../app/public/data/quran'
W = {}
for f in sorted(os.listdir(Q)):
    d = json.load(open(f'{Q}/{f}'))
    for v in d['v']: W[f"{d['s']}:{v['a']}"] = v
strip = lambda w: re.sub(r'[ۖ-ۭؗ-ؚ࣓-ࣿ۞۩]', '', w).strip()
bare = lambda w: re.sub(r'[ً-ٰٟۡ-ۭــ]', '', strip(w))
cnt = collections.Counter(); occ = collections.defaultdict(list)
for k, v in W.items():
    ws = [strip(x[0]) for x in v['w']]
    for n in range(2, 8):
        for i in range(len(ws) - n + 1):
            g = ' '.join(ws[i:i + n]); cnt[g] += 1; occ[g].append((k, i))
END_BAD = set(bare(x) for x in 'و ف ثم أو أم إن إنّ أن إنما لا ما من في على إلى عن الذين التي الذي قد لم لن لقد يا هل بل كان إذا إذ لو لما حتى كل مع بين ب ل ك أولئك هو هم إلا ولا وما ومن فإن وإن وهو إله وكان كانوا ذلك لهم'.split())
FUNC = END_BAD | set(bare(x) for x in 'الله'.split())
cand = {g: c for g, c in cnt.items() if c >= (6 if len(g.split()) == 2 else 3)}
def ok(g):
    ws = g.split()
    if bare(ws[-1]) in END_BAD: return False
    if len(ws[0]) <= 1: return False
    if all(bare(w) in END_BAD for w in ws): return False
    return True
cand = {g: c for g, c in cand.items() if ok(g)}
keep = []
for g, c in cand.items():
    sup = [h for h, d in cand.items() if len(h) > len(g) and (' ' + g + ' ') in (' ' + h + ' ') and d >= 0.7 * c]
    if not sup: keep.append(g)
keep.sort(key=lambda g: (-cand[g], len(g)))
out = []
for g in keep:
    k, i = occ[g][0]; v = W[k]; n = len(g.split()); ws = v['w'][i:i + n]
    out.append({'ar': [strip(w[0]) for w in ws], 'tl': [w[1] for w in ws], 'ge': [w[2] for w in ws], 'l': [w[3] for w in ws],
                'n': cand[g], 'k': k, 'i': i, 'occ': [f'{a}/{b}' for a, b in occ[g][:40]]})
json.dump(out, open('phrases/candidates.json', 'w'), ensure_ascii=False)
print(len(out), collections.Counter(len(p['ar']) for p in out))
