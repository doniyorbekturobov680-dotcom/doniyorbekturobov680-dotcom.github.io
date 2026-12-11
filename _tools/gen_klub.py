#!/usr/bin/env python3
"""Start-up club sahifalari.

  klub/index.html            ochiq sahifa: klub haqida + ariza formasi
  klub/azo/index.html        a'zolar uchun yopiq qism (shaxsiy kod bilan ochiladi)
  klub/boshqaruv/index.html  faqat siz uchun: a'zo qo'shish, kod berish, yopiq matnni yozish

Matnlar: _data/klub.json (admin panel -> "Start-up club").
Yopiq qism matni repoda HECH QACHON ochiq turmaydi: u brauzerda shifrlanadi va klub/yopiq.json'ga
faqat shifrlangan holda yoziladi (assets/klub.js). Bu skript yopiq.json'ga tegmaydi.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umumiy import *

K = load('_data/klub.json')
A = load('_data/aloqa.json')
P = '../'


def head(title, desc, canon, p, noindex=False):
    extra = ''
    if noindex:
        # Yopiq sahifalar: faqat o'z skriptlarimiz ishlaydi, ma'lumot faqat sayt va GitHub API'ga ketadi
        extra = ('\n<meta name="robots" content="noindex, nofollow">'
                 '\n<meta name="referrer" content="no-referrer">'
                 '\n<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; '
                 'style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; '
                 'img-src \'self\' data: https:; connect-src \'self\' https://api.github.com; '
                 'form-action \'self\'; base-uri \'none\'; object-src \'none\'">')
    return page_head(title, desc, canon, p, extra=extra)


def links(p):
    return [('index.html', 'Bosh sahifa'), ('klub/', 'Start-up club'), ('toollar/', 'Toollar'), ('maqolalar/index.html', 'Maqolalar'), ('index.html#loyihalar', 'Loyihalar')]


def public_page():
    endpoint = (K.get('forma_manzili') or A.get('email') or '').strip()
    who = ''.join(f'<li>{E(x)}</li>' for x in K.get('kimlar_uchun', []))
    gives = ''.join(f'<div class="k-card"><h3>{E(x.get("sarlavha", ""))}</h3><p>{E(x.get("matn", ""))}</p></div>' for x in K.get('nima_beradi', []))
    return f'''{head("Start-up club · Doniyorbek Turobov · talaba.me", K.get("matn", ""), SITE_URL + "/klub/", P)}
<body class="page-top klub">
{header(P, links(P))}
<main>
<section class="wrap p-hero">
<p class="crumbs"><a href="{P}index.html">← Bosh sahifa</a></p>
<span class="label">{E(K.get("belgi", "Start-up club"))}</span>
<h1>{E(K.get("sarlavha", ""))}</h1>
<p class="lead">{E(K.get("matn", ""))}</p>
<p class="k-actions"><a class="btn" href="#ariza">Ariza topshirish</a><a class="link k-login" href="azo/">A'zomisiz? Yopiq qismga kirish →</a></p>
</section>
<section class="band grid-paper torn" style="--tc:var(--paper)"><div class="wrap k-grid">
<div><span class="label">Kimlar uchun</span><ul class="k-list">{who}</ul></div>
<div class="k-cards">{gives}</div>
</div></section>
<section class="wrap k-form-wrap" id="ariza" aria-labelledby="ariza-h">
<span class="label">Ariza</span>
<h2 id="ariza-h" class="claim">Klubga qo'shilish</h2>
<p class="lead">{E(K.get("qabul_matni", ""))}</p>
<form class="k-form" id="klubForma" data-endpoint="{E(endpoint)}" novalidate>
<div class="k-row">
<label>Ismingiz<input name="Ism" required autocomplete="name" maxlength="80"></label>
<label>Telegram<input name="Telegram" required placeholder="@username" maxlength="60"></label>
</div>
<div class="k-row">
<label>Email<input name="email" type="email" required autocomplete="email" maxlength="120"></label>
<label>Qayerdasiz?<input name="Joylashuv" placeholder="Seul, Toshkent..." maxlength="80"></label>
</div>
<div class="k-row">
<label>Hozir nima qilasiz?<select name="Holat" required><option value="">Tanlang</option><option>Maktab o'quvchisi</option><option>Talaba</option><option>Ishlayman</option><option>O'z loyiham / biznesim bor</option><option>Boshqa</option></select></label>
<label>Haftasiga qancha vaqt ajrata olasiz?<select name="Vaqt" required><option value="">Tanlang</option><option>2 soatgacha</option><option>2-5 soat</option><option>5-10 soat</option><option>10 soatdan ko'p</option></select></label>
</div>
<label>G'oyangiz yoki nima qurmoqchisiz?<textarea name="Goya" required rows="4" maxlength="1500" placeholder="Bir-ikki jumla yetarli. G'oya hali yo'q bo'lsa, nimaga qiziqishingizni yozing."></textarea></label>
<label>Klubga nima olib kelasiz?<textarea name="Konikmalar" rows="3" maxlength="1000" placeholder="Masalan: Python, dizayn, sotuv, koreys tili, video montaj..."></textarea></label>
<label>Portfolio, GitHub yoki LinkedIn (ixtiyoriy)<input name="Havola" type="url" placeholder="https://" maxlength="200"></label>
<input type="text" name="_honey" class="k-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="k-check"><input type="checkbox" name="Rozilik" value="ha" required><span>Arizam faqat klubga qabul qilish uchun o'qilishiga roziman.</span></label>
<button class="btn" type="submit">Arizani yuborish</button>
<p class="k-status" role="status" aria-live="polite"></p>
</form>
</section>
</main>
{footer(P)}
<script src="{P}assets/main.js"></script>
<script src="{P}assets/klub.js"></script>
</body>
</html>
'''


def member_page():
    p = '../../'
    return f'''{head("A'zolar uchun · Start-up club · talaba.me", "Start-up club a'zolari uchun yopiq bo'lim.", SITE_URL + "/klub/azo/", p, noindex=True)}
<body class="page-top klub">
{header(p, links(p))}
<main>
<section class="wrap p-hero k-gate" id="kGate">
<p class="crumbs"><a href="../">← Start-up club</a></p>
<span class="label">A'zolar uchun</span>
<h1>Yopiq bo'lim</h1>
<p class="lead">Qabul qilinganingizda olgan shaxsiy kodingizni kiriting. Kod shu qurilmada eslab qolinadi.</p>
<form class="k-form k-code" id="kodForma" data-src="../yopiq.json">
<label>Kirish kodi<input name="kod" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TLB-XXXX-XXXX-XXXX-XXXX"></label>
<button class="btn" type="submit">Kirish</button>
<p class="k-status" role="status" aria-live="polite"></p>
</form>
<p class="k-note">Kodingiz yo'qmi? <a class="link" href="../#ariza">Ariza topshiring</a>.</p>
</section>
<section class="wrap k-inside" id="kInside" hidden>
<p class="crumbs"><a href="../">← Start-up club</a> · <button class="link k-logout" type="button" id="kChiqish">Chiqish</button></p>
<p class="k-hello" id="kSalom"></p>
<article class="a-body k-body" id="kMatn"></article>
<p class="k-note" id="kSana"></p>
</section>
</main>
{footer(p)}
<script src="{p}assets/main.js"></script>
<script src="{p}assets/klub.js"></script>
</body>
</html>
'''


def admin_page():
    p = '../../'
    return f'''{head("Klub boshqaruvi · talaba.me", "Start-up club boshqaruvi.", SITE_URL + "/klub/boshqaruv/", p, noindex=True)}
<body class="page-top klub kb">
{header(p, links(p))}
<main class="wrap p-hero">
<p class="crumbs"><a href="../">← Start-up club</a></p>
<span class="label">Faqat siz uchun</span>
<h1>Klub boshqaruvi</h1>

<section id="kbKirish" class="k-form-wrap">
<p class="lead" id="kbKirishMatn">Bosh parolni kiriting. Bu parol hech qayerga yuborilmaydi: u faqat shu brauzerda yopiq ma'lumotni ochadi.</p>
<form class="k-form" id="kbParolForma">
<label>Bosh parol<input type="password" name="parol" required autocomplete="current-password" minlength="10"></label>
<label id="kbParol2" hidden>Parolni takrorlang<input type="password" name="parol2" autocomplete="new-password"></label>
<label>GitHub token (admin panelga kiradigan o'sha token)<input type="password" name="token" autocomplete="off" placeholder="github_pat_..."></label>
<label class="k-check"><input type="checkbox" name="eslab"><span>Tokenni shu kompyuterda eslab qol. Faqat shaxsiy kompyuterda belgilang; belgilanmasa, token shu tab yopilguncha saqlanadi.</span></label>
<button class="btn" type="submit">Ochish</button>
<p class="k-status" role="status" aria-live="polite"></p>
</form>
</section>

<section id="kbPanel" hidden>
<div class="kb-cols">
<div>
<h2 class="kb-h">A'zolar <span id="kbSoni"></span></h2>
<form class="k-form kb-add" id="kbQosh">
<div class="k-row"><label>Ism<input name="ism" required maxlength="80"></label><label>Izoh (Telegram, email...)<input name="izoh" maxlength="120"></label></div>
<button class="btn" type="submit">A'zo qo'shish va kod yaratish</button>
</form>
<ul class="kb-list" id="kbRoyxat"></ul>
</div>
<div>
<h2 class="kb-h">Yopiq bo'lim matni</h2>
<p class="k-note">Markdown: # sarlavha, **qalin**, - ro'yxat, [matn](havola), ![rasm](havola). Telegram guruh havolasini shu yerga yozing.</p>
<textarea class="kb-text" id="kbMatn" rows="16"></textarea>
<details class="kb-prev"><summary>Ko'rinishini ko'rish</summary><div class="a-body" id="kbKorinish"></div></details>
</div>
</div>
<div class="kb-save">
<button class="btn" type="button" id="kbSaqla">Saqlash va saytga chiqarish</button>
<p class="k-status" id="kbHolat" role="status" aria-live="polite"></p>
</div>
<p class="k-note">Har saqlashda yopiq bo'lim yangi kalit bilan qayta shifrlanadi. O'chirilgan a'zoning kodi shu zahoti ishlamay qoladi. Sayt 1-2 daqiqada yangilanadi.</p>
</section>
</main>
{footer(p)}
<script src="{p}assets/main.js"></script>
<script src="{p}assets/klub.js"></script>
</body>
</html>
'''


def main():
    if K.get('yoqilgan') is False:
        print('  Start-up club o\'chirilgan, sahifalar yasalmadi.')
        return
    save_text('klub/index.html', public_page())
    save_text('klub/azo/index.html', member_page())
    save_text('klub/boshqaruv/index.html', admin_page())
    if not os.path.exists(path('klub', 'yopiq.json')):
        save_text('klub/yopiq.json', '{"v": 1, "azolar": {}}\n')
    print('Tayyor: klub/, klub/azo/, klub/boshqaruv/')


if __name__ == '__main__':
    main()
