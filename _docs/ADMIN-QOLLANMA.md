# talaba.me admin paneli: qisqa qo'llanma

## Kirish (bir martalik sozlash, 3 daqiqa)
1. GitHub'da token oching: https://github.com/settings/personal-access-tokens/new
   - **Token name:** talaba-admin
   - **Expiration:** 1 yil (tugaganda yangisini ochasiz)
   - **Repository access:** Only select repositories → `doniyorbekturobov680-dotcom.github.io`
   - **Permissions → Repository permissions → Contents:** Read and write
   - "Generate token" → chiqqan `github_pat_...` matnni nusxalang (faqat bir marta ko'rinadi)
2. https://talaba.me/admin/ ni oching → "Sign In" yonidagi kichik strelka → **Use Personal Access Token** → tokenni qo'ying.
3. Brauzer eslab qoladi. Tokenni hech kimga bermang, saytga yoki chatga yozmang.

## Nima qayerda
| Admin paneldagi bo'lim | Saytda nima o'zgaradi |
|---|---|
| Maqolalar | talaba.me/maqolalar/ va bosh sahifadagi oxirgi 3 maqola |
| Loyihalar | bosh sahifadagi kartochkalar + har loyihaning o'z sahifasi |
| Video darslar | bosh sahifadagi "Video darslar" + talaba.me/darslar/ |
| MY HISTORY (Tarix) | tarix.html va bosh sahifadagi yuzlar qatori |
| Oddiy sahifalar | talaba.me/<manzil>/ (yangi alohida sahifa) |
| Sayt matnlari va havolalar | hero, raqamlar, kim uchun, kitoblar, xizmatlar, fikrlar, savollar, men haqimda, Telegram/email |

Saqlaganingizdan keyin **1-2 daqiqa** kuting: GitHub'da "Saytni yangilash" ishlaydi, keyin Pages saytni yangilaydi.
Holatini ko'rish: https://github.com/doniyorbekturobov680-dotcom/doniyorbekturobov680-dotcom.github.io/actions
(yashil ✓ = tayyor, qizil ✗ = xato, odatda biror maydon bo'sh qolgan).

## Tez-tez kerak bo'ladiganlar
- **Yangi maqola:** Maqolalar → New → sarlavha, tavsif, muqova, matn → Save. Rasm: matndagi rasm tugmasi. YouTube yoki "Eslatma" bloki: "+" tugmasi.
- **Bo'lim (kategoriya):** maqolada "Bo'lim" ro'yxatidan tanlang (Sun'iy intellekt, Biznes, Jahon bozori, Kreativlik, Shaxsiy rivojlanish, Jahon adabiyoti, Koreya va TOPIK). Har bo'limning o'z sahifasi bor: talaba.me/maqolalar/bolim/<nom>/. Nom va tavsifni "Sayt matnlari → Maqola bo'limlari"da o'zgartirasiz.
- **Maqolani yashirish:** "Qoralama" belgisini yoqing.
- **Yangi loyiha:** Loyihalar → New. Telefon skrinshotlari tik bo'lsa, o'zi telefon ko'rinishida chiqadi.
- **YouTube dars qo'shish:** Video darslar → Darslar → "+" → nom va havola.
- **Yangi tarix bobi (Flow'dan):** MY HISTORY → Boblar → "+" → matnlarni yozing → "Flow videosi" ga mp4, "Yaqin kadr" ga B rasmni yuklang → Save. Sayt videoni siqib qo'yadi, yuklash maydonlari keyin o'zi bo'shaydi.
- **Telegram yoki email almashsa:** Sayt matnlari → Aloqa va havolalar. Hamma sahifada o'zgaradi.
- **O'quvchi fikri:** Sayt matnlari → O'quvchilar fikri. "Ruxsat olingan" belgilanmasa chiqmaydi.

## Nimani qo'lda tahrirlamaslik kerak
`index.html`, `loyihalar/*.html`, `maqolalar/`, `darslar/`, `tarix.html` avtomatik yasaladi. GitHub'da qo'lda o'zgartirsangiz, keyingi saqlashda o'chib ketadi.
Matn o'zgartirish faqat admin panel orqali.

## Xato bo'lsa
- Admin panel ochilmasa: token muddati tugagan bo'lishi mumkin, yangisini oching.
- Actions qizil bo'lsa: oxirgi o'zgarishni admin panelda qaytarib ko'ring yoki dasturchiga Actions havolasini yuboring.
- Har bir o'zgarish GitHub tarixida saqlanadi, istalgan eski holatga qaytsa bo'ladi.
