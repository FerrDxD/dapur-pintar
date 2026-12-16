<div align="center">

# 🍳 DapurPintar

**Asisten manajemen dapur & perencana masakan untuk rumah tangga Indonesia.**

Catat stok bahan beserta tanggal kedaluwarsanya, dapatkan rekomendasi resep dari
apa yang ada di dapur, lalu masak — stok berkurang otomatis, daftar belanja
mengisi sendiri.

[Dokumentasi](#dokumentasi) · [Cara Menjalankan](#cara-menjalankan) ·
[Kontribusi](CONTRIBUTING.md) · [Keamanan](SECURITY.md) · [Lisensi](#lisensi)

</div>

---

## Bahasa dokumen

README ini berbahasa Indonesia supaya sejalan dengan bahasa UI aplikasi. Dokumen
untuk kontributor ([CONTRIBUTING.md](CONTRIBUTING.md),
[SECURITY.md](SECURITY.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)) berbahasa
Inggris mengikuti praktik open-source. Kode, komentar, dan nama simbol semuanya
berbahasa Inggris.

## Kenapa proyek ini ada

Dua masalah rumah tangga yang sama-sama merugikan:

1. **Food waste** — bahan di kulkas terlupakan sampai kedaluwarsa karena tidak
   tercatat rapi.
2. **Decision fatigue** — bingung mau masak apa dari sisa bahan, sehingga
   belanja lagi atau beli makan di luar.

DapurPintar menjawab keduanya dalam satu aplikasi: inventaris yang mudah
diperbarui, pencocokan resep otomatis dari stok riil, dan daftar belanja yang
terisi dari kebutuhan sebenarnya.

## Fitur

| | |
| :--- | :--- |
| **Stok Dapur** | CRUD bahan dengan kategori, lokasi simpan, satuan, batas minimum, dan tanggal kedaluwarsa. Stepper `+`/`-` langsung di kartu dengan *optimistic update* dan aksi **Urungkan**. |
| **Peringatan dini** | Cap otomatis "Stok menipis", "Habis", dan "Segera kedaluwarsa" (≤ 3 hari) langsung terbaca dari kartu. |
| **Ide Masakan** | 60 resep (berasal dari [TheMealDB](https://www.themealdb.com) lalu dikurasi dan ditulis ulang ke Bahasa Indonesia), terurut dari persentase kecocokan tertinggi, dengan filter "hanya yang 100% siap". |
| **Masak Sekarang** | Satu klik mengurangi stok sesuai takaran resep — dibungkus transaksi database dengan *row lock*, plus riwayat masak (`cooking_logs`). |
| **Daftar Belanja Pintar** | Tarik bahan "stok menipis" sekaligus, tambahkan bahan kurang dari resep, checklist dengan *optimistic update*, tanpa duplikasi. |
| **Multi-rumah-tangga** | Setiap akun punya `household` sendiri; seluruh query dibatasi `household_id`. |
| **PWA** | Bisa dipasang ke layar utama, tetap terbuka saat koneksi buruk. |
| **Aksesibilitas** | WCAG AA, navigasi keyboard penuh, `prefers-reduced-motion` dihormati. |

## Teknologi

```
Runtime & tooling     Bun (package manager, runtime, test runner)
Monorepo              Bun workspaces
Backend               Hono · Drizzle ORM · PostgreSQL (Neon) · Better-Auth
Frontend              React 19 · Vite · Tailwind CSS v4 · TanStack Router + Query
Validasi              Zod (satu sumber, dipakai API & web)
Desain                Sistem "Label & Tag" (lihat DESIGN.md)
```

## Cara Menjalankan

### Prasyarat

| Kebutuhan | Versi |
| :--- | :--- |
| [Bun](https://bun.sh) | 1.1+ |
| PostgreSQL | 16 (atau [Neon](https://neon.com)) |

> Proyek ini **hanya** memakai Bun. Jangan pakai `npm`, `yarn`, `pnpm`, atau
> `node` untuk perintah apa pun di repo ini.

### Langkah

```bash
# 1. Pasang dependensi
bun install

# 2. Siapkan environment
cp .env.example .env
#    isi DATABASE_URL dan BETTER_AUTH_SECRET di .env

# 3. Siapkan database
bun run db:migrate     # terapkan migrasi Drizzle
bun run db:seed        # 160 bahan master + 60 resep (aman dijalankan ulang)

# 4. Jalankan API (port 3000) dan web (port 5173)
bun run dev
```

Buka <http://localhost:5173>. Untuk memakai data resep lengkap, seed harus
dijalankan lebih dulu.

### Verifikasi

```bash
bun run typecheck   # cek tipe seluruh workspace
bun run test        # 48 tes unit + integrasi
bun run build       # build API + web
```

Status terakhir: ketiganya hijau, dan audit Lighthouse mobile memberi
`Accessibility 100 / Best Practices 100 / SEO 100` dengan **CLS 0**.

## Perintah

| Perintah | Fungsi |
| :--- | :--- |
| `bun run dev` | Jalankan API + web paralel |
| `bun run test` | Unit test + integration test (butuh `DATABASE_URL`) |
| `bun run typecheck` | Typecheck seluruh workspace |
| `bun run build` | Build produksi |
| `bun run db:generate` | Generate SQL migrasi dari skema Drizzle |
| `bun run db:migrate` | Terapkan migrasi |
| `bun run db:seed` | Isi data awal (idempoten) |

## Struktur repo

```
dapu-pintar/
├── apps/
│   ├── api/                 # Backend Hono + Drizzle
│   │   └── src/
│   │       ├── db/          # skema, migrasi, seeder, importer resep
│   │       ├── middlewares/ # autentikasi, timing
│   │       ├── routes/      # endpoint REST + RPC type
│   │       └── services/    # pencocokan resep, cook atomik
│   └── web/                 # Frontend React (PWA)
│       └── src/
│           ├── components/  # komponen UI per domain
│           ├── hooks/       # TanStack Query hooks
│           ├── lib/         # klien RPC, toast, motion
│           └── routes/      # halaman (TanStack Router)
├── packages/
│   └── shared/              # skema Zod, konstanta, kamus bahan, matching
├── docs/                    # PRD, arsitektur, desain, audit
├── DESIGN.md                # sistem desain "Label & Tag"
├── PRODUCT.md               # konteks produk
└── AGENTS.md                # aturan kerja agen/AI
```

## Sumber data resep

Data bahan dan takaran diambil dari API publik
[TheMealDB](https://www.themealdb.com) (tanpa kunci API) melalui
`apps/api/src/db/fetch-meals.ts`, lalu:

1. nama bahan Inggris dipetakan ke nama Indonesia (kamus ±430 entri di
   `packages/shared/src/constants/ingredient-map.ts`),
2. takaran diurai ke satuan aplikasi (cup → gram, lb → gram, dst.),
3. judul dan langkah memasak **ditulis ulang berbahasa Indonesia** dan
   disimpan sebagai kurasi di `apps/api/src/db/seed/recipes-id-*.json`.

Pipeline lengkapnya terdokumentasi di
[`apps/api/src/db/README-recipes.md`](apps/api/src/db/README-recipes.md).

## Dokumentasi

| Dokumen | Isi |
| :--- | :--- |
| [PRD](docs/PRD.md) | ruang lingkup MVP, persona, metrik keberhasilan |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | tech stack, skema DB, alur cook, konversi satuan |
| [DESIGN.md](DESIGN.md) | sistem desain yang dipakai aplikasi |
| [docs/PERFORMANCE.md](docs/PERFORMANCE.md) | audit performa 35 poin + hasil pengukurannya |
| [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md) | hasil audit keamanan & status perbaikan |
| [CONTRIBUTING](CONTRIBUTING.md) | cara berkontribusi |
| [SECURITY](SECURITY.md) | cara melaporkan kerentanan |

## Lisensi

Proyek ini dilisensikan di bawah **GNU General Public License v3.0**
([LICENSE](LICENSE)).

```
Copyright (C) 2026  DapurPintar contributors

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
```

Singkatnya: Anda bebas memakai, mempelajari, mengubah, dan membagikan ulang
kode ini — termasuk untuk tujuan komersial — asalkan karya turunannya juga
dilisensikan GPL-3.0 dan menyertakan sumber kodenya.