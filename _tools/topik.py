"""TOPIK ball kalkulyatori: bosh sahifadagi blok va toollar/topik-kalkulyator/ sahifasi bir xil vidjetni ishlatadi.
Chegaralar (manba: topik.go.kr, KAIST Language Center, HKEAA TOPIK IBT qo'llanmasi, 2025-2026):
  qog'oz (PBT): TOPIK I 80/140 (200 dan), TOPIK II 120/150/190/230 (300 dan)
  IBT:          TOPIK I 121/236 (400 dan), TOPIK II 191/291/361/431 (600 dan)
O'zgarsa: shu yerdagi matn va assets/topik.js ichidagi QOIDA bir vaqtda yangilanadi."""
from umumiy import *

BOLIMLAR = [('t', 'Tinglash', '듣기', 62), ('y', 'Yozish', '쓰기', 40), ('o', "O'qish", '읽기', 74)]


def vidjet(p, bot):
    qator = ''.join(
        f'<div class="tk-r" data-b="{k}" style="--v:{v}%"><label for="tk-{k}"><b>{n}</b> <span lang="ko">{ko}</span></label>'
        f'<input class="tk-n" type="number" inputmode="numeric" min="0" max="100" value="{v}" aria-label="{n} balli">'
        f'<input class="tk-s" id="tk-{k}" type="range" min="0" max="100" value="{v}"></div>' for k, n, ko, v in BOLIMLAR)
    return f'''<div class="tk" id="topikHisob" data-bot="{E(bot)}" data-sahifa="{SITE_URL}/toollar/topik-kalkulyator/">
<div class="tk-in">
<div class="tk-tabs"><div class="tk-seg" role="group" aria-label="Imtihon"><button type="button" data-t="II" aria-pressed="true">TOPIK II</button><button type="button" data-t="I" aria-pressed="false">TOPIK I</button></div>
<div class="tk-seg" role="group" aria-label="Imtihon shakli"><button type="button" data-f="p" aria-pressed="true">Qog'oz</button><button type="button" data-f="i" aria-pressed="false">IBT</button></div></div>
{qator}
</div>
<div class="tk-out" role="status" aria-live="polite">
<div class="tk-top"><div class="tk-l"><b id="tkDaraja">4</b><span id="tkDarajaNomi">-daraja</span></div><div class="tk-j"><b id="tkJami">176</b><span id="tkMax">/ 300 ball</span></div></div>
<div class="tk-zina" id="tkZina" aria-hidden="true"></div>
<p class="tk-next" id="tkKeyingi">5-darajaga yana <b>14 ball</b> kerak.</p>
<p class="tk-tip" id="tkMaslahat">Eng katta zaxira yozishda: 40 / 100.</p>
<div class="tk-act"><button class="btn h-dark" type="button" id="tkUlash">Natijani ulashish</button><a class="h-link" id="tkKitob" href="{E(bot)}">Yozish kitobini bepul olish <span aria-hidden="true">→</span></a></div>
</div>
</div>'''


JADVAL = '''<div class="tbl"><table><thead><tr><th>Daraja</th><th>Qog'oz</th><th>IBT</th></tr></thead><tbody>
<tr><td>TOPIK I, 1-daraja</td><td><b>80</b> / 200</td><td><b>121</b> / 400</td></tr>
<tr><td>TOPIK I, 2-daraja</td><td><b>140</b> / 200</td><td><b>236</b> / 400</td></tr>
<tr><td>TOPIK II, 3-daraja</td><td><b>120</b> / 300</td><td><b>191</b> / 600</td></tr>
<tr><td>TOPIK II, 4-daraja</td><td><b>150</b> / 300</td><td><b>291</b> / 600</td></tr>
<tr><td>TOPIK II, 5-daraja</td><td><b>190</b> / 300</td><td><b>361</b> / 600</td></tr>
<tr><td>TOPIK II, 6-daraja</td><td><b>230</b> / 300</td><td><b>431</b> / 600</td></tr>
</tbody></table></div>'''

SAVOL = [
    ('TOPIK II da 5-daraja uchun nechta ball kerak?', "Qog'oz imtihonda 300 dan kamida 190 ball, IBT imtihonda 600 dan kamida 361 ball. Har bo'limdan alohida o'tish bali yo'q, daraja umumiy ballga qarab beriladi."),
    ("Yozish bo'limidan 0 ball olsam ham daraja beriladimi?", "Daraja umumiy ballga qarab beriladi, shuning uchun nazariy jihatdan mumkin. Lekin yozishdagi 20-30 ball ko'pincha butun bir darajani hal qiladi, uni bo'sh qoldirmang."),
    ("Sertifikat qancha vaqt amal qiladi?", "Natija e'lon qilingan kundan boshlab 2 yil. Universitetga hujjat topshirayotganda shu muddatni hisobga oling."),
]


def sahifa(bot, T):
    p = '../../'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebApplication", "name": "TOPIK ball kalkulyatori", "url": SITE_URL + "/toollar/topik-kalkulyator/", "applicationCategory": "EducationalApplication",
         "operatingSystem": "Web", "inLanguage": "uz", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
         "author": {"@id": SITE_URL + "/#men"}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in SAVOL]}]}
    desc = "Tinglash, yozish va o'qish ballaringizni kiriting: TOPIK darajangiz, keyingi darajagacha qolgan ball va qaysi bo'limni kuchaytirish kerakligi chiqadi. Qog'oz va IBT."
    extra = f'\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
    faq = ''.join(f'<details><summary><span class="h-fq-t">{E(q)}</span></summary><div class="h-fq-a"><p>{E(a)}</p></div></details>' for q, a in SAVOL)
    return f'''{page_head("TOPIK ball kalkulyatori: ballingiz qaysi daraja?", desc, SITE_URL + "/toollar/topik-kalkulyator/", p, extra=extra)}
<body class="page-top">
{header(p, joriy='tool')}
<main>
{p_hero(p, "TOPIK kalkulyatori", "Ballingiz qaysi darajaga yetadi?", "Uchta raqamni kiriting: darajangiz, keyingisigacha qancha qolgani va qayerdan ball olish osonroq ekani chiqadi.", 'kalkulyator', '화이팅!', (p + 'toollar/', 'Barcha toollar'))}
<section class="h-sec h-cream h-torn tk-sec"><div class="wrap">{vidjet(p, bot)}</div></section>
<section class="h-sec h-torn"><div class="wrap tk-info">
<div><h2>Daraja chegaralari</h2><p class="lead">Shu balldan boshlab daraja beriladi (2026-yil holati). IBT kompyuterda topshiriladi. Imtihon sanasi va natijani faqat rasmiy saytdan tekshiring: <a class="t-link" href="https://www.topik.go.kr" target="_blank" rel="noopener">topik.go.kr</a>.</p>{JADVAL}</div>
<div><h2>Ko'p so'raladi</h2><div class="faq h-faq">{faq}</div>
<p class="tk-more"><a class="h-link" href="{p}maqolalar/topik-2-tuzilmasi/">TOPIK II qanday tuzilgan: chizma bilan <span aria-hidden="true">→</span></a></p></div>
</div></section>
</main>
{footer(p, joriy='tool')}
<script src="{p}assets/main.js"></script>
<script src="{p}assets/topik.js"></script>
</body>
</html>
'''
