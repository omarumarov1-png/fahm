# Affix ("keys") track + per-word affix tags for the reader. Source: QAC morphology segments.
import json, collections
verses=json.load(open('verses.json'))
ITEMS=[  # id, display, kind, ru, en
 ("wa","وَ","pre","и; а","and"),("fa","فَ","pre","и вот; так; тогда","so; then"),("bi","بِ","pre","с; через; в","with; by; in"),
 ("li","لِ","pre","для; к; чтобы","for; to"),("al","ٱلْ","pre","артикль «тот самый»","the"),
 ("la","لَ","pre","непременно; поистине","surely; indeed"),("ka","كَ","pre","как; подобно","like; as"),("a","أَ","pre","ли? (вопрос)","is it? (question)"),
 ("sa","سَ","pre","будет; вскоре","will (future)"),("ya","يَٰٓ","pre","о! (обращение)","O! (address)"),
 ("hu","ـهُۥ","suf","его; ему","him; his"),("ha","ـهَا","suf","её; ей","her; its"),("hum","ـهُمْ","suf","их; им","them; their"),
 ("kum","ـكُمْ","suf","вас; вам; ваш","you; your (pl.)"),("na","ـنَا","suf","мы; нас; наш","we; us; our"),
 ("k","ـكَ","suf","тебя; тебе; твой","you; your (sg.)"),("i","ـى","suf","мой; меня","my; me"),("u","ـوا۟","suf","они (делают)","they (do)"),
 ("tum","ـتُمْ","suf","вы (сделали)","you (pl.) did"),("ta","ـتَ","suf","ты (сделал)","you (sg.) did")]
LESSONS=[["wa","fa","bi","li","al"],["la","ka","a","sa","ya"],["hu","ha","hum","kum","na"],["k","i","u","tum","ta"]]
def classify(form,pos,f):
    t=set(f); lem=next((x[4:] for x in f if x.startswith('LEM:')),'')
    if 'PREF' in t:
        if lem=='و': return 'wa'
        if lem=='ف': return 'fa'
        if lem=='ب': return 'bi'
        if lem=='ل' and 'EMPH' in t: return 'la'
        if lem=='ل' and (pos=='P' or 'PRP' in t): return 'li'
        if lem=='ك': return 'ka'
        if 'DET' in t: return 'al'
        if 'INTG' in t: return 'a'
        if 'FUT' in t: return 'sa'
        if 'VOC' in t: return 'ya'
    elif 'SUFF' in t and 'PRON' in t:
        if '3MS' in t and 'ه' in form: return 'hu'
        if '3FS' in t and 'ه' in form: return 'ha'
        if '3MP' in t and 'ه' in form: return 'hum'
        if '3MP' in t and 'و' in form: return 'u'
        if '2MP' in t and 'ك' in form: return 'kum'
        if '2MP' in t and 'ت' in form: return 'tum'
        if '1P' in t and 'ن' in form: return 'na'
        if '2MS' in t and 'ك' in form: return 'k'
        if '2MS' in t and 'ت' in form: return 'ta'
        if '1S' in t and form and form[-1] in 'ىي': return 'i'
    return None
words=collections.defaultdict(list)
for line in open('raw/morphology.txt',encoding='utf-8'):
    p=line.rstrip('\n').split('\t')
    if len(p)<4: continue
    s,a,w,k=p[0].split(':'); words[(int(s),int(a),int(w))].append((p[1],p[2],p[3].split('|')))
count=collections.Counter(); occ=collections.defaultdict(list); tags={}
for key,segs in words.items():
    ids=[]
    for j,(form,pos,f) in enumerate(segs):
        c=classify(form,pos,f)
        if c: ids.append(c); count[c]+=1; occ[c].append((key,j))
    if ids: tags[f'{key[0]}:{key[1]}:{key[2]}']=ids
PREF=[1,112,113,114,103,108,110,97,94,93,99,100,101,102,105,106,107,109,111,95,96,98,104,92,91,90,89,88,87,86,85,84,83,82,81,80,79,78,36,55,67,18,2,3]
pr={s:i for i,s in enumerate(PREF)}
def score(o):
    (s,a,w),j=o; n=verses[f'{s}:{a}']['n']; return (0 if 3<=n<=12 else 1, pr.get(s,50+s/10), abs(n-8))
out=[]
for i,(id_,ar,kind,ru,en) in enumerate(ITEMS):
    ex=[]; used=set()
    for (s,a,w),j in sorted(occ[id_], key=score):
        if s in used: continue
        segs=[x[0] for x in words[(s,a,w)]]
        if not all(segs): continue
        ex.append({'k':f'{s}:{a}','wi':w-1,'segs':segs,'hi':j}); used.add(s)
        if len(ex)==3: break
    out.append({'id':id_,'ar':ar,'kind':kind,'ru':ru,'en':en,'count':count[id_],'ex':ex})
    print(id_, count[id_], [e['k'] for e in ex])
json.dump({'items':out,'lessons':LESSONS},open('../app/public/data/affixes.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(tags,open('affix_tags.json','w'),separators=(',',':'))
# make sure example ayahs exist in examples.json
ex=json.load(open('../app/public/data/examples.json')); qc=json.load(open('words_qc.json'))
import re
clean=lambda t: re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',t or '')).strip()
clean_tr=lambda t: re.sub(r'\s+',' ',re.sub(r'<sup[^>]*>.*?</sup>','',t or '')).strip()
lem=json.load(open('../app/public/data/quran/001.json'))  # just to confirm format
added=0
for it in out:
    for e in it['ex']:
        k=e['k']
        if k in ex: continue
        s,a=map(int,k.split(':')); d=json.load(open(f'../app/public/data/quran/{s:03d}.json'))
        v=d['v'][a-1]; ex[k]={'w':v['w'],'ru':v['ru'],'en':v['en']}; added+=1
json.dump(ex,open('../app/public/data/examples.json','w'),ensure_ascii=False,separators=(',',':'))
print('added example ayahs', added)
