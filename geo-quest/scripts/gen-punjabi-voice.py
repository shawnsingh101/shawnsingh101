#!/usr/bin/env python3
"""Punjabi voice clips for the speaker button (Meta MMS, facebook/mms-tts-pan, CC BY-NC 4.0, non-commercial).

Finds every piece of Gurmukhi the app can say (scripture lines, Punjabi names in decks and data), speaks each one once
with the MMS Punjabi voice, and saves a small MP3 in public/voice/pa/ plus public/voice/pa/index.json (text -> file).
The app (src/punjabiVoice.ts) plays a clip when it has one and falls back to the device voice otherwise.

Only new texts are spoken, so running it again after adding decks is quick. Needs: pip install torch transformers
scipy numpy, and ffmpeg.   Run from geo-quest/:   python3 scripts/gen-punjabi-voice.py   (--dry to only count;
--limit N to try the first N; --redo to speak everything again, e.g. after changing the voice or the cleanup below.)

The key (what the app looks up) must match `punjabiKey` in src/punjabiVoice.ts exactly.
"""
import glob, hashlib, json, os, re, subprocess, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/voice/pa')
GM = '\u0a00-\u0a7f'


def key(text: str) -> str:
    """Same as punjabiKey() in src/punjabiVoice.ts: no verse marks, numbers or punctuation; one space between words."""
    t = unicodedata.normalize('NFC', text)
    t = re.sub(r'[॥।੦-੯0-9;,.:?!"“”‘’()\[\]]', ' ', t)
    return re.sub(r'\s+', ' ', t.replace('\u00a0', ' ')).strip()


def collect() -> set:
    keys = set()
    files = []
    for pat in ['decks/**/*.md', 'collections/**/*.md', 'public/data/**/*.json', 'src/*.ts', 'src/**/*.tsx']:
        files += glob.glob(os.path.join(ROOT, pat), recursive=True)
    for f in glob.glob(os.path.join(ROOT, 'data/*.json')):
        if os.path.basename(f) not in ('gurbani-checked.json', 'audio-cache.json', 'punjabi-voice-respell.json'):  # the checked database is for the audit
            files.append(f)
    block = re.compile(r'```gurbani\n(.*?)```', re.S)
    run = re.compile(rf'[{GM}]+(?:[ \u00a0][{GM}]+)*')
    for f in sorted(set(files)):
        if os.path.basename(f) in ('gurmukhi.ts', 'Native.tsx', 'punjabiVoice.ts'):  # code that handles Gurmukhi, not text to say
            continue
        try:
            text = open(f, encoding='utf-8').read()
        except Exception:
            continue
        if not re.search(f'[{GM}]', text):
            continue
        # a ```gurbani block is three lines a verse: Gurmukhi, transliteration, English; the whole Gurmukhi line is one clip
        for b in block.findall(text):
            lines = [l.strip() for l in b.split('\n') if l.strip() and not re.match(r'^(ang|bani|granth):', l.strip(), re.I)]
            for i in range(0, len(lines) - 2, 3):
                keys.add(key(lines[i]))
        text = block.sub(' ', text)
        for m in run.findall(text):
            keys.add(key(m))
    return {k for k in keys if re.search('[\u0a05-\u0a39\u0a74]', k) and len(re.sub(r'\s', '', k)) >= 2}  # needs a real letter


# Word-by-word fixes from a Punjabi speaker's ear: {"ਸਚੁ": "ਸਚੁਉ"} says the word as the second spelling. Edit
# data/punjabi-voice-respell.json, then run this script with --redo (or just the affected words are remade if you delete their clips).
_RESPELL = os.path.join(ROOT, 'data/punjabi-voice-respell.json')
RESPELL = json.load(open(_RESPELL, encoding='utf-8')) if os.path.exists(_RESPELL) else {}
LETTER = re.compile('[\u0a15-\u0a39\u0a59-\u0a5e]')


def final_vowel(word: str) -> str:
    """Word endings, from the Gurbani Foundation's pronunciation guide (https://gurbanifoundation.com/pronouncing-gurbani/,
    after Prof. Sahib Singh's Gurbani grammar). A final sihari or aunkar is NOT sounded as a vowel when it only marks what
    kind of word it is (ਗਤਿ gat, ਕਰਿ kar, ਬਿਖੁ bikh); it is heard as a light -e on a case ending (ਹੁਕਮਿ hukam-e, "by the Hukam")
    and a final ਹੁ is a light -o (ਮਨਹੁ man-o, "from the mind"). Which sihari is a case ending depends on the word's grammar,
    which a program cannot tell, so only the ਹੁ rule is automatic; case endings go in data/punjabi-voice-respell.json."""
    if word.endswith('ਹੁ') and len(LETTER.findall(word)) >= 3:
        return word[:-1] + 'ੋ'
    return word


def for_voice(text: str) -> str:
    """The model's alphabet has no ੴ ੲ ੳ ੵ ਁ: say them as the letters they stand for."""
    t = re.sub('ਮਃ', 'ਮਹਲਾ', text.replace('ੴ', 'ਇਕ ਓਅੰਕਾਰ '))  # ਮਃ is the scripture's short for ਮਹਲਾ (Mahala)
    t = re.sub('ੲ([ਿੀੇ])?', lambda m: {'ਿ': 'ਇ', 'ੀ': 'ਈ', 'ੇ': 'ਏ', None: 'ਇ'}[m.group(1)], t)
    t = re.sub('ੳ([ੁੂੋ])?', lambda m: {'ੁ': 'ਉ', 'ੂ': 'ਊ', 'ੋ': 'ਓ', None: 'ਉ'}[m.group(1)], t)
    t = ' '.join(RESPELL.get(w) or final_vowel(w) for w in t.split(' '))  # a hand respelling wins over the rules
    return t.replace('ੵ', '੍ਯ').replace('ਁ', 'ਂ').replace('ਃ', '')


def main():
    dry, redo = '--dry' in sys.argv, '--redo' in sys.argv
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else None
    os.makedirs(OUT, exist_ok=True)
    idx_path = os.path.join(OUT, 'index.json')
    index = {} if redo or not os.path.exists(idx_path) else json.load(open(idx_path, encoding='utf-8'))
    wanted = sorted(collect())
    todo = [k for k in wanted if k not in index or not os.path.exists(os.path.join(OUT, index[k]))]
    print(f'{len(wanted)} texts the app can say, {len(todo)} still to speak')
    if dry or not todo:
        return
    if limit:
        todo = todo[:limit]
    import numpy as np, scipy.io.wavfile as wav, torch
    from transformers import AutoTokenizer, VitsModel
    torch.manual_seed(0)
    model = VitsModel.from_pretrained('facebook/mms-tts-pan').eval()
    tok = AutoTokenizer.from_pretrained('facebook/mms-tts-pan')
    for n, k in enumerate(todo, 1):
        name = hashlib.sha1(k.encode('utf-8')).hexdigest()[:12] + '.mp3'
        ids = tok(for_voice(k), return_tensors='pt')
        if ids['input_ids'].shape[1] == 0:
            continue
        torch.manual_seed(0)  # the same text always sounds the same
        with torch.no_grad():
            audio = model(**ids).waveform[0].numpy()
        pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
        tmp = os.path.join(OUT, '_tmp.wav')
        wav.write(tmp, model.config.sampling_rate, pcm)
        # trim silence at both ends, mono, small MP3 (plays on every phone)
        trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', trim, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '24k',
                        os.path.join(OUT, name)], check=True)
        os.remove(tmp)
        index[k] = name
        if n % 50 == 0:
            print(f'  {n}/{len(todo)}', flush=True)
            json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    # drop clips whose text is no longer anywhere in the app
    live = set(wanted)
    for k in [k for k in index if k not in live]:
        f = os.path.join(OUT, index.pop(k))
        if os.path.exists(f):
            os.remove(f)
    json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print(f'done: {len(index)} clips, {sum(os.path.getsize(os.path.join(OUT, v)) for v in index.values()) // 1024} KB')


if __name__ == '__main__':
    main()
