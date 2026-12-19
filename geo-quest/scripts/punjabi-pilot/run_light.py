import sys, json, numpy as np, soundfile as sf, torch
sys.path.insert(0,'/tmp/claude-0/s/274614143950/scratchpad/models/tiny')
from indic_tiny_tts import TinyTTS
from prep import prep
T=json.load(open('texts.json',encoding='utf-8'))
tts=TinyTTS.from_pretrained('/tmp/claude-0/s/274614143950/scratchpad/models/tiny',device='cpu')
for v in ['female','male']:
    for i,(kind,t) in enumerate(T):
        w=tts.synthesize(prep(t),voice=v,seed=0); sf.write(f'tiny_{v}_{i:02d}.wav',np.asarray(w,dtype=np.float32),tts.sample_rate)
    print('tiny',v,'done',flush=True)
from transformers import VitsModel, AutoTokenizer
m=VitsModel.from_pretrained('facebook/mms-tts-pan').eval(); tk=AutoTokenizer.from_pretrained('facebook/mms-tts-pan')
for i,(kind,t) in enumerate(T):
    torch.manual_seed(0)
    ids=tk(prep(t),return_tensors='pt')
    with torch.no_grad(): a=m(**ids).waveform[0].numpy()
    sf.write(f'mms_{i:02d}.wav',a.astype(np.float32),m.config.sampling_rate)
print('mms done')
