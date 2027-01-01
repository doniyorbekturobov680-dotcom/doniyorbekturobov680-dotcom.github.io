import sys, json, wave, re, subprocess, os
import numpy as np
sys.path.insert(0, os.environ.get('OPUS', '/home/claude/opus-koreys-tili-olami') + '/tools/robot')
import voice_split_kurs as V
from matn import M, P
mid = lambda c: (c[0] + c[1]) / 2
cues = {}
for p, keys in P.items():
    wav = f'{p}.wav'; lines = [V.speech(M[k]) for k in keys]
    w = wave.open(wav); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    T0, T1, c = V.silences(x, sr); dp = [mid(c[i]) for i in V.dp_bounds(lines, T0, T1, c)]; dtw = V.dtw_bounds(wav, lines)
    print(p, sr, f'{T0:.2f}-{T1:.2f}', 'jim joylar', len(c))
    cuts = []
    for j, d in enumerate(dp):
        near = [q for q in c if abs(mid(q) - dtw[j]) < 1.5]; q = max(near, key=lambda q: (q[1] - q[0]) - .3 * abs(mid(q) - dtw[j])) if near else None
        cut = q or min(c, key=lambda q: abs(mid(q) - d)); cuts.append(cut); print(f'   {keys[j]:10s} dp {d:6.2f} dtw {dtw[j]:6.2f} -> {cut[0]:.2f}-{cut[1]:.2f} uzun {cut[1]-cut[0]:.2f}', 'TEKSHIR' if abs(mid(cut) - d) > 1 else '')
    a = [T0] + [q[1] for q in cuts]; e = [q[0] for q in cuts] + [T1]
    for j, k in enumerate(keys):
        a0, e0 = max(0, a[j] - .06), min(len(x) / sr, e[j] + .15)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ss', f'{a0:.3f}', '-t', f'{e0-a0:.3f}', '-af', V.FX, '-ar', '48000', '-ac', '1', f'{k}.wav'], check=True)
        ss = V.sentences(M[k]); ic = [q for q in c if q[0] > a[j] + .2 and q[1] < e[j] - .2]
        seg = []
        if len(ss) > 1 and len(ic) >= len(ss) - 1: seg = [round(ic[i][1] - a0, 2) for i in V.dp_bounds(ss, a[j], e[j], ic)]
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{k}.wav'])); cues[k] = {'d': round(d, 2), 'gap': [0] + seg}
        print(f'      {k:11s} {d:5.2f}s  {len(M[k])/d:.1f} harf/s  gaplar {cues[k]["gap"]}')
json.dump(cues, open('cues.json', 'w'), indent=0); print('jami', round(sum(c['d'] for c in cues.values()), 1))
