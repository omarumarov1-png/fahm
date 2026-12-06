import json, glob
tags=json.load(open('affix_tags.json'))
def tag(key, words):
    for i,w in enumerate(words):
        t=tags.get(f'{key}:{i+1}')
        if len(w)>4: w=w[:4]; words[i]=w
        if t: w.append(','.join(t))
for f in sorted(glob.glob('../app/public/data/quran/*.json')):
    d=json.load(open(f))
    for v in d['v']: tag(f"{d['s']}:{v['a']}", v['w'])
    json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
ex=json.load(open('../app/public/data/examples.json'))
for k,v in ex.items(): tag(k, v['w'])
json.dump(ex,open('../app/public/data/examples.json','w'),ensure_ascii=False,separators=(',',':'))
print('tagged words', len(tags))
