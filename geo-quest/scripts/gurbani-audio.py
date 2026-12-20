#!/usr/bin/env python3
"""Real recordings for the scripture speaker button (public/voice/pa/).

Source: Hugging Face dataset Gurbani-AI-sevadaar/gurbani-sehaj-path-v3-pangati (CC BY-NC-SA 4.0, non-commercial, share-alike, credit
Gurbani-AI-sevadaar and the original recorders): Sehaj Path readings cut into one clip per line of the Guru Granth Sahib, labeled with the
STTM text. The dataset is gated: accept its terms on your Hugging Face account and have a token (HF_TOKEN) with access.

For every ```gurbani line in decks/ (Guru Granth Sahib only; the Dasam Granth is not in the dataset) it picks the clearest good clip,
saves it as a small MP3 and writes public/voice/pa/index.json (key -> file). The key must match punjabiKey() in src/punjabiVoice.ts.
Only missing clips are made, so running it again after adding decks is quick.

Run from geo-quest/:   python3 scripts/gurbani-audio.py [--selection cache.json]   (needs pyarrow, huggingface_hub, ffmpeg)
The first run reads the text columns of every shard (about 10 minutes, no audio downloaded); --selection reuses an earlier scan.
"""
import glob, hashlib, json, os, re, subprocess, sys, tempfile, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/voice/pa')
REPO = 'datasets/Gurbani-AI-sevadaar/gurbani-sehaj-path-v3-pangati/data/'
squash = lambda s: re.sub(r'[;,.॥।\s੦-੯]', '', s).replace('…', '')


def key(text: str) -> str:
    """Same as punjabiKey() in src/punjabiVoice.ts."""
    t = unicodedata.normalize('NFC', text)
    t = re.sub(r'[॥।੦-੯0-9;,.:?!"“”‘’()\[\]]', ' ', t)
    return re.sub(r'\s+', ' ', t.replace('\u00a0', ' ')).strip()


def our_lines() -> dict:
    """squashed line -> the line as the deck writes it (Guru Granth Sahib only)."""
    out = {}
    for f in glob.glob(os.path.join(ROOT, 'decks/**/*.md'), recursive=True):
        for b in re.findall(r'```gurbani\n(.*?)```', open(f, encoding='utf-8').read(), re.S):
            if 'granth: dasam' in b.lower():
                continue
            lines = [l.strip() for l in b.split('\n') if l.strip() and not re.match(r'^(ang|bani|granth):', l.strip(), re.I)]
            for i in range(0, len(lines) - 2, 3):
                out.setdefault(squash(lines[i]), lines[i])
    return out


def scan(targets: dict) -> dict:
    """Best clean clip per target line, from the text columns only (no audio is downloaded)."""
    import pyarrow.parquet as pq
    from huggingface_hub import HfFileSystem
    fs = HfFileSystem()
    cols = ['text', 'status', 'mean_logp', 'duration_s', 'weak_words', 'video_id', 'clip_index', 'ang', 'sggs_line_id']
    best = {}
    for name in sorted(x['name'] for x in fs.ls(REPO.rstrip('/'), detail=True)):
        with fs.open(name, 'rb') as f:
            rows = pq.ParquetFile(f).read(columns=cols).to_pylist()
        for j, r in enumerate(rows):
            k = squash(r['text'])
            if k in targets and r['status'] in ('good', 'check') and r['weak_words'] <= 1 and 1.0 <= r['duration_s'] <= 16:
                # A clip with no weak word always beats one with a single weak word (the reader is still the reader; the flag is the aligner's doubt).
                if k not in best or (r['status'] != 'good', r['weak_words'], -r['mean_logp']) < (best[k]['status'] != 'good', best[k]['weak_words'], -best[k]['mean_logp']):
                    best[k] = {**{c: r[c] for c in cols if c != 'text'}, 'shard': os.path.basename(name), 'row': j}
        print('scanned', os.path.basename(name), len(best), flush=True)
    return best


def main():
    os.makedirs(OUT, exist_ok=True)
    targets = our_lines()
    sel_path = sys.argv[sys.argv.index('--selection') + 1] if '--selection' in sys.argv else None
    sel = json.load(open(sel_path)) if sel_path and os.path.exists(sel_path) else scan(targets)
    if sel_path and not os.path.exists(sel_path):
        json.dump(sel, open(sel_path, 'w'))
    idx_path = os.path.join(OUT, 'index.json')
    index = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else {}
    todo = [k for k in sel if k in targets and not (key(targets[k]) in index and os.path.exists(os.path.join(OUT, index[key(targets[k])])))]
    print(f'{len(targets)} lines in the decks, {len(sel)} with a clean recording, {len(todo)} clips to make', flush=True)
    import pyarrow.parquet as pq
    from huggingface_hub import HfFileSystem
    fs = HfFileSystem(); files = {}
    for n, k in enumerate(sorted(todo, key=lambda k: (sel[k]['shard'], sel[k]['row'])), 1):
        r = sel[k]
        if r['shard'] not in files:
            files = {r['shard']: pq.ParquetFile(fs.open(REPO + r['shard'], 'rb'))}  # one shard open at a time
        pf, seen = files[r['shard']], 0
        for g in range(pf.metadata.num_row_groups):
            m = pf.metadata.row_group(g).num_rows
            if r['row'] < seen + m:
                audio = pf.read_row_group(g, columns=['audio']).column('audio')[r['row'] - seen].as_py()['bytes']
                break
            seen += m
        name = hashlib.sha1(key(targets[k]).encode('utf-8')).hexdigest()[:12] + '.mp3'
        with tempfile.NamedTemporaryFile(suffix='.flac') as tmp:
            tmp.write(audio); tmp.flush()
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp.name, '-af', 'loudnorm=I=-20:TP=-2:LRA=11', '-ac', '1',
                            '-c:a', 'libmp3lame', '-b:a', '32k', os.path.join(OUT, name)], check=True)
        index[key(targets[k])] = name
        if n % 25 == 0:
            print(f'  {n}/{len(todo)}', flush=True)
            json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    json.dump(index, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print(f'done: {len(index)} clips, {sum(os.path.getsize(os.path.join(OUT, v)) for v in index.values()) // 1024} KB')


if __name__ == '__main__':
    main()
