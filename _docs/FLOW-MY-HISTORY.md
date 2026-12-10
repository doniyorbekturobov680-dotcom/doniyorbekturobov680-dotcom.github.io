# MY HISTORY: Google Flow promptlari (2-versiya)

**Maqsad:** saytga kirgan odamga uch Renessansni ko'rsatish. Birinchi Renessans (IX–XII asrlar) va Ikkinchi Renessans (XIV–XV asrlar) allomalaridan keyin oxirgi bob Uchinchi Renessans bo'ladi, ya'ni bugungi yoshlar, biz. Asosiy vazifa talabalarni ruhlantirish.

**Saytda qanday ishlaydi:** hero eshigidan kirgach har bir alloma bitta to'liq ekranni egallaydi. Pastga aylantirganda kamera uzoqdan boshlab allomaga sekin yaqinlashadi. Kamera yaqinlashgan sari ekranning bo'sh tomonida yozuvlar ketma-ket paydo bo'ladi: ism va yillar, fakt, keyin murojaat. Yozuvlar videoning o'ziga chizilmaydi, saytning HTML matni bo'ladi. Shuning uchun ularni keyin bemalol o'zgartirish mumkin, Google ham ularni o'qiy oladi.

---

## Ish tartibi: har bir alloma uchun 3 qadam

Yuz bir videoning boshidan oxirigacha bir xil qolishi uchun video ikki kadr orasida yasaladi:

1. **B rasm, yaqin portret (oxirgi kadr).** Avval shuni yarating va eng yaxshi yuzni tanlang. Bu eng muhim rasm.
2. **A rasm, uzoq umumiy kadr (birinchi kadr).** B rasmni **Ingredients**ga qo'shib, quyidagi "A rasm" promptini yozing. Shunda kiyim va yuz bir xil chiqadi.
3. **Video.** Flow → **Frames to video**. First frame = A, Last frame = B, model Veo 3.1, 8 soniya. Promptga "Video" matnini yozing.

**Kompozitsiya qoidasi:** B rasmda alloma kadrning **o'ng uchdan birida** turadi, chap tomonda tinch fon qoladi. Kompyuterda yozuvlar shu chap tomonga chiqadi. Telefonda yozuvlar pastki qismga, qoraytirilgan fon ustiga chiqadi.

### USLUB: har bir rasm promptining oxiriga qo'shing
```
Painterly gouache and oil illustration with visible brush texture and warm natural pigments, like a museum-quality historical painting, cinematic soft light, rich detail, 16:9. The face is clearly visible, detailed, dignified and expressive, faithful to the traditional portraits of this historical figure. Historically accurate clothing, architecture and instruments of the period. No text, no letters, no watermark, no modern objects.
```

### VIDEO: har bir video promptining oxiriga qo'shing
```
The camera starts far away and makes one slow, smooth, continuous push-in at constant speed toward the figure, ending exactly on the close portrait of the last frame. No cuts, no camera shake. Subtle life only: cloth and air move gently, light flickers softly, the figure breathes and blinks slowly, does not speak and stays in place. The painterly gouache style is kept in every frame. No text.
```

**Fayl nomlari:** `01-xorazmiy-a.jpg`, `01-xorazmiy-b.jpg`, `01-xorazmiy.mp4` va hokazo. Hamma fayllarni avvalgidek kompyuteringizdagi "talaba.me" papkasiga tashlang.

---

## 00 · Kirish: kutubxona eshigi · `00-eshik`

Bu yerda bitta rasm yetadi, oxirgi kadr shart emas: Frames to video, First frame = rasm.

**Rasm:**
```
Inside a 15th-century Timurid madrasa courtyard in Samarkand at late afternoon, a tall carved wooden double door with geometric girih patterns and bronze rings, set in a tiled portal of turquoise and lapis mosaic. Warm light falls across the door, a thin line of golden lamplight glows between the two door leaves.
```
**Video:**
```
The two carved wooden doors slowly swing open inward. The camera moves forward through the doorway into a long vaulted hall with eleven tall arched niches, ten lit by oil lamps with manuscripts and astrolabes, the last niche at the far end glowing with bright morning daylight. Dust glitters in shafts of light. One slow continuous move, no cuts, painterly gouache style, no text.
```

---

# Birinchi Renessans (IX–XII asrlar)

## 01 · Muhammad al-Xorazmiy (taxm. 783–850) · `01-xorazmiy`
Fon: Bag'doddagi "Bayt ul-hikma", algebra kvadratlari, raqamlar.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Muhammad al-Khwarizmi, a 9th-century mathematician of about forty-five with a neatly trimmed dark beard, white turban and simple dark robe, calm focused eyes, holding a reed pen. He stands on the right third of the frame. Behind him, softly lit shelves of the House of Wisdom in Baghdad, a parchment with geometric squares used to solve equations and columns of numerals, an oil lamp, warm night light.
```
**A rasm (uzoq):**
```
Wide establishing shot of the House of Wisdom in Baghdad at night: a vast hall of carved wooden bookshelves, hanging lamps and scholars at desks. Far away, small in the frame, the same mathematician from the reference image writes at a low desk on the right side.
```
**Video:** `Night in the House of Wisdom, lamps glowing, ink diagrams catching the light.` + VIDEO

## 02 · Ahmad al-Farg'oniy (taxm. 797–861 yildan keyin) · `02-farg'oniy`
Fon: Qohiradagi Nil o'lchagichi (Miqyos), astrolabiya, oqshom yulduzlari.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Ahmad al-Farghani, a 9th-century astronomer of about sixty with a short grey-streaked beard, dark turban and travelling robe, wise attentive eyes, holding a brass astrolabe. He stands on the right third of the frame on the stone steps of the Cairo Nilometer, the marble measuring column behind him and a square opening above showing the evening sky with the first stars.
```
**A rasm (uzoq):**
```
Wide shot looking down into the Nilometer on Roda island in Cairo at dusk: a deep square stone well with a spiral staircase, the marble measuring column and Nile water at the bottom. Far down on the steps, small on the right side, the same astronomer from the reference image holds his astrolabe.
```
**Video:** `Water slowly rises at the base of the column, the evening sky deepens and stars appear.` + VIDEO

## 03 · Imom al-Buxoriy (810–870) · `03-buxoriy`
Siz aytgandek, **orqadan** ko'rsatiladi, yuz ko'rinmaydi. Fon: Buxoro hovlisi, qo'lyozmalar, chiroq. Bu bobda USLUB matnidagi "The face is clearly visible…" jumlasini **olib tashlang**.

**B rasm (yaqin):**
```
Medium shot from behind of a 9th-century scholar in a white robe and white turban, face not visible, standing on the right third of the frame in a quiet Bukhara courtyard at dawn. He holds an open manuscript; beside him a clay oil lamp burns on a wooden stand next to an inkwell and a reed pen. Soft rose and gold light on the brick arches, a feeling of devotion and patience.
```
**A rasm (uzoq):**
```
Wide shot at dawn of a long camel caravan crossing golden dunes toward the domes of Bukhara on the horizon. In the foreground on the right, small and seen from behind, the same white-robed scholar from the reference image walks beside a camel loaded with bundles of manuscripts. Face never visible.
```
**Video:** `The scholar walks on toward the city and the scene flows into the quiet courtyard; he is always seen from behind and his face is never shown.` + VIDEO

## 04 · Abu Nasr al-Forobiy (taxm. 870–950) · `04-forobiy`
Fon: Damashq bog'i, ud, "Fozil odamlar shahri"ning doiralari.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Abu Nasr al-Farabi, an elderly philosopher with a long grey beard and a tall pointed felt hat, deep thoughtful eyes, holding an oud. He sits on the right third of the frame in a shaded Damascus garden with a fountain and cypress trees; on a parchment beside him, a drawing of an ideal city made of concentric circles. Late golden light through leaves.
```
**A rasm (uzoq):**
```
Wide shot of a shaded garden courtyard in Damascus in the 10th century, a fountain, cypresses and students sitting on carpets. Far away on the right, the same philosopher from the reference image plays the oud.
```
**Video:** `Soft ripples of golden light spread from the oud strings across the garden like sound.` + VIDEO

## 05 · Abu Rayhon Beruniy (973–1048) · `05-beruniy`
Fon: tog' cho'qqisi, astrolabiya, ufq egriligi.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Abu Rayhan al-Biruni, an elderly scholar with a white beard, white turban and travelling robe, sharp curious eyes, his hand on a large brass astrolabe. He stands on the right third of the frame on a mountain top at sunrise; behind him a vast plain with rivers in morning mist and the gently curved horizon.
```
**A rasm (uzoq):**
```
Very wide shot of a mountain peak at sunrise above an endless plain, rivers shining in the mist, the horizon slightly curved. Far away on the summit, on the right side, the same scholar from the reference image kneels beside his astrolabe and quadrant.
```
**Video:** `The sun rises, mist drifts over the plain, the pointer of the astrolabe catches the light.` + VIDEO

## 06 · Abu Ali ibn Sino (980–1037) · `06-ibn-sino`
Fon: Buxorodagi Somoniylar kutubxonasi, dorivor o'tlar, tong.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Ibn Sina (Avicenna), a physician of about forty with a dark beard, white turban and rich robe, intelligent warm eyes, holding an open book. He sits on the right third of the frame in the great Samanid library of Bukhara; behind him tall shelves of manuscripts, bundles of medicinal herbs and glass vessels, an oil lamp, the first blue light of dawn through a high window.
```
**A rasm (uzoq):**
```
Wide shot down a long aisle of the Samanid library in Bukhara at night, endless wooden shelves of manuscripts fading into warm darkness. Far away at the end on the right, the same physician from the reference image reads by a single lamp.
```
**Video:** `Pages turn, the lamp flickers, and the high window slowly turns from night to dawn.` + VIDEO

---

# Ikkinchi Renessans (XIV–XV asrlar)

## 07 · Amir Temur (1336–1405) · `07-temur`
Fon: qurilayotgan Samarqand, ko'k gumbaz, bayroqlar.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Amir Timur, a strong ruler of about sixty with high cheekbones, a short reddish-grey beard and moustache, a fur-trimmed pointed cap and armour under a rich robe, steady commanding gaze. He stands on the right third of the frame on a hill at golden hour; behind him Samarkand under construction, a rising turquoise dome in wooden scaffolding, banners in the wind.
```
**A rasm (uzoq):**
```
Wide aerial view of Samarkand in the late 14th century at golden hour: builders and tile makers on the scaffolding of a vast mosque, smoking brick kilns, busy streets. Far away on a hill on the right, the same ruler from the reference image sits on his horse.
```
**Video:** `Builders lay glazed tiles, banners and the ruler's robe move in the wind.` + VIDEO

## 08 · Mirzo Ulug'bek (1394–1449) · `08-ulugbek`
Fon: rasadxonaning marmar sekstanti, yulduzli osmon.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Mirzo Ulugh Beg, an astronomer-ruler of about forty with a thin dark beard, an elegant turban and embroidered robe, calm contemplative eyes looking slightly upward. He stands on the right third of the frame on the marble steps of the giant Fakhri sextant of the Samarkand observatory at night; behind him the curved marble arc and a sky full of stars and the Milky Way.
```
**A rasm (uzoq):**
```
Very wide night view of the Samarkand observatory on its hill, the great marble arc of the sextant curving into the ground, the sky full of stars. Far away on the steps of the arc, small on the right, the same astronomer from the reference image.
```
**Video:** `The stars slowly rotate around the pole as the camera approaches.` + VIDEO

## 09 · Alisher Navoiy (1441–1501) · `09-navoiy`
Fon: Hirotdagi bog' ayvoni, xattotlik, atirgullar. Yuz Kamoliddin Behzod chizgan miniatyuraga yaqin bo'ladi (Navoiyning o'z davrida chizilgan portreti).

**B rasm (yaqin):**
```
Close portrait, chest-up, of Alisher Navoi, an elderly poet with a thin white beard, a modest light turban and simple robe, gentle wise eyes, as in Kamoliddin Behzod's miniature portrait of him. He sits on the right third of the frame in a Herat garden pavilion at sunset, carved wooden columns, rose bushes, a long paper with calligraphy and a reed pen on the desk, the minarets of Herat in the distance.
```
**A rasm (uzoq):**
```
Wide shot of a Herat garden at sunset in the late 15th century, a pool, rose bushes and a wooden pavilion, minarets on the horizon. Far away inside the pavilion on the right, the same poet from the reference image writes.
```
**Video:** `A gentle wind carries rose petals across the garden and turns the pages.` + VIDEO

## 10 · Zahiriddin Muhammad Bobur (1483–1530) · `10-bobur`
Fon: Hindikush dovoni, yangi vodiy. Yuz Boburiylar davri miniatyuralariga yaqin.

**B rasm (yaqin):**
```
Close portrait, chest-up, of Zahiriddin Muhammad Babur, a ruler-poet of about thirty-five with a dark beard and moustache, a white turban and fur-lined robe, determined hopeful eyes, as in Mughal miniature portraits. He sits on his horse on the right third of the frame at the edge of a high Hindu Kush pass at dawn; behind him a vast green valley full of morning mist and rivers.
```
**A rasm (uzoq):**
```
Very wide shot of a snowy Hindu Kush mountain pass at dawn, a small line of riders on the path. Far away at the edge of the pass on the right, the same horseman from the reference image looks down into the misty valley.
```
**Video:** `The sun rises and the mist slowly lifts from the valley.` + VIDEO

---

# Uchinchi Renessans (bugun)

## 11 · Siz · `11-siz`
Bu bob o'tmish allomalarining davomi: bugungi o'zbek yoshlari. Eshik videosidagi oxirgi, kunduzgi yorug' tokcha shu bob bo'ladi. Ekrandagi matn: "Uchinchi Renessans. Navbat sizda."

**B rasm (yaqin):**
```
Close shot of a group of four young Uzbek students, two women and two men around twenty, in modern clothes, faces clearly visible, hopeful and determined, standing on the right third of the frame on a terrace at sunrise with a laptop, notebooks and a small robot kit. Behind them modern Tashkent: the large turquoise-domed Center of Islamic Civilization and new towers, warm morning light. Same painterly gouache style as historical paintings, connecting past and future.
```
**A rasm (uzoq):**
```
Very wide view of Tashkent at sunrise from above, the turquoise dome of the Center of Islamic Civilization, new towers, parks and roads waking up. Far away on a rooftop terrace on the right, the same group of students from the reference image.
```
**Video:** `The city wakes up in the morning light, the students' hair and clothes move in the breeze.` + VIDEO

---

## Navoiyning 3 ta mashhur bayti (tanlandi: 1)

1. **"Hayrat ul-abror"dan:**
   > Odamiy ersang, demagil odamiy,
   > Onikim yo'q xalq g'amidin g'ami.

   Mazmuni: o'zgalarning g'amini yemaydigan odamni odam dema.

2. **"Farhod va Shirin"dan:**
   > Hunarni asrabon netgumdir oxir,
   > Olib tufroqqamu ketgumdir oxir?

   Mazmuni: hunarimni yashirib nima qilaman, uni o'zim bilan tuproqqa olib ketamanmi? Bilganingni odamlarga o'rgat. Talabalarga eng mos keladigani shu deb o'ylayman.

3. **Ruboiydan:**
   > Har kimki vafo qilsa, vafo topqusidur,
   > Har kimki jafo qilsa, jafo topqusidur.

   Mazmuni: yaxshilik qilgan yaxshilik, yomonlik qilgan yomonlik topadi.

---

## Har bir alloma sahifasidagi matn (qoralama)

Har bir sahifada uch qism bo'ladi:

1. **Fakt.** Haqiqiy, tekshirilgan ma'lumot.
2. **Iqtibos yoki rivoyat.** Manbasi va ishonchliligi belgilab qo'yiladi.
3. **Yoshlarga murojaat.** Allomaning ruhida yozilgan matn, uning o'z so'zi emas. Saytda kichik harf bilan shunday deb belgilanadi.

Belgilar: **[manba]** birlamchi manbada bor · **[rivoyat]** an'anada yuradi, birlamchi manbasi aniq emas · **[mazmunan]** asl matn emas, mazmuni berilgan.

| # | Alloma | Fakt yoki iqtibos | Yoshlarga murojaat (ruhida yozilgan) |
|---|---|---|---|
| 01 | Xorazmiy | "Algoritm" so'zi uning ismidan, "algebra" esa kitobining nomidan olingan **[manba]**. Kitobni odamlarga meros, savdo va yer o'lchashdagi hisob-kitobni osonlashtirish uchun yozganini aytadi **[mazmunan, al-Jabr muqaddimasi]**. | "Har kuni ishlatayotgan telefoningizning ichida mening ismim bor. Men faqat murakkab narsani oddiy qadamlarga bo'ldim. Siz ham qo'rqitayotgan ishingizni bugun birinchi qadamga bo'ling." |
| 02 | Farg'oniy | Kitobi lotinchaga tarjima qilingan va Kolumb ham undagi o'lchovlardan foydalangan **[manba]**. | "Men Nil suvini o'lchadim, osmonni hisobladim. Oradan olti yuz yil o'tib, kimdir mening sahifamni o'qib okeanga suzdi. Bugun yozganingiz qayerga borib yetishini bilmaysiz. Shuning uchun yaxshi yozing." |
| 03 | Buxoriy | Sahihni o'n olti yil yozgan, har bir hadisni yozishdan oldin tahorat olib, ikki rakat namoz o'qigan **[rivoyat]**. | "Bitta kitobga o'n olti yil berdim. Tez emas, to'g'ri bo'lsin dedim. Siz ham shoshmang, sifatli bo'lsin." |
| 04 | Forobiy | "Muallimi soniy" ya'ni "Ikkinchi muallim" deb atalgan. "Fozil odamlar shahri"da baxtga ilm va bir-biriga yordam orqali erishiladi degan fikrni ilgari suradi **[mazmunan]**. | "Yolg'iz baxtli bo'lish qiyin. O'rgangan narsangizni boshqaga ham o'rgating, shunda bilimingiz ikki barobar bo'ladi." |
| 05 | Beruniy | O'lim to'shagida ham meros masalasini so'ragan va "bilib ketganim bilmay ketganimdan yaxshiroq emasmi" degan **[mazmunan, Yoqut Hamaviy rivoyati]**. | "Oxirgi nafasimda ham savol berdim. Bilimga kech qolmaysiz. Bugun bitta savolga javob toping." |
| 06 | Ibn Sino | O'z tarjimai holida yozishicha, Aristotelning "Metafizika"sini qirq marta o'qib, yod olib ham tushunmagan. Forobiyning sharhini o'qigandan keyingina tushungan **[manba, tarjimai hol]**. | "Bir kitobni qirq marta o'qidim, baribir tushunmadim. Qirq birinchisida tushundim. Siz qaysi sahifada to'xtab qoldingiz? Yana bir marta o'qing." |
| 07 | Temur | Muhrida "Rosti-rusti" ("Najot rostlikda") shiori bo'lgan deyiladi **[rivoyat]**. | "Men shaharni g'ishtdan emas, ilm ahlidan qurdim. Atrofingizga sizdan aqlliroq odamlarni to'plang." |
| 08 | Ulug'bek | "Ziji Ko'ragoniy"da mingdan ortiq yulduzning katalogi bor **[manba]**. "Dinlar tarqalur, podsholiklar yemirilur, ammo olimlarning asarlari abadiy qolur" degan so'zlar unga nisbat beriladi **[rivoyat]**. | "Taxtim qolmadi, ammo yulduzlarim qoldi. Siz ham ortingizda unvon emas, asar qoldiring." |
| 09 | Navoiy | "Muhokamat ul-lug'atayn"da turkiy tilning boyligini himoya qilgan **[manba]**. Tanlangan bayt: "Odamiy ersang, demagil odamiy, / Onikim yo'q xalq g'amidin g'ami" ("Hayrat ul-abror") **[manba]**. | "O'z tilingizda yozishdan uyalmang. Men o'z tilimda yozdim va besh asrdan beri o'qishadi." |
| 10 | Bobur | Samarqandni bir necha bor qo'ldan bergan, keyin Hindistonda yangi davlat qurgan. "Boburnoma"ni o'zi yozgan **[manba]**. | "Men orzu qilgan shaharni uch marta yo'qotdim. Ammo yo'lni yo'qotmadim. Yiqilsangiz, yo'nalishni emas, faqat yo'lni o'zgartiring." |
| 11 | Siz | Uchinchi Renessans: bugungi o'zbek yoshlari. | "Ular ham bir paytlar sizning yoshingizda edi. Kitob, savol va sabr bilan boshlashgan. Endi navbat sizda. Bismillah, bugun kechagi o'zingdan o'tib ket!" |

**Eslatma:** murojaatlarni birinchi shaxsda yozdim, shunda ta'sirliroq chiqadi. Ammo bu matnlar allomalarning o'z so'zlari emas, shuning uchun har birining ostida kichik qilib "Allomaning ruhida yozilgan murojaat" degan izoh turadi. Fakt va iqtiboslarni joylashdan oldin manbalar bilan yana bir bor tekshiraman.
