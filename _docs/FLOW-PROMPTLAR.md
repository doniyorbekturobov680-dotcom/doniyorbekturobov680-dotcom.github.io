# Google Flow uchun promptlar: Temuriylar davri (ikkinchi Renessans)

G'oya: saytning birinchi ekranida Samarqanddagi Ulug'bek madrasasining peshtoqi (darvozasi) turadi. Ark ortida esa ertalabki Samarqand manzarasi ko'rinadi. Pastga aylantirilganda kamera ark ichidan o'tib, manzaraga kiradi. Footer yana shu manzaraga qaytadi, faqat bu safar kechqurun.

Flow'da 3 ta narsa yaratiladi. Promptlar inglizcha, chunki Flow (Veo / Imagen) inglizcha promptni yaxshiroq tushunadi.

Har bir tayyor faylni shu nom bilan saqlab, menga yuboring (yoki folder'ga tashlang):

| Fayl | Nima | O'lcham |
|---|---|---|
| `hero.jpg` | Birinchi ekran rasmi (16:9) | 2560×1440 yoki eng kattasi |
| `hero-mobile.jpg` | Telefon uchun (9:16) | 1080×1920 |
| `hero.mp4` | Ark ichidan o'tadigan 8 soniyalik video | 1080p, ovozsiz |
| `footer.jpg` | Kechqurungi manzara (16:9) | 2560×1440 |

---

## 1. `hero.jpg`: Ulug'bek madrasasi peshtoqi, ertalab

**Flow → Create image, 16:9**

```
A painterly gouache and oil illustration, view from inside the shaded iwan of a 15th-century Timurid madrasa in Samarkand, looking out through a tall pointed pishtaq arch. The arch frame fills the edges of the picture: glazed tilework in turquoise, lapis blue and white, geometric girih star patterns, a band of Kufic-style ornament, warm sand-coloured brick, soft shadow inside the arch. Through the arch, a sunlit morning landscape of old Samarkand: ribbed turquoise domes, slender minarets, flat-roofed mud-brick houses, rows of tall poplars, apricot trees in blossom, a distant line of blue Zarafshan mountains. A young student with a book and an elderly teacher sit small on the steps under the arch, seen from behind. Large calm sky with soft clouds in the upper third, room for a headline. Warm golden light, gentle atmosphere, hand-painted texture, museum-quality book illustration. No text, no letters, no watermark, no modern objects.
```

**`hero-mobile.jpg`**: shu promptning o'zi, faqat **9:16** tanlanadi va oxiriga qo'shiladi:

```
Vertical composition, the arch is taller and narrower, the student and teacher in the lower third.
```

## 2. `hero.mp4`: ark ichidan manzaraga kirish

**Flow → Frames to video.** Boshlang'ich kadr sifatida `hero.jpg`ni qo'ying, oxirgi kadrni bo'sh qoldiring. Model: Veo (eng yaxshi sifat), 8 soniya.

```
Slow, smooth cinematic dolly forward through the pointed tiled arch of the Timurid madrasa. The camera passes the student and the teacher on the steps, moves out of the shade into bright morning sunlight, and rises gently above the old city of Samarkand with its turquoise domes, minarets and poplars, ending on a wide open sky with soft clouds. Constant speed, no cuts, no camera shake, painterly gouache style preserved in every frame, no people turning to the camera, no text, no sound.
```

Muhim: video bir tekis tezlikda va kesmasiz bo'lsin. Sayt uni scroll'ga bog'lab, kadrma-kadr o'ynaydi.

## 3. `footer.jpg`: Samarqand, kechqurun

**Flow → Create image, 16:9**

```
A painterly gouache and oil illustration of old Samarkand at golden dusk, seen from a low hill far away. Registan square with three madrasas and their turquoise domes is small on the horizon, poplar trees and orchards in the foreground, soft violet and apricot sky with the first stars, warm lamp lights in windows. Very calm, wide composition with a low horizon: the bottom 35 percent is landscape, the top 65 percent is open sky for large text. Same hand-painted texture and palette as a museum-quality book illustration. No text, no letters, no watermark, no modern objects.
```

---

### Agar natija yoqmasa

- Ark noto'g'ri chiqsa (gotik yoki hindcha ko'rinsa), promptga qo'shing: `Central Asian Timurid architecture like the Ulugh Beg Madrasa on Registan, not Gothic, not Indian, not Moroccan.`
- Rang juda yorqin bo'lsa: `muted natural pigments, soft contrast`.
- Odamlar g'alati chiqsa, ularni olib tashlang: `no people`.

Rasmlar tayyor bo'lgunicha saytda shu sahnaning qo'lda chizilgan SVG nusxasi turadi. Fayllar kelgach, men ularni almashtirib qo'yaman.
