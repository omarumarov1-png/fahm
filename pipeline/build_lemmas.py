import json, collections, glob
exec(open('analyze.py').read().split("tot=sum")[0])          # reuse seg/stem/freq/info
N=600
qc={}; verses={}
for f in sorted(glob.glob('raw/qc/*.json')):
    for v in json.load(open(f)):
        k=v['verse_key']; tr={t['resource_id']:t['text'] for t in v['translations']}
        words=[w for w in v['words'] if w['char_type_name']=='word']
        verses[k]={'ar':v['text_uthmani'],'ru':tr.get(45,''),'en':tr.get(20,''),'n':len(words)}
        for w in words: qc[w['location']]={'t':w['text_uthmani'],'tr':w['transliteration']['text'],'en':w['translation']['text'],'au':w['audio_url']}
miss=[k for k in seg if f'{k[0]}:{k[1]}:{k[2]}' not in qc]; print('morph words not in qc:',len(miss), 'qc words:',len(qc), 'morph words:',len(seg))
# lemma table
occ=collections.defaultdict(list)
for (s,a,w),segs in seg.items():
    lem,root,pos,f=stem(segs)
    if lem: occ[lem].append(f'{s}:{a}:{w}')
import re
def clean_en(t): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',t or '')).strip()
out=[]
for rank,(lem,c) in enumerate(freq.most_common(N),1):
    locs=occ[lem]; glosses=collections.Counter(clean_en(qc[l]['en']) for l in locs if l in qc)
    forms=collections.Counter(qc[l]['t'] for l in locs if l in qc)
    # example ayahs: shortest verses (6-14 words) containing it, spread across the Quran, prefer juz 30 + Fatiha
    cands=sorted({l.rsplit(':',1)[0] for l in locs}, key=lambda k:(abs(verses[k]['n']-9) if verses[k]['n']>=4 else 99, -int(k.split(':')[0])))
    ex=[]
    for k in cands:
        if verses[k]['n']>16: continue
        ex.append(k)
        if len(ex)>=4: break
    root,pos,_=info[lem]
    out.append({'rank':rank,'lemma':lem,'root':root,'pos':pos,'count':c,'en_glosses':glosses.most_common(4),'forms':forms.most_common(4),'examples':ex})
json.dump(out,open('lemmas_top600.json','w'),ensure_ascii=False,indent=1)
json.dump(verses,open('verses.json','w'),ensure_ascii=False)
json.dump(qc,open('words_qc.json','w'),ensure_ascii=False)
for x in out[:12]: print(x['rank'],x['lemma'],x['pos'],x['count'],x['en_glosses'][:2],x['examples'][:2])
