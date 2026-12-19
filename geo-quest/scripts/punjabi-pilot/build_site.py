import json, random, subprocess, os, sys
T=json.load(open('texts.json',encoding='utf-8'))
cands=[c for c in ['tiny_female','tiny_male','f5','mms'] if all(os.path.exists(f'{c}_{i:02d}.wav') for i in range(len(T)))]
print('candidates',cands)
rng=random.Random(20261219); key=[]; items=[]
for i,(kind,text) in enumerate(T):
    order=cands[:]; rng.shuffle(order); key.append(order)
    for slot,c in enumerate(order):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{c}_{i:02d}.wav','-af','loudnorm=I=-20:TP=-2:LRA=11','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','96k',f'site/c{i:02d}_{slot+1}.mp3'],check=True)
    items.append([kind,text])
json.dump({'items':items,'slots':len(cands)},open('site/items.json','w',encoding='utf-8'),ensure_ascii=False)
json.dump(key,open('key.json','w'))   # private: slot -> candidate, never published
print('built',len(items))
