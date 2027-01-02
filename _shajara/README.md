# Shajara: ish joyi

**Maqsad:** har kim yetti otasini va urugʻini bilsin. Maʼlumot yigʻish maqsad emas: hisob yoʻq, roʻyxat yoʻq, qidiruv yoʻq.

- **Bosh sahifa:** https://talaba.me/shajara/
- **Android ilovasi:** `talaba.me` (yopiq) omboridagi `shajara-apk/` da yigʻiladi
- **Telegram bot:** https://t.me/yettiota_bot
- **Quruvchi:** https://talaba.me/shajara/daraxt/ (`noindex`, statistika ham yoʻq)
- **Paygʻambarimiz ﷺ nasablari:** https://talaba.me/shajara/nasab/

## Papkalar

| Joy | Nima |
|---|---|
| `shajara/` | Saytga chiqadigan hamma narsa. Yigʻish (build) kerak emas: toza HTML, CSS, JS |
| `shajara/kod/model.js` | Odamlar va bogʻlanishlar, havola kodi, tiriklarni yashirish |
| `shajara/kod/naqsh.js` | Koshin, islimiy, peshtoq, shamsa: hammasi kod bilan chiziladi |
| `shajara/kod/chizma.js` | Daraxtni joylash va chizish (ekran va eksport uchun bitta manba), kunduzgi va tungi ranglar |
| `shajara/kod/daraxt.js` | Ilova: tahrirlash, yetti ota, ulashish |
| `shajara/kod/eksport.js` | PNG va PDF varaq, QR kod |
| `shajara/kod/server.js` | Qisqa havola, brauzerda shifrlash |
| `shajara/kod/alifbo.js` | Lotin va kirill yozuvi: butun sahifa, ismlar, PNG va PDF |
| `shajara/kod/qarindosh.js` | «Kim kimga kim?»: amaki, togʻa, jiyan, kelin, quda… |
| `shajara/kod/jins.js` | Ismdan jinsni aniqlash. Ishonchi past boʻlsa taxmin qilmaydi, odamdan soʻraydi |
| `shajara/kod/yozish.js` | Birdan yozish, keyingi savol, qidiruv |
| `shajara/kod/hisob.js` | Sulola hisobi (aʼzolar, avlodlar, nasl) va ziddiyat tekshiruvi |
| `shajara/kod/taklif.js` | Kichik admin oʻzgarishlari: farqni topish, qoʻllash, toʻqnashuvni aniqlash |
| `shajara/kod/ilova.js` | Brauzer, Android ilovasi va Telegram boti farqlari |
| `shajara/kod/bot.js` | Telegram bilan aloqa: orqaga tugmasi, ulashish, havolani botda ochish, faylni yozishmaga yuborish |
| `shajara/kod/bulut.js` | Telegram bulutidagi nusxa: boshqa telefonda ham ochiladi |
| `shajara/kod/klaviatura.js` | Klaviatura chiqqanda yozuv joyi koʻrinib turadi (iPhone va Android) |
| `shajara/bot/` | Botning kirish sahifasi, rasmlari, videolari va `bot.json` |
| `shajara/sw.js` | Oflayn ishlash. Yangi fayl qoʻshilsa, roʻyxatiga ham yoziladi |
| `shajara/kod/namunalar.js` | Temuriylar, Boburiylar, Somoniylar |
| `_shajara/server/` | Cloudflare Worker + D1 (qisqa havola serveri) |
| `_shajara/bot/` | Bot serveri (`shajara-bot` Worker) va matnlari |
| `_shajara/video/` | Video qoʻllanmani ilovaning haqiqiy ekranlaridan yasaydi |
| `_shajara/test/` | `node --test _shajara/test/*.mjs` |
| `_shajara/MANBALAR.md` | Hadis va sulolalar manbalari |
| `_shajara/FLOW-SHAJARA.md` | Namuna portretlari uchun Google Flow promptlari |

`_` bilan boshlangan papkalar saytda koʻrinmaydi.

## Ulashish qanday ishlaydi

1. **Serversiz:** shajara siqilib, havolaning oʻziga joylanadi (`#d=…`). Rasmlar kirmaydi, katta shajarada havola uzun boʻladi.
2. **Qisqa havola:** shajara telefonda shifrlanadi, serverga faqat shifr yoziladi. Kalit havolaning `#` dan keyingi qismida, u serverga yuborilmaydi.
   - Koʻrish havolasi `#k=`: faqat oʻqiydi, tiriklarning yili, joyi, izohi va rasmi unda umuman yoʻq.
   - Bosh admin havolasi `#t=`: tasdiqsiz tahrirlaydi. Yoʻqolsa tiklab boʻlmaydi.
   - Topshirish havolasi `#b=`: bosh adminlikni boshqa odamga oʻtkazadi, bir marta qabul qilinadi.
   - Kichik admin havolasi `#y=`: har qarindoshga alohida, butun shajaraga yoki bitta odamning avlodiga. Oʻzgarishi taklif boʻlib boradi.

### Kichik adminlar

- Har birining kaliti bosh kalitdan bir tomonlama olinadi: kichik admin havolasidan bosh admin kalitini chiqarib boʻlmaydi.
- Taklif kichik adminning telefonida shifrlanadi, uni faqat oʻzi va bosh admin ocha oladi. Javob ham shunday qaytadi.
- Server shajarani kichik admin kaliti bilan yangilashga yoʻl qoʻymaydi. Shox chegarasini (kimning avlodi) ikkala telefon tekshiradi: server shifr ichini koʻrmaydi, oxirgi soʻz bosh adminda.
- Bekor qilinsa, havolasi va kutayotgan takliflari oʻsha zahoti oʻchadi.

### Bosh adminlikni topshirish

- Menyu → «Bosh adminlikni topshirish»: shajaraga `topshir` belgisi tushadi. Qabul qilinguncha hammasi eski egasida, istasa bekor qiladi.
- Qabul qilgan telefon `bosh: { kod, ism, n }` yozadi. Kalit (`A`) oʻzgarmaydi, shuning uchun eski koʻrish va kichik admin havolalari ishlayveradi.
- Kod mos kelmagan telefon oʻzini kichik admin (`n`) deb biladi va tasdiqsiz yozmaydi. Kalit unda zaxira boʻlib qoladi: menyuda «Bosh adminlikni qaytarish».
- Bu kelishuvga asoslangan: kaliti bor odam texnik jihatdan shajarani yozishi mumkin. Shuning uchun faqat ishongan odamga topshiriladi.

### Botdagi boʻlimlar

Odamlar asosan botdan kiradi, saytga emas: muhim narsa botning oʻzida turishi kerak.

- `/start`: salom va hadis, **ekran pastida doim turadigan tugmalar** (nasab, hadis, savol-javob, ilova, video, yozuv), keyin «Shajaramni ochish».
- Pastki tugma bosilganda uning matni keladi, bot birinchi soʻzini buyruq deb oladi (`yasa.mjs` dagi `TUGMALAR` va `KLAV`). Qoʻlda yozilgan «nasab», «илова» ham ishlaydi.
- Ilova `Shajara.apk` fayli boʻlib keladi: bot uni saytdan olib yuboradi, chiqmasa `zaxira` xabari (havola) ketadi.
- Boʻlim havolasi: `t.me/yettiota_bot?start=nasab`, `?start=hadis`, `?start=ilova`.
- Hadis va nasab matni saytdan olinadi (`shajara/index.html`, `shajara/nasab/`), rasmlari `bot/rasm.py` bilan yasaladi: saytda oʻzgarsa, `rasm.py` va `yasa.mjs` ni qayta yuriting.
- Mini App'da ham bosh sahifa va «Mening shajaralarim» tepasida Nasab, Hadis, Ilova tugmalari bor (iPhone'da Ilova koʻrinmaydi).

### Telegram xabarnomasi

- Faqat bosh admin oʻzi yoqsa ishlaydi: qoʻngʻiroqcha yoki «Kichik adminlar» oynasi → «Telegramda xabar olish».
- **Nima saqlanadi:** D1 `xabar` jadvalida shajara raqami va bot kaliti bilan shifrlangan chat raqami (`belgi`). Ism, shajara, kim nimani oʻzgartirgani saqlanmaydi va xabarda yozilmaydi.
- **Qachon oʻchadi:** ilovada yoki botda «Oʻchirish» bosilsa, bosh admin almashsa, shajara havolasi oʻchirilsa, odam botni toʻxtatsa.
- **Yoqish:** ilova bir martalik kod ochadi (serverda faqat izi, 30 daqiqa). Telegram ichida kod imzolangan kirish maʼlumoti bilan botga boradi (`/ula`), sayt va APK'da `t.me/yettiota_bot?start=z…` orqali. Kalitli havola bilan kirilgan boʻlsa (`#b=`, `#k=`, `#y=`), imzo yuborilmaydi: unda shajara kaliti bor.
- **Takror yozmaydi:** bosh admin takliflarni koʻrmaguncha 6 soat ichida bitta xabar.
- `shajara-server` ↔ `shajara-bot` ichki yoʻl bilan gaplashadi: Settings → Bindings → Service binding (`BOT` va `SERVER`). `TOKEN` almashsa, yoqqanlar qaytadan yoqishi kerak.
- Texnik haqiqat: `TOKEN` va D1 ikkalasiga kira oladigan odam (loyiha egasi) raqamni ocha oladi. Begona odam bazani olsa ham ocholmaydi.

| Manzil | Kim | Nima |
|---|---|---|
| `POST /v1/s` · `GET, PUT, DELETE /v1/s/:id` | bosh admin (GET: havolasi bor odam) | shajara |
| `PUT, DELETE /v1/s/:id/y/:n` | bosh admin | kichik adminni qoʻshish, bekor qilish |
| `POST /v1/s/:id/t` · `GET …/t/meniki` · `DELETE …/t/:tid` | kichik admin | taklif, holati, qaytarib olish |
| `GET /v1/s/:id/t` · `PUT …/t/:tid` | bosh admin | kutayotganlar, javob |
| `PUT, GET, DELETE /v1/s/:id/x` · `POST, DELETE` (X-Kod) | bosh admin · bot | xabarnoma |

Server manzili: `shajara/kod/sozlama.js`. Worker `shajara-server`, baza D1 `shajara`. Soʻrovlar jurnali ataylab oʻchirilgan: IP yozilmaydi.
**Server kodi oʻzgarsa:** noutbukda `_shajara/server/SOZLASH.cmd` ni ikki marta bosing (yoki Cloudflare panelida Edit code).

## Telegram bot

- **Matn va tugmalar:** `_shajara/bot/yasa.mjs` da lotinda yoziladi, kirillchasi oʻzi chiqadi. `node _shajara/bot/yasa.mjs` → `shajara/bot/bot.json` → saytga push. Bot 1 daqiqada yangi matnni oladi, serverga tegilmaydi.
- **Buyruqlar, tavsif yoki menyu tugmasi oʻzgarsa:** https://shajara-bot.doniyorbekturobov680.workers.dev/sozla ni bir marta oching. Hamma satrda `true` boʻlishi kerak.
- **Token** faqat Cloudflare'da: `shajara-bot` → Settings → Variables and secrets → `TOKEN`. Oshkor boʻlib qolsa, BotFather → API Token → Revoke, yangisini oʻsha joyga qoʻying va `/sozla` ni oching.
- **Saqlash:** shajara foydalanuvchining telefonida va oʻz Telegram bulutida (CloudStorage). Bot serveri hech narsa yozmaydi, jurnali oʻchiq (xabarnoma yoqilsa, raqam shifrlangan holda `shajara-server` da turadi). Rasm va PDF serverdan saqlanmay oʻtib, egasining yozishmasiga boradi.
- **telegram.org skripti ulanmagan:** kalitlar turgan sahifaga begona kod kirmaydi, kerakli xabarlar `bot.js` da.
- **Havolalar:** `talaba.me/…#k=` bot ichida `t.me/yettiota_bot?startapp=k…` ga aylanadi. Bosh admin havolasi (`#t=`) hech qachon aylantirilmaydi.
- **Video:** `python3 _shajara/video/yasa.py lotin qollanma.mp4 kuy.wav` (kirillchasi `krill`). Ilova koʻrinishi oʻzgarsa, qayta yasab `shajara/bot/` ga qoʻyiladi va `yasa.mjs` dagi `V` oshiriladi.
- **Ovozli batafsil video** (`batafsil.mp4`): matni `_shajara/video/ovoz/matn.py`, ovozi Google AI Studio «Mako» (OPUS dagi Proksima, tembri `tools/robot/VOICE.md` da). Tartibi: `ovoz/bol.py` yozuvni gaplarga boʻladi → `yasa-ovozli.py` ekranni gapga moslab oladi → `robot.py` robotni chizadi → `yigish.py` birlashtiradi. Oʻzgarmagan gaplar `ovoz/*.opus` da turadi (ishlatishdan oldin wav 48 kHz ga oʻgiring). Bot URL orqali 20 MB gacha video yuboradi, `yigish.py` shunga sigʻdiradi.

## Reja

- [x] 1-bosqich: quruvchi, yetti ota, namunalar, PNG/PDF, havola, tungi rang
- [x] 2-bosqich: qisqa havola serveri, Flow portretlari (18 ta, `img/shajara/`)
- [x] 3-bosqich: «Kim kimga kim?», kirill yozuvi, oflayn ishlash, birdan yozish, keyingi savol
- [x] 4-bosqich: Android APK
- [x] 5-bosqich: bosh va kichik adminlar, sulola hisobi, jinsni aniqroq topish
- [x] 6-bosqich: Telegram bot, video qoʻllanma, klaviatura moslashuvi
- [x] 7-bosqich: bosh adminlikni topshirish, takliflar qoʻngʻiroqchasi va tarixi, Proksima ovozida batafsil video
- [x] 8-bosqich: bosh adminga Telegram xabarnomasi (ixtiyoriy)
- [ ] 9-bosqich: diniy matnni olim koʻrigidan oʻtkazish, iPhone'da sinash, Play Market

## Oʻzgartirmaslik kerak boʻlgan qoidalar

- Paygʻambarimiz ﷺ sahifasida surat va tahrirlash boʻlmaydi, nasab Adnonda toʻxtaydi.
- «Yetti ota» hadis deb yozilmaydi (sababi `MANBALAR.md` da).
- Havola yoki fayldan kelgan maʼlumot faqat `tozala()` orqali kiradi.
