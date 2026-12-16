# Import resep dari TheMealDB

Menu awal hanya 5 resep buatan tangan. Untuk menambah volume tanpa mengetik
satu per satu, seed mengambil data terstruktur dari TheMealDB (API publik,
tanpa kunci) lalu memakai kurasi Bahasa Indonesia.

## Alur

```
fetch-meals.ts  →  meals.json (staging, di luar repo)
                        │  bahan Inggris → Indonesia + takaran → unit kita
                        ▼
build-recipe-import.cjs  →  seed/recipes-import.json (masuk repo)
                        │  digabung dengan kurasi seed/recipes-id-*.json
                        ▼
seed.ts  →  ingredients_master + recipes + recipe_ingredients
```

## Cara pakai

```bash
# 1. Ambil kandidat dari API dan petakan bahan ke nama Indonesia
bun apps/api/src/db/fetch-meals.ts

# 2. Gabungkan dengan kurasi Bahasa Indonesia (seed/recipes-id-*.json)
node apps/api/src/db/build-recipe-import.cjs

# 3. Isi database (idempoten, aman diulang)
bun run db:seed
```

Kurasi (`recipes-id-1..4.json`) memetakan `mealdbId` → `judul`, `kategori`,
dan `langkah` berbahasa Indonesia. Bahan beserta takaran dan unitnya berasal
dari impor, supaya konsisten dengan `ingredients_master` dan bisa dicocokkan
dengan stok pengguna.

## Kamus bahan

`packages/shared/src/constants/ingredient-map.ts` memetakan nama bahan Inggris
(TheMealDB) → nama, kategori, dan satuan dasar Indonesia (±430 entri, tiga
siklus perluas menutup ±80 bahan teratas yang belum terpetakan).

Penguraian takaran (`parseMeasure`) memahami `450g`, `2 tablespoons`,
`1 clove`, `1/4 cup`, `to serve`, dan sebagainya; satuan asing dipetakan ke
kosakata unit aplikasi (mis. `tablespoons → sdm`, `clove → siung`,
`cup → 240 ml`).

## Catatan jujur

- **Judul dan langkah memang saya tulis ulang** dalam Bahasa Indonesia (API
  sumbernya berbahasa Inggris); bahan dan takarannya berasal dari API.
- 55 dari 488 kandidat dikurasi karena paling masuk untuk dapur Indonesia;
  resep bernuansa babi/alkomin dibiarkan di luar.
- Bahan yang tak terpetakan kamus (mis. Almonds, Muscovado Sugar, Beetroot)
  otomatis dilewati dan dilaporkan di output `fetch-meals.ts`.
- Staging `meals.json` ada di `%LOCALAPPDATA%/opencode/dapur-pintar-import/`
  agar tidak membengkaki repo; hasil kurasi yang masuk repo adalah
  `seed/recipes-import.json`.