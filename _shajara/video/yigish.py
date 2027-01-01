"""Ovozli videoni yigʻadi: ekran yozuvi + robot kadrlari + ovoz + past kuy. Telegram bot URL orqali 20 MB gacha video yuboradi, shuning uchun hajm oldindan hisoblanadi.
Ishlatish: python3 yigish.py <yozuv.mp4 (yasa-ovozli.py chiqishi)> <robot kadrlari papkasi> <kuy.wav> <tayyor.mp4> [MB]"""
import sys, json, subprocess, tempfile, os
X, K, KUY, CHIQ = sys.argv[1:5]; MB = float(sys.argv[5]) if len(sys.argv) > 5 else 18.5
V = json.load(open(X + '.vaqt.json')); J = V['jami']; f = dict(V['faza']); UCH = .9; t2, t3, t1 = f['burchak'] + UCH, f['oxiri'], f['katta']
OV = 72; vb = int(MB * 8e6 / J / 1000 - OV - 6); print('davomiylik', round(J, 1), 'video kbit/s', vb)
olt = (f"[1:v]setpts=PTS-STARTPTS+{t1}/TB,format=rgba[a];[2:v]fps=30,setpts=PTS-STARTPTS+{t2}/TB,format=rgba[b];[3:v]setpts=PTS-STARTPTS+{t3}/TB,format=rgba[c];"
       f"[0:v][a]overlay=0:0:eof_action=pass:enable='between(t,{t1},{t2})'[p];[p][b]overlay=38:30:eof_action=pass:enable='between(t,{t2},{t3})'[q];[q][c]overlay=0:0:eof_action=pass:enable='gte(t,{t3})',scale=720:1280:flags=lanczos,format=yuv420p[v];"
       # kuy gap paytida pasayadi
       f"[4:a]aformat=channel_layouts=stereo,asplit[g][s];[5:a]volume=.30,atrim=0:{J},afade=t=in:d=1.5,afade=t=out:st={J - 3}:d=3[m];[m][s]sidechaincompress=threshold=.02:ratio=6:attack=60:release=900:makeup=1[d];[g][d]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000[o]")
kir = ['-i', X + '.xom.mp4', '-framerate', '30', '-i', f'{K}/katta-%05d.png', '-framerate', '15', '-i', f'{K}/kichik-%05d.png', '-framerate', '30', '-i', f'{K}/oxiri-%05d.png', '-i', X + '.ovoz.wav', '-i', KUY]
with tempfile.TemporaryDirectory() as d:
    oraliq = f'{d}/o.mkv'; subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', *kir, '-filter_complex', olt, '-map', '[v]', '-map', '[o]', '-t', str(J), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-c:a', 'pcm_s16le', oraliq])
    bob = f'{d}/b.txt'; B = V['boblar'] + [[J, '']]; open(bob, 'w').write(';FFMETADATA1\ntitle=Shajara: batafsil qoʻllanma\n' + ''.join(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(a * 1000)}\nEND={int(B[i + 1][0] * 1000)}\ntitle={n}\n' for i, (a, n) in enumerate(B[:-1])))
    umum = ['-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'slow', '-tune', 'animation', '-b:v', f'{vb}k', '-maxrate', f'{vb * 4}k', '-bufsize', f'{vb * 8}k', '-g', '150', '-pix_fmt', 'yuv420p', '-passlogfile', f'{d}/p']
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', oraliq, *umum, '-pass', '1', '-an', '-f', 'null', '/dev/null'])
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', oraliq, '-i', bob, '-map_metadata', '1', '-map_chapters', '1', *umum, '-pass', '2', '-c:a', 'aac', '-b:a', f'{OV}k', '-movflags', '+faststart', CHIQ])
print('tayyor', CHIQ, round(os.path.getsize(CHIQ) / 1e6, 2), 'MB')
