# Saaiid: AI logotip generator

Biznes nomini yozasiz, soha va uslubni tanlaysiz, sayt 6 ta logotip chizadi. Yoqqanini PNG yoki SVG qilib yuklab olasiz.

- 3 ta til: o'zbek, rus, ingliz
- 4 ta uslub: Streetwear, Minimal, Modern, Luxury
- Loyihalar brauzer xotirasida saqlanadi
- AI kaliti bo'lmasa, logolarni saytning o'z dasturi chizadi

## Vercel'ga joylash

1. vercel.com saytida Add New > Project bosing va shu repozitoriyni tanlang.
2. Framework Preset: **Other**. Boshqa hech narsani o'zgartirmang, Deploy bosing.

## AI'ni ulash (ixtiyoriy)

Vercel'da Settings > Environment Variables bo'limiga `GEMINI_API_KEY` qo'shing va Redeploy qiling. Gemini API shartlariga ko'ra foydalanuvchi 18 yoshdan katta bo'lishi kerak, xizmatni 18 yoshgacha bo'lganlar kiradigan saytda ham ishlatib bo'lmaydi.

Kalitni hech qachon kod ichiga yozmang.

## Fayllar

- `index.html`: tayyor sayt (qo'lda o'zgartirilmaydi, `src` dan yig'iladi)
- `api/generate.js`: AI bilan bog'lanadigan server funksiyasi
- `src/`: manba kodi. Yig'ish: `python3 src/build.py`

Litsenziyalar: `LITSENZIYALAR.txt`
