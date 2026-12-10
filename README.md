# talaba.me

Doniyorbek Turobovning shaxsiy sayti. GitHub Pages, statik HTML, build'siz ochiladi.

- **Tahrirlash:** https://talaba.me/admin/ (Sveltia CMS, GitHub token bilan kiriladi)
- **Avtomatika:** `.github/workflows/sayt.yml` har o'zgarishda `_tools/build.py` ni ishga tushirib, HTML'ni qayta yasaydi
- **Kontent manbasi:** `_data/*.json`, `_loyihalar/*.json`, `_maqolalar/*.md`, `_sahifalar/*.md`
- **Yangi Flow videolari:** `_yuklash/tarix/` (Action siqib `img/tarix/` ga qo'yadi)
- **Qo'llanma:** `_docs/ADMIN-QOLLANMA.md`

`index.html`, `loyihalar/`, `maqolalar/`, `darslar/`, `tarix.html` avtomatik yasaladi: ularni qo'lda tahrirlamang, keyingi yangilanishda o'chib ketadi.
Dizayn (`assets/style.css`, `assets/*.js`) va generatorlar (`_tools/`) qo'lda o'zgartiriladi.
