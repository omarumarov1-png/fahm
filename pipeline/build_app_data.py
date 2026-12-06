import json, os, re, collections
exec(open('analyze.py').read().split("tot=sum")[0])     # seg, stem(), freq
qc=json.load(open('words_qc.json')); verses=json.load(open('verses.json'))
L=json.load(open('lemmas_top600.json'))
OUT='../app/public/data'; os.makedirs(OUT+'/quran',exist_ok=True)
rank={lem:i for i,(lem,c) in enumerate(freq.most_common(),1)}       # global rank for every lemma
top={x['lemma']:x for x in L}
def clean(t): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',t or '')).strip()
def clean_tr(t): return re.sub(r'\s+',' ',re.sub(r'<sup[^>]*>.*?</sup>','',t or '')).strip()
# word -> lemma rank
wl={}
for (s,a,w),segs in seg.items():
    lem,root,pos,f=stem(segs); wl[f'{s}:{a}:{w}']=rank.get(lem) if lem else None
chru={c['id']:c for c in json.load(open('raw/chapters_ru.json'))['chapters']}
chen={c['id']:c for c in json.load(open('raw/chapters_en.json'))['chapters']}
surahs=[]
for s in range(1,115):
    vs=[]; a=1
    while f'{s}:{a}' in verses:
        k=f'{s}:{a}'; v=verses[k]; words=[]
        for w in range(1, v['n']+1):
            loc=f'{k}:{w}'; q=qc[loc]
            words.append([q['t'], q['tr'], clean(q['en']), wl.get(loc)])
        vs.append({'a':a,'w':words,'ru':clean_tr(v['ru']),'en':clean_tr(v['en'])}); a+=1
    json.dump({'s':s,'v':vs},open(f'{OUT}/quran/{s:03d}.json','w'),ensure_ascii=False,separators=(',',':'))
    surahs.append({'s':s,'ar':chru[s]['name_arabic'],'name':chru[s]['name_simple'],'ru':chru[s]['translated_name']['name'],'en':chen[s]['translated_name']['name'],'verses':chru[s]['verses_count'],'place':chru[s]['revelation_place']})
# lemmas: top 300 full entries; plus count of every lemma (for coverage)
counts=[c for lem,c in freq.most_common()]
lem_out=[]
for x in L:
    lem_out.append({'id':x['rank'],'ar':x['lemma'],'root':x['root'],'pos':x['pos'],'count':x['count'],'ru':x['ru'],'en':x['en'],
                    'forms':[f for f,_ in x['forms'][:3]],'ex':x['examples'][:3]})
total_words=len(qc)
json.dump({'lemmas':lem_out,'counts':counts,'totalWords':total_words},open(f'{OUT}/lemmas.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(surahs,open(f'{OUT}/surahs.json','w'),ensure_ascii=False,separators=(',',':'))
# example verses bundle (so lessons work offline without loading whole surahs)
exk=sorted({k for x in L for k in x['examples'][:3]}, key=lambda k: tuple(map(int,k.split(':'))))
ex={}
for k in exk:
    s,a=map(int,k.split(':')); v=verses[k]
    ex[k]={'w':[[qc[f'{k}:{w}']['t'],qc[f'{k}:{w}']['tr'],clean(qc[f'{k}:{w}']['en']),wl.get(f'{k}:{w}')] for w in range(1,v['n']+1)],'ru':clean_tr(v['ru']),'en':clean_tr(v['en'])}
json.dump(ex,open(f'{OUT}/examples.json','w'),ensure_ascii=False,separators=(',',':'))
print('surahs',len(surahs),'examples',len(ex),'total words',total_words)
