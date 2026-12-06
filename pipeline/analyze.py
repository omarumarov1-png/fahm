import re, json, collections
seg=collections.defaultdict(list)
for line in open('raw/morphology.txt',encoding='utf-8'):
    p=line.rstrip('\n').split('\t')
    if len(p)<4: continue
    s,a,w,k=map(int,p[0].split(':')); seg[(s,a,w)].append((p[1],p[2],p[3]))
def stem(segs):
    for form,pos,feat in segs:
        f=feat.split('|')
        if 'PREF' not in f and 'SUFF' not in f:
            d=dict(x.split(':',1) for x in f if ':' in x)
            return d.get('LEM'), d.get('ROOT'), pos, f
    return None,None,None,[]
freq=collections.Counter(); info={}
for key,segs in seg.items():
    lem,root,pos,f=stem(segs)
    if not lem: continue
    freq[lem]+=1; info.setdefault(lem,(root,pos,[x for x in f if x.isupper() and len(x)<6][:3]))
tot=sum(freq.values()); print('tokens',tot,'lemmas',len(freq))
cum=0
for i,(l,c) in enumerate(freq.most_common(),1):
    cum+=c
    if i in (10,25,50,100,150,200,300,500,1000,2000): print(f'top {i}: {cum/tot:.1%}')
print([ (l,c,info[l][1]) for l,c in freq.most_common(40)])
