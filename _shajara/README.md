# Shajara: ish joyi

**Maqsad:** har kim yetti otasini va urugʻini bilsin. Maʼlumot yigʻish maqsad emas: hisob yoʻq, roʻyxat yoʻq, qidiruv yoʻq.

- **Bosh sahifa:** https://talaba.me/shajara/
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
| `shajara/kod/namunalar.js` | Temuriylar, Boburiylar, Somoniylar |
| `_shajara/server/` | Cloudflare Worker + D1 (qisqa havola serveri) |
| `_shajara/test/` | `node --test _shajara/test/*.mjs` |
| `_shajara/MANBALAR.md` | Hadis va sulolalar manbalari |
| `_shajara/FLOW-SHAJARA.md` | Namuna portretlari uchun Google Flow promptlari |

`_` bilan boshlangan papkalar saytda koʻrinmaydi.

## Ulashish qanday ishlaydi

1. **Serversiz (hozir):** shajara siqilib, havolaning oʻziga joylanadi (`#d=…`). Rasmlar kirmaydi, katta shajarada havola uzun boʻladi.
2. **Qisqa havola (server ulangach):** shajara telefonda shifrlanadi, serverga faqat shifr yoziladi. Kalit havolaning `#` dan keyingi qismida, u serverga yuborilmaydi.
   - Koʻrish havolasi `#k=`: faqat oʻqiydi, tiriklarning yili, joyi, izohi va rasmi unda umuman yoʻq.
   - Admin havolasi `#t=`: tahrirlaydi. Yoʻqolsa tiklab boʻlmaydi.

**Serverni ulash:** noutbukda `_shajara/server/SOZLASH.cmd` ni ikki marta bosing.

## Reja

- [x] 1-bosqich: quruvchi, yetti ota, namunalar, PNG/PDF, havola, tungi rang
- [ ] 2-bosqich: qisqa havola serveri, diniy matnni olim koʻrigidan oʻtkazish, Flow portretlari
- [ ] 3-bosqich: «Kim kimga kim boʻladi?» (amaki, jiyan, bola…), krill yozuvi, oflayn ishlash (PWA)
- [ ] 4-bosqich: Android APK (Capacitor, `shajara/` papkasini oʻraydi), keyin Play Market

## Oʻzgartirmaslik kerak boʻlgan qoidalar

- Paygʻambarimiz ﷺ sahifasida surat va tahrirlash boʻlmaydi, nasab Adnonda toʻxtaydi.
- «Yetti ota» hadis deb yozilmaydi (sababi `MANBALAR.md` da).
- Havola yoki fayldan kelgan maʼlumot faqat `tozala()` orqali kiradi.
