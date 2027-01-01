"""Video uchun sokin kuy: dutorga oʻxshash tor tovushi va yengil doira. Hammasi shu yerda hisoblab yasaladi, birovning yozuvi ishlatilmagan.
Ishlatish: python3 musiqa.py <chiqish.wav> [soniya]"""
import sys, numpy as np
from scipy.signal import lfilter, butter, fftconvolve
from scipy.io import wavfile
SR = 44100; D = float(sys.argv[2]) if len(sys.argv) > 2 else 150; r = np.random.default_rng(7)
N = int(SR * D); chap = np.zeros(N + SR * 4); ong = np.zeros_like(chap)
URISH = 60 / 78; LAD = [0, 1.5, 3, 5, 7, 8, 10]  # bayotga yaqin parda, ikkinchi pogʻona yarim tonga yaqin
hz = lambda p, okt=0: 146.83 * 2 ** ((LAD[p % 7] + 12 * (p // 7 + okt)) / 12)
def tor(f, uz, kuch):
    n = int(SR * uz); P = SR / f - .5; L = int(P); fr = P - L; q = r.uniform(-1, 1, L); q = np.convolve(q, np.ones(5) / 5, 'same'); x = np.zeros(n); x[:L] = q
    s = .9965 - .0000035 * f; y = lfilter([1], np.concatenate([[1], np.zeros(L - 1), -s * .5 * np.array([1 - fr, 1, fr])]), x)  # kasr kechikish: parda aniq chiqadi
    return y * np.minimum(1, np.linspace(uz * 9, 0, n)) * kuch
def doira(kuch, past=True):
    n = int(SR * .38); t = np.arange(n) / SR
    if past: return kuch * np.sin(2 * np.pi * (78 * t + 9 * np.exp(-t * 26) / 6)) * np.exp(-t * 13)
    b, a = butter(2, [1500 / (SR / 2), 5200 / (SR / 2)], 'band'); return kuch * lfilter(b, a, r.normal(0, 1, n)) * np.exp(-t * 46)
def qoy(y, t, pan=0):
    i = int(t * SR)
    if i + len(y) > len(chap): return
    chap[i:i + len(y)] += y * (1 - max(0, pan)); ong[i:i + len(y)] += y * (1 + min(0, pan))
MOTIV = [[(0, 4), (1, 5), (1.5, 4), (2, 3), (3, 2)], [(0, 4), (.5, 5), (1, 7), (2, 6), (2.5, 5), (3, 4)], [(0, 7), (1, 6), (1.5, 5), (2, 4), (3, 3), (3.5, 2)], [(0, 2), (1, 3), (1.5, 2), (2, 1), (3, 0)], [(0, 4), (1, 3), (1.5, 4), (2, 5), (2.5, 4), (3, 2)], [(0, 3), (1, 2), (2, 1), (2.5, 2), (3, 0)]]
TARTIB = [0, 1, 0, 3, 2, 4, 5, 3]; takt = 4 * URISH; k = 0
while k * takt < D + 1:
    t0 = k * takt; bosh = k < 2
    for z in (0, 2): qoy(tor(hz(0, -1), 2.6, .5), t0 + z * URISH, -.25); qoy(tor(hz(4, -1), 2.4, .32), t0 + (z + .5) * URISH, .25)
    if not bosh:
        for z, p in MOTIV[TARTIB[k % 8]]:
            t = t0 + z * URISH + r.normal(0, .006); qoy(tor(hz(p, 1), 1.9, .62 * r.uniform(.85, 1)), t, .12)
            if r.random() < .22: qoy(tor(hz(p, 1), .9, .28), t + URISH / 4, .12)
    if k >= 4:
        for z, p, g in [(0, 1, .5), (1, 0, .05), (1.5, 0, .04), (2, 1, .36), (3, 0, .055), (3.5, 0, .03)]: qoy(doira(g, bool(p)), t0 + z * URISH, .05)
    k += 1
t = np.arange(len(chap)) / SR; dr = sum(a * np.sin(2 * np.pi * f * t + p) for a, f, p in [(.05, 73.4, 0), (.035, 110.1, 1), (.02, 146.8, 2)]) * (.75 + .25 * np.sin(2 * np.pi * t / 11))
ir = r.normal(0, 1, int(SR * 1.7)) * np.exp(-np.arange(int(SR * 1.7)) / SR * 3.3); b, a = butter(1, 3200 / (SR / 2)); ir = lfilter(b, a, ir); ir /= np.sqrt((ir ** 2).sum())
q = []
for y, s in ((chap, 0), (ong, 331)): y = y + dr; q.append((y + .2 * fftconvolve(y, np.roll(ir, s))[:len(y)])[:N])
m = np.stack(q, 1); b, a = butter(1, 45 / (SR / 2), 'high'); m = lfilter(b, a, m, axis=0); m /= np.abs(m).max() / .62; m = np.tanh(m * 1.15) / 1.15
wavfile.write(sys.argv[1], SR, (m * 32767).astype(np.int16)); print('RMS dB', round(20 * np.log10(np.sqrt((m ** 2).mean())), 1), 'eng baland', round(float(np.abs(m).max()), 2))
