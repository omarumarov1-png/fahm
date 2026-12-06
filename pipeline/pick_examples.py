# 3 example ayahs per lemma from DISTINCT surahs, short + well-known surahs first
import json, collections, sys
exec(open('analyze.py').read().split("tot=sum")[0])
FILE = sys.argv[1] if len(sys.argv) > 1 else 'lemmas_top600.json'
verses=json.load(open('verses.json')); L=json.load(open(FILE))
occ=collections.defaultdict(list)
for (s,a,w),segs in seg.items():
    lem,root,pos,f=stem(segs)
    if lem: occ[lem].append((s,a))
PREF=[1,112,113,114,103,108,110,97,94,93,99,100,101,102,105,106,107,109,111,95,96,98,104,92,91,90,89,88,87,86,85,84,83,82,81,80,79,78,36,55,67,18,2,3]
pr={s:i for i,s in enumerate(PREF)}
def score(k):
    s,a=map(int,k.split(':')); n=verses[k]['n']
    return (0 if 4<=n<=12 else (1 if n<=16 else 3), pr.get(s, 50+s/10), abs(n-8))
for x in L:
    keys=sorted({f'{s}:{a}' for s,a in occ[x['lemma']]}, key=score); out=[]; used=set()
    for lim in (18, 999):
        for k in keys:
            s=k.split(':')[0]
            if s in used or verses[k]['n']>lim: continue
            out.append(k); used.add(s)
            if len(out)==3: break
        if len(out)==3: break
    x['examples']=out
json.dump(L,open(FILE,'w'),ensure_ascii=False,indent=1)
print('lemmas', len(L), 'with <3 examples (word occurs in <3 surahs):', sum(1 for x in L if len(x['examples'])<3))
