import json, re, glob, os, sys
import pyarrow.parquet as pq, pyarrow as pa
from huggingface_hub import HfFileSystem
ROOT='/home/user/shawnsingh101/geo-quest/'
sq=lambda s: re.sub(r'[;,.॥।\s੦-੯]','',s).replace('…','')
# our scripture lines: first line of each verse in every ```gurbani block (granth SGGS only)
targets={}
for f in glob.glob(ROOT+'decks/**/*.md',recursive=True):
    t=open(f,encoding='utf-8').read()
    for b in re.findall(r'```gurbani\n(.*?)```',t,re.S):
        dasam='granth: dasam' in b.lower(); lines=[l.strip() for l in b.split('\n') if l.strip() and not re.match(r'^(ang|bani|granth):',l.strip(),re.I)]
        for i in range(0,len(lines)-2,3):
            targets.setdefault(sq(lines[i]),{'text':lines[i],'dasam':dasam,'decks':set()})['decks'].add(os.path.basename(f))
print('our verse lines',len(targets),'dasam',sum(v['dasam'] for v in targets.values()),flush=True)
json.dump({k:{'text':v['text'],'dasam':v['dasam']} for k,v in targets.items()},open('gb/targets.json','w',encoding='utf-8'),ensure_ascii=False)
fs=HfFileSystem(); cols=['text','status','ang','mean_logp','duration_s','sggs_line_id','video_id','clip_index','words','weak_words','line_type']
rows=[]
for i,fl in enumerate(sorted(x['name'] for x in fs.ls('datasets/Gurbani-AI-sevadaar/gurbani-sehaj-path-v3-pangati/data',detail=True))):
    with fs.open(fl,'rb') as f:
        t=pq.ParquetFile(f).read(columns=cols)
    for j,r in enumerate(t.to_pylist()):
        k=sq(r['text'])
        if k in targets: r['shard']=os.path.basename(fl); r['row']=j; rows.append(r)
    print(i,fl[-18:],len(rows),flush=True)
json.dump(rows,open('gb/matches.json','w',encoding='utf-8'),ensure_ascii=False)
good=[r for r in rows if r['status']=='good']
cov={sq(r['text']) for r in good}
print('matches',len(rows),'good',len(good),'distinct lines covered',len(cov),'of',len(targets),'non-dasam',sum(not v['dasam'] for v in targets.values()))
