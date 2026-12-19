import sys, json, io, os, time, numpy as np, soundfile as sf, torch
sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/claude-0/s/274614143950/scratchpad/models/indicf5')
from prep import prep
from f5_tts.infer import utils_infer as U
from f5_tts.infer.utils_infer import infer_process, load_vocoder, preprocess_ref_audio_text
from f5_tts.model import CFM
from f5_tts.model.utils import get_tokenizer
from f5_tts.model import DiT
from safetensors.torch import load_file
from pydub import AudioSegment, silence
D='/tmp/claude-0/s/274614143950/scratchpad/models/indicf5/'
dev=torch.device('cpu')
voc=load_vocoder(vocoder_name='vocos',is_local=False,device=dev)
vm,vs=get_tokenizer(D+'checkpoints/vocab.txt','custom')
em=CFM(transformer=DiT(dim=1024,depth=22,heads=16,ff_mult=2,text_dim=512,conv_layers=4,text_num_embeds=vs,mel_dim=U.n_mel_channels),
  mel_spec_kwargs=dict(n_fft=U.n_fft,hop_length=U.hop_length,win_length=U.win_length,n_mel_channels=U.n_mel_channels,target_sample_rate=U.target_sample_rate,mel_spec_type='vocos'),
  odeint_kwargs=dict(method=U.ode_method),vocab_char_map=vm).to(dev)
sd=load_file(D+'model.safetensors')
print('ema',em.load_state_dict({k[len('ema_model._orig_mod.'):]:v for k,v in sd.items() if k.startswith('ema_model._orig_mod.')},strict=False))
print('voc',voc.load_state_dict({k[len('vocoder._orig_mod.'):]:v for k,v in sd.items() if k.startswith('vocoder._orig_mod.')},strict=False))
em.eval(); voc.eval()
REF=D+'prompts/PAN_F_HAPPY_00001.wav'
RT="ਭਹੰਪੀ ਵਿੱਚ ਸਮਾਰਕਾਂ ਦੇ ਭਵਨ ਨਿਰਮਾਣ ਕਲਾ ਦੇ ਵੇਰਵੇ ਗੁੰਝਲਦਾਰ ਅਤੇ ਹੈਰਾਨ ਕਰਨ ਵਾਲੇ ਹਨ, ਜੋ ਮੈਨੂੰ ਖੁਸ਼ ਕਰਦੇ  ਹਨ।"
ra,rt=preprocess_ref_audio_text(REF,RT)
T=json.load(open('texts.json',encoding='utf-8')); t0=time.time()
for i,(k,t) in enumerate(T):
    torch.manual_seed(0)
    a,sr,_=infer_process(ra,rt,prep(t),em,voc,mel_spec_type='vocos',speed=1.0,device=dev)
    a=np.asarray(a,dtype=np.float32); sf.write(f'f5_{i:02d}.wav',a,24000); print(i,round(time.time()-t0),flush=True)
