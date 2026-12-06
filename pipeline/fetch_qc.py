import json, os, time, urllib.request
os.makedirs('raw/qc', exist_ok=True)
UA={'User-Agent':'fahm-builder/1.0'}
def get(url):
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r: return json.load(r)
        except Exception as e:
            time.sleep(2+k*3)
    raise SystemExit('failed '+url)
for ch in range(1,115):
    out=f'raw/qc/{ch:03d}.json'
    if os.path.exists(out): continue
    verses=[]; page=1
    while True:
        d=get(f'https://api.quran.com/api/v4/verses/by_chapter/{ch}?words=true&word_fields=text_uthmani,location&translations=45,20&per_page=50&page={page}&fields=text_uthmani')
        verses+=d['verses']
        if not d['pagination'].get('next_page'): break
        page+=1; time.sleep(0.25)
    json.dump(verses, open(out,'w'), ensure_ascii=False); time.sleep(0.25)
print('done', len(os.listdir('raw/qc')))
