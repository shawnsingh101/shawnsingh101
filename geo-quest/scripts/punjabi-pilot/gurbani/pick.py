import json,re,io,subprocess,os,collections
import pyarrow.parquet as pq
from huggingface_hub import HfFileSystem
sq=lambda s: re.sub(r'[;,.॥।\s੦-੯]','',s).replace('…','')
M=json.load(open('matches.json',encoding='utf-8')); pil=json.load(open('../pilot/texts.json',encoding='utf-8'))
fs=HfFileSystem(); base='datasets/Gurbani-AI-sevadaar/gurbani-sehaj-path-v3-pangati/data/'
items=[]; key=[]; cache={}
for k,t in pil:
    if k!='gurbani': continue
    c=[r for r in M if r['status']=='good' and sq(r['text'])==sq(t) and r['weak_words']==0 and 1.2<=r['duration_s']<=14]
    c.sort(key=lambda r:-r['mean_logp']); seen=set(); pick=[]
    for r in c:
        if r['video_id'] in seen: continue
        seen.add(r['video_id']); pick.append(r)
        if len(pick)==3: break
    if not pick: continue
    i=len(items); items.append(['gurbani',t,len(pick)]); k2=[]
    for s,r in enumerate(pick,1):
        sh=r['shard']
        if sh not in cache: cache[sh]=pq.ParquetFile(fs.open(base+sh,'rb'))
        pf=cache[sh]; n=0
        for g in range(pf.metadata.num_row_groups):
            m=pf.metadata.row_group(g).num_rows
            if r['row']<n+m:
                tb=pf.read_row_group(g,columns=['audio']); a=tb.column('audio')[r['row']-n].as_py(); break
            n+=m
        open('tmp.flac','wb').write(a['bytes'])
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','tmp.flac','-af','loudnorm=I=-20:TP=-2:LRA=11','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','96k',f'site2/c{i:02d}_{s}.mp3'],check=True)
        k2.append({'video_id':r['video_id'],'clip_index':r['clip_index'],'line':r['sggs_line_id'],'ang':r['ang'],'logp':r['mean_logp'],'dur':r['duration_s']})
    key.append(k2); print(i,t[:30],len(pick),flush=True)
json.dump({'items':items,'slots':3},open('site2/items.json','w',encoding='utf-8'),ensure_ascii=False); json.dump(key,open('key2.json','w'))
