"""Ovozli batafsil qoʻllanma: gap va ekran bir-birini kutadi, shuning uchun aytilgan narsa shu paytda koʻrinadi.
Ovoz: OPUS dagi Proksima (Google AI Studio, «Mako»), matni ovoz/matn.py da, kesilishi ovoz/bol.py da. Robotni robot.py chizadi, hammasini yigish.py birlashtiradi.
Ishlatish: python3 yasa-ovozli.py lotin|krill <chiqish.mp4> <ovoz papkasi> [sinov]  ->  <chiqish>.xom.mp4 va <chiqish>.vaqt.json"""
import asyncio, sys, json, re
from pathlib import Path
from urllib.parse import quote
from playwright.async_api import async_playwright
import yasa as Y
from yasa import Olovchi, B, W, FPS, DT, RASM, KRILL, CHIQ, SINOV, kutil_rasm
OVOZ = Path(sys.argv[3]); CUE = json.loads((OVOZ / 'cues.json').read_text())
AMAKI, AKA = 'https://amaki.test', 'https://aka.test'  # qarindoshlarning telefoni: xotirasi alohida boʻlsin

class Ovozli(Olovchi):
    def __init__(s): super().__init__(); s.klip = []; s.faza = []; s.boblar = []; s.bol = None
    @property
    def t(s): return s.vt / 1000
    async def tugasin(s, ust=.28):
        """Aytilayotgan boʻlak tugaguncha suratga oladi."""
        if s.bol and (q := s.bol + ust - s.t) > 0: await s.kadrlar(q * 1000)
    def _ayt(s, id_, a, b): s.klip.append({'id': id_, 'a': round(a, 3), 'b': round(b, 3), 't': round(s.t, 3)}); s.bol = s.t + b - a
    async def ovoz(s, id_, toxta=None):
        """Yangi gap. toxta: shu raqamli jumlaga kelganda toʻxtab, ekranni kutadi (davom() bilan aytiladi)."""
        await s.tugasin(); c = CUE[id_]; s.id_ = id_; s.toxta = list(toxta or []); s.ulush = (0, s.t); s._ayt(id_, 0, c['gap'][s.toxta[0]] - .05 if s.toxta else c['d'])
    async def qism(s, id_, j0, j1=None):
        """Gapning bir necha jumlasi: j0 dan j1 gacha. Orasiga boshqa gap tushsa ham boʻladi."""
        await s.tugasin(); c = CUE[id_]; a = c['gap'][j0] - .05 if j0 else 0; s.id_ = id_; s.toxta = []; s.ulush = (a, s.t); s._ayt(id_, a, c['gap'][j1] - .05 if j1 else c['d'])
    def bob(s, nom): s.boblar.append([round(s.t, 1), nom])
    async def davom(s):
        await s.tugasin(.12); c = CUE[s.id_]; j = s.toxta.pop(0); a = c['gap'][j] - .05; s.ulush = (a, s.t); s._ayt(s.id_, a, c['gap'][s.toxta[0]] - .05 if s.toxta else c['d'])
    async def gacha(s, sekund):
        """Gapning shu soniyasigacha kutadi (gap boshidan hisoblaganda)."""
        q = s.ulush[1] + sekund - s.ulush[0] - s.t
        if q > 0: await s.kadrlar(q * 1000)
    async def jumla(s, j, oldin=0): await s.gacha(CUE[s.id_]['gap'][j] - oldin)
    async def korsat(s, sel, matn='', ms=900):
        """Bosmasdan, halqa bilan koʻrsatadi."""
        x, y = await s.joy(sel, matn); await s.kadrlar(70, False); x, y = await s.joy(sel, matn); await s.g.evaluate("([x,y])=>teg(x,y)", [x * 2, y * 2]); await s.kadrlar(ms); await s.g.evaluate("tegKet()"); await s.kadrlar(330)

async def main():
    async with async_playwright() as p:
        s = Ovozli(); await s.boshla(p); g = s.g
        # qarindoshlar telefoni: shu kodning oʻzi, lekin boshqa manzil (alohida xotira)
        async def ular(rt):
            u = rt.request.url
            try: await rt.fulfill(response=await rt.fetch(url=u.replace(AMAKI, 'http://127.0.0.1:8899').replace(AKA, 'http://127.0.0.1:8899')))
            except Exception as e: print('yol', u[:80], str(e)[:80])
        for o in (AMAKI, AKA): await s.c.route(o + '/**', ular)
        async def server(rt):
            h = dict(rt.request.headers); kim = h.get('origin', B); h['origin'] = B
            if rt.request.method == 'OPTIONS': return await rt.fulfill(status=204, headers={'access-control-allow-origin': kim, 'access-control-allow-methods': 'GET,POST,PUT,DELETE', 'access-control-allow-headers': 'Authorization,If-Match,Content-Type,X-Iz,X-Yordamchi'})
            try:
                r = await rt.fetch(url=rt.request.url.replace(W, 'http://127.0.0.1:8901'), headers=h); hh = dict(r.headers); hh['access-control-allow-origin'] = kim; await rt.fulfill(response=r, headers=hh)
            except Exception as e: print('server', str(e)[:80])
        await s.c.route(W + '/**', server)
        await g.add_script_tag(url='/shajara/kod/alifbo.js')
        await g.add_style_tag(content="#yuqori{left:312px;right:44px;height:330px;padding:56px 0 0;text-align:left}#raqam{justify-content:flex-start;gap:8px}#raqam i{width:12px;height:12px}#raqam i.shu{width:42px}#gap{font-size:60px;margin-top:20px}#kichik{font-size:37px;margin-top:10px}")
        m_ = (lambda t: g.evaluate('t=>alifbo.kirill(t)', t))
        async def m(t): return await m_(t) if KRILL and t else t
        async def gap(i, a, b=''): await g.evaluate('([i,a,b])=>gap(i,a,b)', [i, await m(a), await m(b)]); print(f'{s.t:6.1f}s  {i}. {a}', flush=True)
        await g.evaluate('raqamlar(20)'); s.bob('Boshlash')
        I = {k: await m(k) for k in ['Anvar', 'Karim', 'Yusuf', 'Nodira', 'Jasur', 'Samarqand', 'Rustam amaki', 'Sevara', 'Bobur', 'Olim', 'Aziza', 'Jasur akam', 'Bogʻbon edi. Hovlidagi olmalarni oʻzi ekkan.']}
        bolalar = await m('Gulnora 1962\nRustam 1965\nZulfiya 1968'); nabiralar = await m('1. Dilshod 1985\n2. Nargiza 1988\n3. Sanjar 1991\n4. Malika 1995')
        init = lambda st='': quote('user=' + quote('{"id":1,"first_name":"Anvar"}') + (f'&start_param={st}' if st else '') + '&auth_date=1&hash=a', safe='')
        kir = lambda o=B, st='': f"{o}/shajara/bot/{'?yozuv=krill' if KRILL and not st else ''}#tgWebAppData={init(st)}&tgWebAppVersion=9.1&tgWebAppPlatform=ios&tgWebAppThemeParams={quote(json.dumps({'bg_color': '#ffffff'}), safe='')}"
        odam = lambda n: f"[...document.querySelectorAll('.sh-odam')].findIndex(x=>x.textContent.includes('{n}'))"
        async def odamni(n, keyin=700):
            i = await s.f.evaluate(odam(n)); assert i >= 0, n
            await s.f.evaluate("i=>{document.querySelectorAll('.sh-odam').forEach((x,k)=>x.toggleAttribute('data-nishon',k===i))}", i); x, y = await s.f.evaluate("()=>{const r=document.querySelector('[data-nishon] .sh-maydon').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.4]}")
            await g.evaluate("([x,y])=>teg(x,y)", [x * 2, y * 2]); await s.kadrlar(330, False); await g.mouse.click(164 + x * 2, 360 + y * 2); await g.evaluate("tegKet()"); await s.kadrlar(keyin)
            kim = await s.f.evaluate("document.querySelector('#panel').hidden?'YOPIQ':document.querySelector('.p-bosh').innerText")
            if n not in kim: print('DIQQAT', n, 'oʻrniga', kim, [round(x), round(y)])
        async def sur(sel, d, ms=600):
            b = await s.f.evaluate("s=>document.querySelector(s).scrollTop", sel); n = max(1, round(ms / DT))
            for i in range(1, n + 1): await s.f.evaluate("([s,y])=>{document.querySelector(s).scrollTop=y}", [sel, b + d * (1 - (1 - i / n) ** 3)]); await s.kadrlar(DT, False)
        yop = lambda k=300: s.bos('.p-bosh .yop', keyin=k)
        async def almash(id_, keldi):
            """Boshqa telefon ekrani yon tomondan kiradi yoki qaytib ketadi."""
            if keldi: await g.evaluate("i=>anim(520,p=>{document.querySelector('#'+i).style.left=752*(1-p)+'px';document.querySelector('#tel').style.boxShadow='0 0 0 '+(3+5*p)+'px #4db1a8,0 30px 80px rgba(0,0,0,.45)'})", id_)
            else: await g.evaluate("i=>anim(520,p=>{const e=document.querySelector('#'+i);e.style.left=752*p+'px';document.querySelector('#tel').style.boxShadow='0 0 0 3px #cfa655,0 30px 80px rgba(0,0,0,.45)';if(p>=1)e.style.display='none'})", id_)
        async def telefon(id_, url, tayyor): await s.ilova(id_, url); await g.evaluate("i=>{document.querySelector('#'+i).style.cssText='z-index:5;left:752px'}", id_); await s.kutil(s.f, tayyor); await asyncio.sleep(.5)
        uygot = lambda f: f.evaluate("document.dispatchEvent(new Event('visibilitychange'))")

        # 1. salom: katta robot muqova ustida
        await g.evaluate("([a,b])=>{qosh(`<div class=varaq id=muq><img class=fon src='/__r/bobo1920.jpg' style='object-position:84% 50%'><div class=parda></div><div class=ich><h1>${a}</h1><h2>${b}</h2></div></div>`,'body')}", [await m('Shajara'), await m('Batafsil qoʻllanma')])
        await kutil_rasm(s); await g.evaluate("anim(11500,p=>{document.querySelector('#muq .fon').style.transform=`scale(${1+.07*p})`})"); await s.kadrlar(500); s.faza.append(['katta', s.t]); await s.ovoz('01-salom')
        t = [await m(x) for x in ['Shajara', 'bot', 'Assalomu alaykum! Yetti otangizni ayta olasizmi? Bu yerda oilangiz shajarasini yozasiz.', 'Shajaramni ochish', 'Video qoʻllanma', 'Savol-javob']]
        await s.tugasin(.1); await g.evaluate("(t)=>qosh(`<div class=yozishma><div class=tepa><img src='/shajara/bot/avatar.jpg'><span><b>${t[0]}</b><small>${t[1]}</small></span></div><div id=xab style='opacity:0'><div class=pufak><img src='/shajara/bot/${t[6]}.jpg'><p>${t[2]}</p></div><div class=tugmalar><span class=katta id=och>${t[3]}</span><span>${t[4]}</span><span>${t[5]}</span></div></div><div class=start id=st>START</div></div>`)", t + ['bot-krill' if KRILL else 'bot'])
        await kutil_rasm(s); await g.evaluate("ket('#muq',600)"); s.faza.append(['burchak', s.t]); await gap(1, 'Botni oching', '@yettiota_bot, keyin «Start»'); await s.kadrlar(450)
        # 2. bot
        await s.ovoz('02-bot'); await s.gacha(3.1); await s.bos('#st', studiya=True, keyin=60); await g.evaluate("ket('#st',200);anim(420,p=>{const e=document.querySelector('#xab');e.style.opacity=p;e.style.transform=`translateY(${(1-p)*60}px)`})")
        await s.ilova('men', kir()); await s.kutil(s.f, "document.querySelector('.portal>svg.naqsh')&&document.querySelector('#ism')"); await asyncio.sleep(.6); men = s.f
        await s.jumla(2, -1.3); await s.bos('#och', studiya=True, keyin=60); await g.evaluate("anim(420,p=>{const e=document.querySelector('.yozishma');e.style.transform=`translateY(${-p*100}%)`;if(p>=1)e.remove()})"); await s.kadrlar(500)
        # 3-4. ismlar
        await s.tugasin(); await gap(2, 'Ismingizni yozing', 'Raqam ham, parol ham soʻralmaydi'); await s.ovoz('03-ism'); await s.kadrlar(350); await s.bos('#ism', keyin=150); await s.yozuv(I['Anvar'], 90); await s.kadrlar(200); await s.bos('.qut .tugma', keyin=500)
        await s.tugasin(); await gap(3, 'Otangiz va bobongiz', 'Ism yetarli'); await s.ovoz('04-ota'); await s.yozuv(I['Karim'], 90); await s.kadrlar(150); await s.bos('.qut .tugma', keyin=450); await s.yozuv(I['Yusuf'], 90); await s.kadrlar(150); await s.bos('.qut .tugma', keyin=400)
        await s.jumla(2, -.9); await s.bos('.yon button', await m('Bilmayman'), keyin=900); await s.tugasin(.1); await s.bos('#savol .tugma.asosiy', keyin=0); await s.kutil(s.f, "document.querySelectorAll('.sh-odam').length===3")
        # 5. daraxt
        await gap(4, 'Daraxtingiz tayyor', 'Suring, kattalashtiring'); await s.kadrlar(300); await s.ovoz('05-daraxt'); await s.jumla(1, .1)
        await g.evaluate("teg(376,1000)"); await g.mouse.move(540, 1360); await g.mouse.down()
        for i in range(1, 25):
            d = 150 * (1 - (1 - i / 24) ** 2); await g.mouse.move(540 + d, 1360 + d * .9); await g.evaluate("([x,y])=>{const e=document.querySelector('#tegish');e.style.left=x+'px';e.style.top=y+'px'}", [376 + d, 1000 + d * .9]); await s.kadrlar(DT, False)
        await g.mouse.up(); await g.evaluate("tegKet()"); await s.kadrlar(250)
        for _ in range(16): await s.f.evaluate("document.querySelector('#chizma').dispatchEvent(new WheelEvent('wheel',{deltaY:-6,ctrlKey:true,clientX:200,clientY:420,bubbles:true,cancelable:true}))"); await s.kadrlar(DT, False)
        await s.jumla(2); await s.bos('[data-zum="0"]', keyin=900)
        # 6. maʼlumot
        await s.tugasin(); await gap(5, 'Insonning varagʻi', 'Yili, joyi, rasmi, xotiralar'); await s.ovoz('06-malumot'); await s.kadrlar(500); await odamni(I['Yusuf'], 700); await sur('.panel', 230); await s.jumla(1, .2)
        await s.f.evaluate("document.querySelectorAll('.p-ich input[type=text]').forEach((x,i)=>x.id='t'+i);document.querySelector('.p-ich textarea').id='iz'"); await s.bos('#t1', keyin=80); await s.yozuv('1935'); await s.bos('#t3', keyin=80); await s.yozuv(I['Samarqand'], 65); await s.jumla(2, .5); await s.bos('#iz', keyin=100); await s.yozuv(I['Bogʻbon edi. Hovlidagi olmalarni oʻzi ekkan.'], 50); await s.tugasin(); await sur('.panel', -900, 400)
        # 7. tez tuzish: tepadan pastga
        s.bob('Shajarani tez tuzish'); await yop(200); await s.bos('[data-zum="0"]', keyin=300)
        await gap(6, 'Tepadan boshlang', 'Eng katta boboning farzandlari'); await s.qism('20-tez', 0, 3); await s.jumla(2, .1); await odamni(I['Yusuf'], 700)
        await s.qism('07-birdan', 0); await s.jumla(1, .1); await s.bos('.qosh button', await m('Farzand'), keyin=500); await s.bos('.tanla button', await m('Birdan koʻp'), keyin=300); await s.bos('#birdan-matn', keyin=100); await s.jumla(2); await s.yozuv(bolalar, 75); await s.jumla(3, -.2); await sur('.panel', 400, 400); await s.jumla(4, -.6); await s.korsat('.birdan-q', await m('Rustam'), 700); await s.tugasin(.1)
        await s.bos('.p-amal .asosiy', keyin=600); await yop(); await s.bos('[data-zum="0"]', keyin=700)
        await gap(6, 'Qavatma-qavat pastga', 'Endi har birining bolalari'); await s.qism('20-tez', 3); await s.kadrlar(900); await odamni(await m('Gulnora'), 900); await s.jumla(4, .2); await s.bos('.qosh button', await m('Farzand'), keyin=500); await s.tugasin(.1)
        # 8. tayyor roʻyxat
        await gap(7, 'Tayyor roʻyxatni qoʻying', 'Raqami va yili bilan tushunadi'); await s.ovoz('21-royxat'); await s.bos('.tanla button', await m('Birdan koʻp'), keyin=300); await s.jumla(1, .5); await s.bos('#birdan-matn', keyin=250); await s.f.evaluate("t=>{const e=document.querySelector('#birdan-matn');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}))}", nabiralar); await s.kadrlar(900); await s.jumla(2, .8); await sur('.panel', 500, 500); await s.jumla(3, -.5); await s.bos('.p-amal .asosiy', keyin=700); await yop(250); await s.bos('[data-zum="0"]', keyin=700)
        # 9. kelin va kuyov
        await s.tugasin(); await gap(8, 'Kelin va kuyovlar', 'Bolalar ikkalasiga bogʻlanadi'); await s.ovoz('22-juft'); await odamni(await m('Zulfiya'), 400); await s.bos('.qosh button', await m('Turmush oʻrtogʻi'), keyin=350); await s.bos('#yangi-ism', keyin=60); await s.yozuv(I['Olim'], 65); await s.bos('.p-amal .asosiy', keyin=350)
        if not await s.f.evaluate("!!document.querySelector('.qosh')"): await yop(200); await odamni(await m('Zulfiya'), 300)
        await s.bos('.qosh button', await m('Farzand'), keyin=350); await s.bos('#yangi-ism', keyin=60); await s.yozuv(I['Aziza'], 65); await s.bos('.p-amal .asosiy', keyin=350); await s.f.evaluate("document.querySelector('.p-bosh .yop')?.click()"); await s.kadrlar(250); await s.bos('[data-zum="0"]', keyin=500); await s.jumla(2, .9); await s.korsat('#orqaga', ms=1500); await s.tugasin()
        # 10. keyingi savol
        await gap(9, 'Keyingi savolni oʻzi beradi', 'Bilmasangiz, kattalardan soʻraysiz'); await s.ovoz('08-savol'); await s.jumla(2, .1); await s.korsat('.yordam .asosiy', ms=900); await s.jumla(3, -.9); await s.korsat('.yordam .tugma', await m('Kattalardan soʻrash'), 1100); await s.tugasin()
        await s.bos('.yordam .asosiy', keyin=450); await s.bos('#yangi-ism', keyin=80); await s.yozuv(I['Nodira'], 65); await s.bos('.p-amal .asosiy', keyin=450); await yop(450)
        await s.bos('[data-zum="0"]', keyin=500); await odamni(I['Anvar'], 500); await s.bos('.qosh button', await m('Aka-uka'), keyin=450); await s.bos('#yangi-ism', keyin=80); await s.yozuv(I['Jasur'], 65); await s.bos('#panel label, #panel button', await m('Akasi'), keyin=200); await s.bos('.p-amal .asosiy', keyin=450); await s.f.evaluate("document.querySelector('.p-bosh .yop')?.click()"); await s.kadrlar(300); await s.bos('[data-zum="0"]', keyin=700)
        # 11. kim kimga kim
        await gap(10, 'Kim kimga kim?', 'Amaki, amma, togʻa, xola'); await s.ovoz('09-kim'); await s.jumla(1, .1); await s.bos('#menyu', keyin=500); await s.bos('.menyu-q', await m('Kim kimga kim?'), keyin=500)
        await s.f.evaluate("([a,b])=>{for(const[q,n]of[['#kim-x',a],['#kim-y',b]]){const e=document.querySelector(q);e.value=[...e.options].find(x=>x.textContent===n).value;e.dispatchEvent(new Event('change',{bubbles:true}))}}", [await m('Gulnora'), I['Anvar']]); await s.tugasin(1.3); await s.bos('.o-bosh .yop', keyin=300)
        # 12. ishni boʻlib olish: chizma
        s.bob('Kichik adminlar'); q = [await m(x) for x in ['Har shoxni oʻz odami yozsin', 'Rustam amaki', 'Gulnora amma', 'Zulfiya amma', 'Jasur akam', 'Bitta shajara', 'Kichik admin', 'U yozadi', 'Siz tasdiqlaysiz', 'Shajaraga kiradi']]
        await g.evaluate("""(q)=>{qosh(`<div class=varaq id=bol><style>#bol .k{position:absolute;width:400px;padding:30px 20px;border:3px solid #cfa655;border-radius:36px;background:#0f4a50;text-align:center;font:700 46px/1.15 Alegreya,serif;opacity:0}#bol .o{position:absolute;left:330px;top:870px;width:420px;height:420px;border-radius:50%;background:#14646f;border:8px solid #cfa655;display:grid;place-items:center;text-align:center;font:700 60px/1.05 Alegreya,serif;padding:40px}#bol svg{position:absolute;inset:0}#bol path{fill:none;stroke:#4db1a8;stroke-width:7;stroke-dasharray:600;stroke-dashoffset:600}#bol .q{position:absolute;left:130px;width:820px;padding:44px 30px;border-radius:40px;background:#14646f;border:4px solid #cfa655;text-align:center;font:700 64px/1.1 Alegreya,serif;opacity:0}</style>
          <svg viewBox='0 0 1080 1920'><path d='M280 690C300 800 360 860 420 920'/><path d='M800 690C780 800 720 860 660 920'/><path d='M280 1470C300 1360 360 1300 420 1240'/><path d='M800 1470C780 1360 720 1300 660 1240'/></svg>
          <h1 style='position:absolute;left:330px;right:50px;top:110px;font-size:72px;text-align:left' id=bolh>${q[0]}</h1><div class=o id=bolo>${q[5]}</div><div class=k style='left:80px;top:540px'>${q[1]}</div><div class=k style='left:600px;top:540px'>${q[2]}</div><div class=k style='left:80px;top:1480px'>${q[3]}</div><div class=k style='left:600px;top:1480px'>${q[4]}</div>
          <div class=q style='top:620px'>${q[7]}</div><div class=q style='top:960px'>${q[8]}</div><div class=q style='top:1300px'>${q[9]}</div></div>`,'body');kel('#bol',400)}""", q)
        await s.ovoz('23-bolish'); await s.jumla(2, -.3)
        for i in range(4): await g.evaluate("i=>{const k=document.querySelectorAll('#bol .k')[i],p=document.querySelectorAll('#bol path')[i];anim(420,v=>{k.style.opacity=v;k.style.transform=`scale(${.8+.2*v})`;p.style.strokeDashoffset=600*(1-v)})}", i); await s.kadrlar(520)
        await s.tugasin(.1); await g.evaluate("t=>{anim(350,v=>{for(const e of document.querySelectorAll('#bol .k,#bol path,#bolo'))e.style.opacity=1-v;if(v>=1)document.querySelector('#bolh').textContent=t})}", q[6]); await s.kadrlar(380); await s.ovoz('24-kimu'); await s.gacha(2.9)
        for i in range(3): await g.evaluate("i=>{const k=document.querySelectorAll('#bol .q')[i];anim(420,v=>{k.style.opacity=v;k.style.transform=`translateY(${(1-v)*50}px)`})}", i); await s.kadrlar(900)
        await s.tugasin()
        # 13. toʻrt qadam
        await g.evaluate("ket('#bol',400)"); await gap(12, 'Kichik admin qoʻshish', 'Toʻrt qadam'); await s.kadrlar(300); await s.ovoz('25-qadam', [2, 3, 4]); await s.jumla(1, .2); await gap(12, '1. «Ulashish»', 'Qisqa havola yarating'); await s.bos('#ulash2', keyin=700); await s.bos('.havola .tugma.asosiy', await m('Qisqa havola'), keyin=0); await s.kutil(s.f, "(document.querySelector('.havola-q input')||{value:''}).value.includes('startapp=')"); await s.kadrlar(600)
        await s.tugasin(.1); await gap(12, '2. «Kichik admin qoʻshish»', 'Oʻsha oynaning pastrogʻida'); await s.davom(); await s.kadrlar(500); await s.bos('.havola-q .tugma', await m('Kichik admin qoʻshish'), keyin=700)
        await s.tugasin(.1); await gap(12, '3. Ismini yozing', 'Sizga koʻrinadigan nomi'); await s.davom(); await s.bos('#admin-ism', keyin=80); await s.yozuv(I['Rustam amaki'], 65)
        await s.tugasin(.1); await gap(12, '4. Shoxini tanlang', 'Faqat oʻz avlodi yoki butun shajara'); await s.davom(); await s.kadrlar(300); await s.korsat('#admin-shox', ms=1200); await s.jumla(5, .7); await s.bos('#admin-shox', keyin=150); await s.f.evaluate("n=>{document.activeElement.blur();const e=document.querySelector('#admin-shox');e.value=[...e.options].find(x=>x.textContent.includes(n)).value}", await m('Rustam')); await s.tugasin()
        # 14. havolasi
        await gap(13, 'Shaxsiy havolasi', 'Faqat oʻziga yuboring'); await s.ovoz('26-havola'); await s.kadrlar(300); await s.bos('.admin-f .asosiy', keyin=0); await s.kutil(s.f, "!!document.querySelector('.admin-q.yangi input')"); await s.f.evaluate("document.querySelector('.oyna').scrollTop=0"); await s.jumla(1, .4); await s.korsat('.admin-q.yangi .soz', await m('Havolasini yuborish'), 1400); await s.jumla(2, .2); await gap(13, 'Har odamga alohida havola', 'Shunda kim nima yozgani bilinadi'); await s.tugasin()
        st = re.search(r'startapp=(.*)', await s.f.evaluate("document.querySelector('.admin-q.yangi input').value"))[1]; await s.f.evaluate("document.querySelector('.o-bosh .yop').click()")
        # 15. amakining telefoni
        await telefon('u', kir(AMAKI, st), "document.querySelectorAll('.sh-odam').length>=5&&document.querySelector('#oyna').open"); await almash('u', True); await gap(14, 'Rustam amakining telefoni', 'Havolani bosdi, botda ochildi'); await s.kadrlar(250); await s.ovoz('27-telefon', [2, 3]); await s.gacha(4.2)
        await s.bos('.o-ich .asosiy', keyin=350); await s.davom(); await s.kadrlar(600); await s.bos('.odam-q', await m('Rustam'), keyin=600); await s.davom(); await odamni(await m('Rustam'), 500); await s.bos('.qosh button', await m('Farzand'), keyin=350); await s.bos('.tanla button', await m('Birdan koʻp'), keyin=200); await s.bos('#birdan-matn', keyin=80); await s.yozuv(f"{I['Sevara']} 1992\n{I['Bobur']} 1996", 60); await s.bos('.p-amal .asosiy', keyin=450); await yop(300)
        await gap(14, 'Endi yuborish shart!', '«Bosh adminga yuborish»'); await s.qism('11-amaki', 2, 3); await s.qism('11-amaki', 3); await s.kadrlar(300); await s.korsat('.yordam .asosiy', ms=900); await s.bos('.yordam .asosiy', keyin=900); await s.bos('.o-ich .asosiy', keyin=0); await s.kutil(s.f, "!document.querySelector('#oyna').open"); await s.tugasin(.5)
        # 16. takliflar
        s.f = men; await men.evaluate("location.hash='#'"); await s.kutil(men, "[...document.querySelectorAll('.belgicha')].some(x=>!x.hidden)"); await asyncio.sleep(.2)
        await almash('u', False); await gap(15, 'Takliflar qayerda?', 'Roʻyxatda, kartochkada, qoʻngʻiroqchada'); await s.kadrlar(300); await s.ovoz('12-taklif', [1]); await s.gacha(3.3); await s.korsat('.belgicha', ms=900); await s.gacha(5.1)
        await s.bos('.karta-orov .karta', keyin=0); await s.kutil(men, "!!document.querySelector('.yordam.muhim')&&!document.querySelector('#xat i').hidden"); await s.korsat('.yordam.muhim .asosiy', ms=800); await s.korsat('#xat', ms=900); await s.davom(); await s.bos('#xat', keyin=900); await s.tugasin()
        # 17. qisman tasdiqlash, tarix, bekor qilish
        await gap(16, 'Bir qismini tasdiqlash', 'Kerak emasining belgisini oling'); await s.ovoz('28-qisman', [1]); await s.kadrlar(500); await s.bos('.taklif', I['Bobur'], keyin=500); await s.gacha(2.5); await s.bos('.taklif-t .asosiy', keyin=0); await s.kutil(men, "[...document.querySelectorAll('.sh-odam')].some(x=>x.textContent.includes('%s'))" % I['Sevara']); await s.kadrlar(700); await s.davom(); await s.bos('#xat', keyin=500); await s.f.evaluate("document.querySelector('.tarix').scrollIntoView({block:'center'})"); await s.korsat('.tarix', ms=1700); await s.tugasin(.5); await s.bos('.o-bosh .yop', keyin=300)
        await gap(16, 'Kichik adminni bekor qilish', 'Menyu, keyin «Kichik adminlar»'); await s.ovoz('29-bekor'); await s.bos('#menyu', keyin=500); await s.bos('.menyu-q', await m('Kichik adminlar'), keyin=700); await s.korsat('.admin-q .xavf', ms=1700); await s.tugasin(); await s.bos('.o-bosh .yop', keyin=300)
        # 18. topshirish
        s.bob('Bosh adminlikni topshirish')
        await s.tugasin(); await gap(17, 'Bosh adminlikni topshirish', 'Shajarani akangiz yuritsa'); await s.ovoz('13-topshir'); await s.jumla(1, .5); await s.bos('#menyu', keyin=550); await s.bos('.menyu-q', await m('Bosh adminlikni topshirish'), keyin=500); await s.bos('#top-kim', keyin=80); await s.yozuv(I['Jasur akam'], 65); await s.kadrlar(200); await s.bos('.admin-f .asosiy', keyin=0); await s.kutil(men, "!!document.querySelector('.admin-q.yangi input')"); await s.kadrlar(300); await s.korsat('.admin-q.yangi .soz', await m('Havolasini yuborish'), 900); await s.tugasin()
        st = re.search(r'startapp=(.*)', await men.evaluate("document.querySelector('.admin-q.yangi input').value"))[1]; await men.evaluate("document.querySelector('.o-bosh .yop').click()")
        # 14. qabul
        await telefon('a', kir(AKA, st), "document.querySelectorAll('.sh-odam').length>=5&&document.querySelector('#oyna').open"); await almash('a', True); await gap(18, 'Akangiz qabul qiladi', 'Endi bosh admin u'); await s.kadrlar(250); await s.ovoz('14-qabul', [1, 2, 3]); await s.gacha(1.6); await s.bos('.o-ich .asosiy', keyin=0); await s.kutil(s.f, "!!document.querySelector('.odam-q')"); await s.kadrlar(500)
        await s.davom(); await s.kadrlar(300); await s.bos('.odam-q', I['Jasur'], keyin=400); await s.tugasin(.1)
        s.f = men; await uygot(men); await s.kutil(men, "document.querySelector('#oyna').open"); await almash('a', False); await gap(18, 'Siz kichik admin boʻlasiz', 'Yozganlaringiz joyida'); await s.kadrlar(250); await s.davom(); await s.tugasin(.1); await s.davom(); await s.bos('.o-ich .asosiy', keyin=300); await s.bos('#menyu', keyin=450); await s.korsat('.menyu-q', await m('Bosh adminlikni qaytarish'), 1300); await s.tugasin(.2); await s.bos('.o-bosh .yop', keyin=300)
        # 20. rasm
        s.bob('Rasm, kirill, ilova')
        await gap(19, 'Rasm yoki PDF', 'Fayl bot yozishmasiga keladi'); await s.ovoz('15-rasm'); await s.bos('#ulash2', keyin=600); await s.bos('.fayllar .tugma', 'PNG', keyin=200)
        for _ in range(1200):
            if s.fayl: break
            await asyncio.sleep(.05)
        Path(RASM + 'png.png').write_bytes(s.fayl); await g.evaluate("qosh(`<div class=rasmcha id=rs><img src='/__r/png.png'></div>`)"); await kutil_rasm(s); await g.evaluate("anim(500,p=>{const e=document.querySelector('#rs');e.style.opacity=p;e.style.transform=`translateY(${(1-p)*80}px) scale(${.9+.1*p})`})"); await s.tugasin(.5)
        await g.evaluate("ket('#rs',300)"); await men.evaluate("document.querySelector('.o-bosh .yop').click()"); await s.kadrlar(350)
        # 16. alifbo
        await gap(20, 'Kirill yozuvi' if not KRILL else 'Lotin va kirill', 'Bir bosishda almashadi'); await s.ovoz('16-kirill'); await s.gacha(2.2); await s.bos('#menyu', keyin=450); await s.bos('.menyu-q[data-asl]', keyin=1500); await s.tugasin()
        # 17-18. xotira, ilova
        bet = "([i,a,q])=>qosh(`<div class=varaq id=${i}><span class=koshin style='top:0'></span><div class=ich style='bottom:auto;top:520px'><h1 style='font-size:92px;text-wrap:balance'>${a}</h1>${q.map(([h,p])=>`<h2 style='margin-top:84px;color:#cfa655;font-weight:700'>${h}</h2><p style='margin-top:12px'>${p}</p>`).join('')}</div><span class=koshin style='bottom:0'></span></div>`,'body')"
        async def sahifa(i, a, q): await g.evaluate(bet, [i, await m(a), [[await m(x), await m(y)] for x, y in q]]); await g.evaluate("i=>kel('#'+i,450)", i)
        await sahifa('y1', 'Yozganlaringiz oʻzingizda', [['Telefoningizda', 'Internet boʻlmasa ham ochiladi'], ['Oʻz Telegram bulutingizda', 'Telefon almashsa, shajara oʻzi chiqadi'], ['Rasmlar', 'Faqat shu telefonda qoladi']]); await s.ovoz('17-xotira'); await s.tugasin()
        await sahifa('y2', 'Android ilovasi', [['talaba.me/shajara', 'Internetsiz ham ishlaydi'], ['iPhone', 'Botning oʻzi yetarli: @yettiota_bot']]); await s.ovoz('18-ilova'); await s.tugasin()
        # 19. xayr: robot yana kattalashadi
        z = [await m(x) for x in ['Otangizning otasi kim edi?', 'Bugun kattalardan soʻrang']]
        await g.evaluate("(z)=>qosh(`<div class=varaq id=y3 style='background:#14646f'><div class=ich style='bottom:auto;top:1020px'><h1 style='font-size:104px;text-wrap:balance'>${z[0]}</h1><h2>${z[1]}</h2><p style='margin-top:90px;font-size:56px;font-weight:700;color:#f6e9c8'>@yettiota_bot</p><p style='margin-top:10px'>talaba.me/shajara</p></div></div>`,'body')", z); await g.evaluate("kel('#y3',450)"); s.faza.append(['oxiri', s.t]); await s.kadrlar(500); await s.ovoz('19-xayr'); await s.tugasin(2.2)
        Path(CHIQ + '.vaqt.json').write_text(json.dumps({'jami': s.t, 'klip': s.klip, 'faza': s.faza, 'boblar': s.boblar}, indent=0)); print('jami', round(s.t, 1)); await s.tugat()
asyncio.run(main())
