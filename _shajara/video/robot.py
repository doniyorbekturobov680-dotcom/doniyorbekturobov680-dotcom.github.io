"""Proksima robotini videoning ustiga chizadi: ogʻzi haqiqiy ovoz spektridan qimirlaydi.
Robot kodi va modeli OPUS saytidan (src/tour/robot.ts, public/robot/proksima.glb); esbuild bilan robot.js ga yigʻilgan boʻlishi kerak (OPUS=... ROBOTJS=...).
Ishlatish: python3 robot.py <chiqish.mp4> <ovoz papkasi> <kadrlar papkasi>   -> katta-*.png (boshi va oxiri, 1080x1920), kichik-*.png (burchakdagi)"""
import asyncio, sys, json, os, base64
import numpy as np
from pathlib import Path
from scipy.io import wavfile
from playwright.async_api import async_playwright
CHIQ, OVOZ, PAPKA = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]); PAPKA.mkdir(parents=True, exist_ok=True)
OPUS = os.environ.get('OPUS', '/home/claude/opus-koreys-tili-olami'); JS = os.environ.get('ROBOTJS', '/home/claude/proksima/r/robot.js'); SHU = Path(__file__).parent
FPS = 30; V = json.loads(Path(CHIQ + '.vaqt.json').read_text()); N = round(V['jami'] * FPS); SR = 48000
# ovoz yoʻlagi
y = np.zeros(int((V['jami'] + 2) * SR), np.float32); kesh = {}
for k in V['klip']:
    if k['id'] not in kesh: sr, w = wavfile.read(OVOZ / f"{k['id']}.wav"); assert sr == SR; kesh[k['id']] = w.astype(np.float32) / 32768
    q = kesh[k['id']][int(k['a'] * SR):int(k['b'] * SR)].copy(); m = min(480, len(q) // 4); q[:m] *= np.linspace(0, 1, m); q[-m:] *= np.linspace(1, 0, m); i = int(k['t'] * SR); y[i:i + len(q)] += q
wavfile.write(CHIQ + '.ovoz.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
# brauzerdagi AnalyserNode (fftSize 256, smoothing .55) kabi
win = np.blackman(256); TART = [4, 3, 5, 2, 6, 1, 7, 0, 8]; sm = np.zeros(129); peak = .25; OG = []
for f in range(N):
    for sub in range(3):
        i = int((f + sub / 3) / FPS * SR); b = y[max(0, i - 256):max(0, i - 256) + 256]; sm = .55 * sm + .45 * np.abs(np.fft.rfft(b * win)) / 256
    lev = np.clip((20 * np.log10(sm + 1e-9) + 100) / 70, 0, 1); raw = [lev[3 + k * 4:7 + k * 4].mean() for k in range(9)]; top = max(raw); peak = max(top, peak * .992, .12); bands = [0] * 9
    for k in range(9): bands[TART[k]] = min(1, raw[k] / peak) ** .8 if top > .2 else 0
    OG.append((float(min(1, lev[2:40].mean() / peak)) if top > .2 else 0., [float(x) for x in bands]))
fz = {n: t for n, t in V['faza']}; KATTA, KICHIK = 620, 250  # katta: muqova ustida; kichik: sarlavha yonida
t1, t2, t3 = fz['katta'], fz['burchak'], fz['oxiri']; UCH = .9
yum = lambda p: 0 if p < 0 else 1 if p > 1 else p * p * (3 - 2 * p)
def joy(t):
    """Robot kvadratining chap tepasi va oʻlchami (1080x1920 da)."""
    A, B, C = (230, 250, KATTA), (38, 30, KICHIK), (230, 210, KATTA)
    if t < t1 + .9: p = yum((t - t1) / .9); return (230 + (1 - p) * 900, 250 - (1 - p) * 420, KATTA)
    if t < t2 + UCH: p = yum((t - t2) / UCH); return tuple(a + (b - a) * p for a, b in zip(A, B))
    if t < t3: return B
    p = yum((t - t3) / 1.1); return tuple(a + (b - a) * p for a, b in zip(B, C))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def yol(rt):
            u = rt.request.url.split('proksima.test')[1].split('?')[0]
            f = SHU / 'robot.html' if u == '/' else Path(JS) if u == '/robot.js' else Path(OPUS + '/public' + u); await rt.fulfill(path=str(f), content_type={'.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary'}.get(f.suffix, 'application/octet-stream'))
        async def qism(nom, a, z, olcham, en, boy, katta, qadam=1):
            """a..z soniyalar orasidagi kadrlar. qadam=2: har ikkinchi kadr (15 fps), burchakdagi kichik robotga yetadi."""
            g = await b.new_page(viewport={'width': en, 'height': boy}); g.on('pageerror', lambda e: print('XATO', str(e)[:200])); await g.route('https://proksima.test/**', yol); await g.goto('https://proksima.test/'); await g.evaluate('boshla(%d)' % olcham)
            i0, i1 = round(a * FPS), min(N, round(z * FPS)); eski = None
            for i in range(i0, i1, qadam):
                f = PAPKA / f'{nom}-{(i - i0) // qadam:05d}.png'; t = i / FPS; v, bn = OG[i]; x, yy, o = joy(t); x2, y2, _ = joy(t + 1 / FPS)
                q = {'v': v, 'b': bn, 'lx': 0 if katta and (t < t2 or t > t3) else 330, 'ly': 60 if katta else 330, 'vx': (x2 - x) * FPS, 'vy': (y2 - yy) * FPS, 'kayfiyat': 'talk' if v > .05 else 'idle', 'sakra': katta and i in (round((t1 + 1.1) * FPS), round((V['jami'] - 1.6) * FPS))}
                q |= {'dt': qadam / FPS, 'en': en, 'boy': boy, **({'x': x, 'y': yy, 'o': o} if katta else {'x': 0, 'y': 0, 'o': en})}
                f.write_bytes(base64.b64decode(await g.evaluate('x=>kadr(x)', q)))
                if (i - i0) % 600 == 0: print(nom, i - i0, '/', i1 - i0, flush=True)
            await g.close(); return i0
        if 'sinov' in sys.argv:
            await qism('sk', t1 + 2, t1 + 2.2, KATTA, 1080, 1920, True); await qism('sb', t2 + .3, t2 + .5, KATTA, 1080, 1920, True); await qism('ss', t2 + 5, t2 + 5.3, KICHIK, KICHIK, round(KICHIK * 1.3), False, 2)
        else:
            faqat = [x for x in ('katta', 'kichik', 'oxiri') if x in sys.argv] or ['katta', 'kichik', 'oxiri']  # boʻlaklarni alohida jarayonlarda ham chizsa boʻladi
            if 'katta' in faqat: await qism('katta', t1, t2 + UCH, KATTA, 1080, 1920, True)
            if 'kichik' in faqat: await qism('kichik', t2 + UCH, t3, KICHIK, KICHIK, round(KICHIK * 1.3), False, 2)
            if 'oxiri' in faqat: await qism('oxiri', t3, V['jami'], KATTA, 1080, 1920, True)
        await b.close()
asyncio.run(main()); print('tayyor')
