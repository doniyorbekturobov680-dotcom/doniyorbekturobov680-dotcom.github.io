#!/usr/bin/env python3
"""qidiruv.json: sayt ichidagi qidiruv uchun ro'yxat (maqola, tool, loyiha, savol, sahifa). Uni assets/main.js o'qiydi."""
import os, sys, re, json, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umumiy import *
from gen_sayt import faq_slug, md_plain, projects, project_url

out = []


def qosh(t, u, k, d='', s='', top=0):
    r = {'t': t, 'u': u.replace('/index.html', '/').lstrip('/'), 'k': k}
    if d: r['d'] = d if len(d) <= 120 else d[:118].rsplit(' ', 1)[0] + '…'
    if s: r['s'] = s
    if top: r['top'] = 1
    out.append(r)


qosh('TOPIK ball kalkulyatori', 'toollar/topik-kalkulyator/', 'Tool', "Ballingiz qaysi daraja va keyingisigacha qancha qoldi", 'topik ball daraja hisoblash 급 점수 ibt', 1)
K = load('_data/kitoblar.json')
qosh('OPUS kitoblari', 'index.html#kitoblar', 'Kitob', K.get('matn', ''), "topik kitob pdf bepul opus o'qish tinglash yozish lug'at " + ' '.join(b.get('nomi', '') for b in K.get('kitoblar', [])), 1)
KL = load('_data/klub.json')
qosh('Start-up club', 'klub/', 'Klub', KL.get('sarlavha', ''), "startup ariza jamoa g'oya biznes", 1)
for a in json.load(open(path('maqolalar/maqolalar.json'), encoding='utf-8')):
    qosh(a['sarlavha'], f"maqolalar/{a['slug']}/", 'Maqola', a.get('tavsif', ''), ' '.join(a.get('teglar', [])))
for t in load('_data/toollar.json').get('toollar', []):
    if 'topik-kalkulyator' not in t.get('havola', ''):
        qosh(t['nomi'], t['havola'], 'Tool', t.get('tavsif', ''), t.get('turi', ''))
for d in projects():
    qosh(d['nomi'], project_url(d), 'Loyiha', d.get('kartochka_matni', ''), f"{d.get('turi', '')} {' '.join(map(str, d.get('texnologiyalar') or []))}")
for l in load('_data/darslar.json').get('darslar') or []:
    v = youtube_id(l.get('youtube'))
    if v:
        qosh(l.get('sarlavha', ''), f'darslar/#dars-{v}', 'Video dars', l.get('tavsif', ''), l.get('mavzu', ''))
for q in load('_data/savollar.json').get('savollar', []):
    qosh(q['savol'], 'index.html#' + faq_slug(q['savol']), 'Savol', md_plain(q.get('javob', '')))
save_text('qidiruv.json', json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print(f'Tayyor: qidiruv.json ({len(out)} ta yozuv)')
