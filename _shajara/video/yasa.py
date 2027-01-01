"""Video qoʻllanma: ilovaning haqiqiy ekranlari kadrma-kadr suratga olinadi, shuning uchun sekin kompyuterda ham silliq chiqadi.
Kerak: playwright (chromium), ffmpeg, sayt ildizida `python3 -m http.server 8899`, server `wrangler dev` 8901-portda, fon rasmi RASM papkasida (bobo1920.jpg).
Ishlatish: python3 yasa.py lotin|krill <chiqish.mp4> [musiqa.wav] [sinov]"""
import asyncio, sys, json, re, subprocess, hashlib, base64
from urllib.parse import quote, unquote
from pathlib import Path
from playwright.async_api import async_playwright
SHU = Path(__file__).parent
KRILL = sys.argv[1] == 'krill'; CHIQ = sys.argv[2]; MUSIQA = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else ''; SINOV = 'sinov' in sys.argv
RASM = '/home/claude/ish/rasm/'
FPS = 30; DT = 1000 / FPS
B = 'https://talaba.me'; W = 'https://shajara-server.doniyorbekturobov680.workers.dev'; BW = 'https://shajara-bot.doniyorbekturobov680.workers.dev'

class Olovchi:
    def __init__(s): s.vt = 0; s.kadr = 0; s.oxiri = b''; s.bulut = {}; s.fayl = None; s.nuqta = []
    async def boshla(s, p):
        s.b = await p.chromium.launch(args=['--font-render-hinting=none', '--disable-lcd-text'])
        c = await s.b.new_context(viewport={'width': 1080, 'height': 1920}, service_workers='block', locale='uz', color_scheme='light')
        async def sayt(rt):
            u = rt.request.url
            try:
                if '/__studiya' in u: return await rt.fulfill(body=(SHU / 'studiya.html').read_text(), content_type='text/html; charset=utf-8')
                if '/__r/' in u: return await rt.fulfill(path=RASM + u.split('/')[-1])
                await rt.fulfill(response=await rt.fetch(url=u.replace(B, 'http://127.0.0.1:8899').replace(W, 'http://127.0.0.1:8901')))
            except Exception as e: print('yol', u[:80], str(e)[:80])
        async def fayl(rt):
            h = {'access-control-allow-origin': B, 'access-control-allow-headers': 'x-init,x-nom,content-type'}
            if rt.request.method == 'OPTIONS': return await rt.fulfill(status=200, headers=h)
            s.fayl = rt.request.post_data_buffer; await rt.fulfill(status=200, json={'ok': True}, headers=h)
        await c.route(B + '/**', sayt); await c.route(W + '/**', sayt); await c.route(BW + '/**', fayl)
        def tg(src, tur, j):
            x = json.loads(j)
            if tur != 'web_app_invoke_custom_method': return None
            m, q = x['method'], x['params']; bulut = s.bulut.setdefault(src['frame'].url.split('/shajara')[0], {})  # har telefonning oʻz buluti
            if m == 'getStorageKeys': r = list(bulut)
            elif m == 'getStorageValues': r = {k: bulut.get(k, '') for k in q['keys']}
            elif m == 'saveStorageValue': bulut[q['key']] = q['value']; r = True
            else: [bulut.pop(k, None) for k in q['keys']]; r = True
            return json.dumps({'req_id': x['req_id'], 'result': r})
        await c.expose_binding('__tg', tg)
        await c.add_init_script("if(window!==top)window.TelegramWebviewProxy={postEvent:(t,j)=>{window.__tg(t,j).then(r=>r&&window.Telegram.WebView.receiveEvent('custom_method_invoked',JSON.parse(r)))}}")
        await c.clock.install(time=1798800000); s.c = c
        s.g = await c.new_page(); s.g.on('pageerror', lambda e: print('PAGEERROR', str(e)[:200]))
        await s.g.goto(B + '/__studiya'); await s.g.evaluate("Promise.all(['700 62px Alegreya','500 62px Alegreya','400 37px \"Alegreya Sans\"','500 37px \"Alegreya Sans\"','700 37px \"Alegreya Sans\"'].flatMap(f=>[document.fonts.load(f,'Aʻ'),document.fonts.load(f,'Жқ')]))")
        await c.clock.pause_at(1798800003)
        s.ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', CHIQ + '.xom.mp4'], stdin=subprocess.PIPE)
    ANIM = """(vt)=>{let n=0;for(const a of document.getAnimations()){if(a.__s===undefined){a.__s=vt;a.pause()}const t=vt-a.__s,e=a.effect.getComputedTiming().endTime;if(t>=e)a.finish();else{a.currentTime=t;n++}}return n}"""
    async def bir(s):
        """Bitta kadr: vaqt DT ga suriladi, animatsiyalar qoʻlda yuritiladi."""
        s.vt += DT; await s.c.clock.run_for(round(s.vt) - round(s.vt - DT))
        n = await s.g.evaluate("t=>{__kadr(t);return ish.length}", s.vt)
        for f in s.g.frames:
            try: n += await f.evaluate(s.ANIM, s.vt)
            except Exception: pass
        return n
    async def olish(s, n=None):
        s.oxiri = await s.g.screenshot(type='jpeg', quality=93, animations='allow', caret='initial'); return s.oxiri
    def yoz(s, k=1):
        for _ in range(k): s.ff.stdin.write(s.oxiri); s.kadr += 1
    async def kadrlar(s, ms, tinch=True):
        """ms davomida suratga oladi. Hech narsa qimirlamasa, oxirgi kadr takrorlanadi."""
        jami = round(ms / DT); i = 0; birxil = 0; old = None
        if SINOV:  # tez koʻrish: har sahnadan bitta kadr
            for _ in range(jami): await s.bir()
            await s.olish(); s.yoz(1); return
        while i < jami:
            n = await s.bir(); await s.olish(); s.yoz(); i += 1
            h = hashlib.md5(s.oxiri).digest(); birxil = birxil + 1 if h == old and not n else 0; old = h
            if tinch and birxil >= 5:
                qoldi = jami - i; s.yoz(qoldi); s.vt += qoldi * DT; await s.c.clock.run_for(round(qoldi * DT)); return
    async def kutil(s, fr, shart, son=400):
        for _ in range(son):
            try:
                if await fr.evaluate(shart): return
            except Exception: pass
            await asyncio.sleep(.02); await s.c.clock.run_for(5)
        raise Exception('kutildi: ' + shart)
    async def ilova(s, id_, manzil):
        await s.g.evaluate("([i,u])=>{const f=document.createElement('iframe');f.id=i;f.src=u;document.querySelector('#ekran').prepend(f)}", [id_, manzil]); await asyncio.sleep(.3)
        s.f = [f for f in s.g.frames if f != s.g.main_frame][-1]; s.fid = id_
    async def joy(s, sel, matn='', ich=''):
        """Ilova ichidagi element markazi (ekran koordinatasida)."""
        r = await s.f.evaluate("""([s,m])=>{const q=[...document.querySelectorAll(s)].filter(x=>x.getClientRects().length&&(!m||x.textContent.trim().includes(m)));const e=q.sort((a,b)=>a.textContent.length-b.textContent.length)[0];if(!e)return null;const p=e.closest('.panel,.oyna,.uy');const r0=e.getBoundingClientRect();if(p&&(r0.bottom>innerHeight-20||r0.top<80))e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}""", [sel, matn])
        if not r: raise Exception(f'topilmadi: {sel} {matn}')
        return r
    async def bos(s, sel, matn='', keyin=500, studiya=False):
        if studiya: x, y = await s.g.evaluate("s=>{const e=document.querySelector(s).getBoundingClientRect(),k=document.querySelector('#ekran').getBoundingClientRect();return [e.left+e.width/2-k.left,e.top+e.height/2-k.top]}", sel)
        else:
            x, y = await s.joy(sel, matn); await s.kadrlar(70, False); x, y = await s.joy(sel, matn); x *= 2; y *= 2
        await s.g.evaluate("([x,y])=>teg(x,y)", [x, y]); await s.kadrlar(330, False)
        if not studiya: await s.g.mouse.click(164 + x, 360 + y)
        await s.g.evaluate("tegKet()"); await s.kadrlar(keyin)
    async def yozuv(s, t, tez=75):
        for h in t:
            if h == '\n': await s.g.keyboard.press('Enter')
            else: await s.g.keyboard.insert_text(h)
            await s.kadrlar(tez, False)
    async def tugat(s):
        s.ff.stdin.close(); s.ff.wait(); await s.b.close(); print('kadr', s.kadr, 'soniya', round(s.kadr / FPS, 1))

async def main():
    async with async_playwright() as p:
        s = Olovchi(); await s.boshla(p); g = s.g
        await g.add_script_tag(url='/shajara/kod/alifbo.js')
        K = (lambda t: g.evaluate('t=>alifbo.kirill(t)', t)) if KRILL else None
        async def m(t): return await K(t) if KRILL and t else t
        belgilar = []
        async def gap(i, a, b=''):
            belgilar.append((round(s.kadr / FPS, 1), a)); await g.evaluate('([i,a,b])=>gap(i,a,b)', [i, await m(a), await m(b)]); print(f'{s.kadr / FPS:6.1f}s  {i}. {a}', flush=True)
        await g.evaluate('raqamlar(11)')
        # 0. muqova
        ism = {k: await m(k) for k in ['Anvar', 'Karim', 'Yusuf', 'Nodira', 'Samarqand', 'Rustam amaki', 'Sevara']}
        bolalar = await m('Gulnora 1962\nRustam 1965\nZulfiya 1968')
        await g.evaluate("([a,b,c])=>{qosh(`<div class=varaq id=muq><img class=fon src='/__r/bobo1920.jpg' style='object-position:84% 50%'><div class=parda></div><div class=ich><h1>${a}</h1><h2>${b}</h2><p>${c}</p></div></div>`,'body')}", [await m('Shajara'), await m('Yetti otangizni yozing'), await m('Telegram bot va Android ilova uchun qoʻllanma')])
        await kutil_rasm(s); await g.evaluate("anim(3400,p=>{document.querySelector('#muq .fon').style.transform=`scale(${1+.05*p})`})"); await s.kadrlar(3200)
        # 1. bot
        t = [await m(x) for x in ['Shajara', 'bot', 'Assalomu alaykum! Yetti otangizni ayta olasizmi? Bu yerda oilangiz shajarasini yozasiz.', 'Shajaramni ochish', 'Video qoʻllanma', 'Savol-javob']]
        await g.evaluate("(t)=>qosh(`<div class=yozishma><div class=tepa><img src='/shajara/bot/avatar.jpg'><span><b>${t[0]}</b><small>${t[1]}</small></span></div><div id=xab style='opacity:0'><div class=pufak><img src='/shajara/bot/${t[6]}.jpg'><p>${t[2]}</p></div><div class=tugmalar><span class=katta id=och>${t[3]}</span><span>${t[4]}</span><span>${t[5]}</span></div></div><div class=start id=st>START</div></div>`)", t + ['bot-krill' if KRILL else 'bot'])
        await kutil_rasm(s); await g.evaluate("ket('#muq',450)"); await gap(1, 'Botni oching, «Start» ni bosing', '@yettiota_bot'); await s.kadrlar(1700)
        await s.bos('#st', studiya=True, keyin=60); await g.evaluate("ket('#st',200);anim(420,p=>{const e=document.querySelector('#xab');e.style.opacity=p;e.style.transform=`translateY(${(1-p)*60}px)`})"); await s.kadrlar(1900)
        init = quote('user=' + quote('{"id":1,"first_name":"Anvar"}') + '&auth_date=1&hash=a', safe='')
        kir = lambda q='', st='': f"/shajara/bot/{'?yozuv=krill' if KRILL else ''}#tgWebAppData={init}&tgWebAppVersion=9.1&tgWebAppPlatform=ios&tgWebAppThemeParams={quote(json.dumps({'bg_color': '#ffffff'}), safe='')}"
        await s.ilova('men', B + kir()); await s.kutil(s.f, "document.querySelector('.portal>svg.naqsh')&&document.querySelector('#ism')"); await asyncio.sleep(.6)
        await s.bos('#och', studiya=True, keyin=60); await g.evaluate("anim(420,p=>{const e=document.querySelector('.yozishma');e.style.transform=`translateY(${-p*100}%)`;if(p>=1)e.remove()})"); await s.kadrlar(500)
        # 2-3. ismlar
        await gap(2, 'Ismingizni yozing', 'Telefon raqam ham, parol ham soʻralmaydi'); await s.kadrlar(1100)
        await s.bos('#ism', keyin=250); await s.yozuv(ism['Anvar']); await s.kadrlar(250); await s.bos('.qut .tugma', keyin=700)
        await gap(3, 'Keyin otangiz va bobongiz', 'Ism yetarli. Bilganingizcha yozasiz'); await s.kadrlar(700)
        for x in ['Karim', 'Yusuf']: await s.yozuv(ism[x]); await s.kadrlar(200); await s.bos('.qut .tugma', keyin=650)
        await s.kadrlar(300); await s.bos('.yon button', await m('Bilmayman'), keyin=1100); await s.bos('#savol .tugma.asosiy', keyin=0)
        await s.kutil(s.f, "document.querySelectorAll('.sh-odam').length===3"); await gap(4, 'Daraxtingiz tayyor', 'Surib va kattalashtirib koʻrasiz'); await s.kadrlar(2300)
        # 5. maʼlumot
        await gap(5, 'Insonni bosib, maʼlumotini yozing', 'Yili, joyi, rasmi va xotiralar'); await s.kadrlar(600)
        odam = lambda n: f"[...document.querySelectorAll('.sh-odam')].findIndex(x=>x.textContent.includes('{n}'))"
        async def odamni(n, keyin=700):
            i = await s.f.evaluate(odam(n)); assert i >= 0, (n, await s.f.evaluate("[...document.querySelectorAll('.sh-odam')].map(x=>x.textContent)")); await s.f.evaluate("i=>{document.querySelectorAll('.sh-odam').forEach((x,k)=>x.toggleAttribute('data-nishon',k===i))}", i); x, y = await s.f.evaluate("()=>{const r=document.querySelector('[data-nishon] .sh-maydon').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.4]}")
            await g.evaluate("([x,y])=>teg(x,y)", [x * 2, y * 2]); await s.kadrlar(330, False); await g.mouse.click(164 + x * 2, 360 + y * 2); await g.evaluate("tegKet()"); await s.kadrlar(keyin)
        async def sur(sel, d, ms=600):
            b = await s.f.evaluate("s=>document.querySelector(s).scrollTop", sel); n = max(1, round(ms / DT))
            for i in range(1, n + 1): await s.f.evaluate("([s,y])=>{document.querySelector(s).scrollTop=y}", [sel, b + d * (1 - (1 - i / n) ** 3)]); await s.kadrlar(DT, False)
        await odamni(ism['Yusuf'], 900); await sur('.panel', 230)
        await s.f.evaluate("document.querySelectorAll('.p-ich input[type=text]').forEach((x,i)=>x.id='t'+i)"); await s.bos('#t1', keyin=150); await s.yozuv('1935'); await s.bos('#t3', keyin=150); await s.yozuv(ism['Samarqand']); await s.kadrlar(900); await sur('.panel', -600, 400)
        # 6. birdan
        await gap(6, 'Farzandlarini birdan qoʻshing', 'Har qatorga bitta ism. Jinsini oʻzi topadi'); await s.kadrlar(700)
        await s.bos('.qosh button', await m('Farzand'), keyin=550); await s.bos('.tanla button', await m('Birdan koʻp'), keyin=500); await s.bos('#birdan-matn', keyin=150); await s.yozuv(bolalar, 55); await s.kadrlar(900); await sur('.panel', 400, 400); await s.kadrlar(500)
        await s.bos('.p-amal .asosiy', keyin=900); await s.bos('.p-bosh .yop', keyin=300); await s.bos('[data-zum="0"]', keyin=2000)
        # 7. keyingi savol
        await gap(7, 'Keyingi savolni oʻzi eslatadi', 'Bilmasangiz, «Kattalardan soʻrash» bilan qarindoshingizga yuborasiz'); await s.kadrlar(2300)
        await s.bos('.yordam .asosiy', keyin=700)
        if not await s.f.evaluate("!!document.querySelector('#yangi-ism')"): print('DIQQAT: yangi-ism yoʻq', await s.f.evaluate("document.querySelector('#panel').innerText.slice(0,200)"))
        await s.bos('#yangi-ism', keyin=120); await s.yozuv(ism['Nodira']); await s.bos('.p-amal .asosiy', keyin=700); await s.bos('.p-bosh .yop', keyin=300); await s.bos('[data-zum="0"]', keyin=1100)
        # 8. kim kimga kim
        await gap(8, 'Kim kimga kim boʻladi?', 'Amaki, amma, togʻa, xola, jiyan: hammasini aytadi'); await s.bos('#menyu', keyin=600); await s.bos('.menyu-q', await m('Kim kimga kim?'), keyin=500)
        await s.f.evaluate("([a,b])=>{for(const[q,n]of[['#kim-x',a],['#kim-y',b]]){const e=document.querySelector(q);e.value=[...e.options].find(x=>x.textContent===n).value;e.dispatchEvent(new Event('change',{bubbles:true}))}}", [await m('Gulnora'), ism['Anvar']]); await s.kadrlar(3000); await s.bos('.o-bosh .yop', keyin=450)
        # 9. kichik admin
        await gap(9, 'Qarindoshlarni taklif qiling', 'Ular oʻz telefonida yozadi, siz tasdiqlaysiz'); await s.bos('#ulash2', keyin=800); await s.bos('.havola .tugma.asosiy', await m('Qisqa havola'), keyin=0); await s.kutil(s.f, "(document.querySelector('.havola-q input')||{value:''}).value.includes('startapp=')"); await s.kadrlar(900)
        await s.bos('.havola-q .tugma', await m('Kichik admin qoʻshish'), keyin=700); await s.bos('#admin-ism', keyin=120); await s.yozuv(ism['Rustam amaki'], 55)
        await s.bos('#admin-shox', keyin=200); await s.f.evaluate("n=>{document.activeElement.blur();const e=document.querySelector('#admin-shox');e.value=[...e.options].find(x=>x.textContent.includes(n)).value}", await m('Rustam')); await s.kadrlar(900); await s.bos('.admin-f .asosiy', keyin=0); await s.kutil(s.f, "!!document.querySelector('.admin-q.yangi input')"); await s.f.evaluate("document.querySelector('.oyna').scrollTop=0"); await s.kadrlar(1700)
        h = await s.f.evaluate("document.querySelector('.admin-q.yangi input').value"); await s.f.evaluate("document.querySelector('.o-bosh .yop').click()")
        # qarindosh telefoni
        b_ = re.search(r'startapp=(.*)', h)[1]; k = b_[1:] if b_[0] == 'c' else b_; manzil = f"{B}/shajara/daraxt/{'?yozuv=krill' if KRILL else ''}#y={k[1:13]}.{k[13:35]}.{k[57:]}.{k[35:57]}"
        men = s.f
        await s.ilova('u', manzil); await g.evaluate("document.querySelector('#u').style.cssText='z-index:5;left:752px'"); await s.kutil(s.f, "document.querySelectorAll('.sh-odam').length>=5&&document.querySelector('.yordam')"); await asyncio.sleep(.5)
        await g.evaluate("anim(520,p=>{document.querySelector('#u').style.left=752*(1-p)+'px';document.querySelector('#tel').style.boxShadow='0 0 0 '+(3+5*p)+'px #4db1a8,0 30px 80px rgba(0,0,0,.45)'})"); await gap(9, 'Rustam amaki oʻz telefonida', 'Havolani ochdi. Faqat oʻz shoxini oʻzgartira oladi'); await s.kadrlar(2000)
        await odamni(await m('Rustam'), 800); await s.bos('.qosh button', await m('Farzand'), keyin=500); await s.bos('#yangi-ism', keyin=120); await s.yozuv(ism['Sevara']); await s.kadrlar(250); await s.bos('.p-amal .asosiy', keyin=500); await s.bos('.p-bosh .yop', keyin=700)
        await s.bos('.yordam .asosiy', keyin=900); await s.bos('.o-ich .asosiy', keyin=0); await s.kutil(s.f, "!document.querySelector('#oyna').open"); await s.kadrlar(1300)
        # 10. tasdiq
        s.f = men; await men.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await s.kutil(men, "!!document.querySelector('.yordam.muhim')")
        await g.evaluate("anim(520,p=>{const e=document.querySelector('#u');e.style.left=752*p+'px';document.querySelector('#tel').style.boxShadow='0 0 0 3px #cfa655,0 30px 80px rgba(0,0,0,.45)';if(p>=1)e.remove()})"); await gap(10, 'Siz koʻrib, tasdiqlaysiz', 'Tasdiqlamaguningizcha shajarada hech narsa oʻzgarmaydi'); await s.kadrlar(1800)
        await s.bos('.yordam.muhim .asosiy', keyin=1300); await s.bos('.taklif-t .asosiy', keyin=0); await s.kutil(men, "[...document.querySelectorAll('.sh-odam')].some(x=>x.textContent.includes('%s'))" % ism['Sevara']); await s.kadrlar(500); await s.bos('[data-zum="0"]', keyin=1700)
        # 11. rasm
        await gap(11, 'Rasm yoki PDF qilib oling', 'Devorga osasiz yoki urugʻ-aymoqqa yuborasiz'); await s.bos('#ulash2', keyin=700); await s.bos('.fayllar .tugma', 'PNG', keyin=300)
        for _ in range(900):
            if s.fayl: break
            await asyncio.sleep(.05)
        Path(RASM + 'png.png').write_bytes(s.fayl); await g.evaluate("qosh(`<div class=rasmcha id=rs><img src='/__r/png.png'></div>`)"); await kutil_rasm(s); await g.evaluate("anim(500,p=>{const e=document.querySelector('#rs');e.style.opacity=p;e.style.transform=`translateY(${(1-p)*80}px) scale(${.9+.1*p})`})"); await s.kadrlar(3200)
        await g.evaluate("ket('#rs',300)"); await s.f.evaluate("document.querySelector('.o-bosh .yop').click()"); await s.kadrlar(400)
        # alifbo
        await gap(11, 'Lotin va kirill yozuvi' if KRILL else 'Kattalar uchun kirill yozuvi', 'Bir bosishda almashadi, yozganlaringiz ham'); await s.bos('#menyu', keyin=500); await s.bos('.menyu-q[data-asl]', keyin=2300)
        # yakun
        y = [await m(x) for x in ['Bot yoki ilova?', 'Bot: iPhone va Android', 'Oʻrnatish shart emas. Shajara oʻz Telegram bulutingizda ham turadi', 'Ilova: Android', 'Internetsiz ham ishlaydi. talaba.me/shajara dan yuklab olasiz']]
        await g.evaluate("(y)=>qosh(`<div class=varaq id=y1><span class=koshin style='top:0'></span><div class=ich style='bottom:auto;top:430px'><h1 style='font-size:96px'>${y[0]}</h1><h2 style='margin-top:110px;color:#cfa655;font-weight:700'>${y[1]}</h2><p>${y[2]}</p><h2 style='margin-top:90px;color:#cfa655;font-weight:700'>${y[3]}</h2><p>${y[4]}</p></div><span class=koshin style='bottom:0'></span></div>`,'body')", y); await g.evaluate("kel('#y1',450)"); await s.kadrlar(5200)
        z = [await m(x) for x in ['Bugun kattalarga qoʻngʻiroq qiling', 'Otangizning otasi kim edi?']]
        await g.evaluate("(z)=>qosh(`<div class=varaq id=y2 style='background:#14646f'><div class=ich style='bottom:auto;top:330px'><img src='/shajara/bot/avatar.jpg' style='width:620px;border-radius:50%'><h1 style='font-size:84px;margin-top:70px;text-wrap:balance'>${z[0]}</h1><h2>${z[1]}</h2><p style='margin-top:80px;font-size:56px;font-weight:700;color:#f6e9c8'>@yettiota_bot</p><p style='margin-top:10px'>talaba.me/shajara</p></div></div>`,'body')", z); await kutil_rasm(s); await g.evaluate("kel('#y2',450)"); await s.kadrlar(4200)
        await s.tugat(); Path(CHIQ + '.belgi.json').write_text(json.dumps(belgilar, ensure_ascii=False))

async def kutil_rasm(s):
    await s.g.evaluate("Promise.all([...document.images].map(x=>x.decode().catch(()=>{})))")
if __name__ == '__main__': asyncio.run(main())
if __name__ == '__main__' and not SINOV:
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', CHIQ + '.xom.mp4']))
    buyruq = ['ffmpeg', '-y', '-loglevel', 'error', '-i', CHIQ + '.xom.mp4'] + (['-i', MUSIQA] if MUSIQA else []) + ['-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'] + (['-af', f'afade=t=in:d=1.2,afade=t=out:st={d - 2.5}:d=2.5', '-c:a', 'aac', '-b:a', '112k', '-shortest'] if MUSIQA else []) + [CHIQ]
    subprocess.check_call(buyruq); print('tayyor', CHIQ, d)
