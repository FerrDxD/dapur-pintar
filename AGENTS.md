# AGENTS.md — AI Coding Agent Guidelines for DapurPintar

Dokumen ini adalah sumber kebenaran (*source of truth*) dan panduan operasional bagi setiap AI Agent (Cursor, Claude Code, Windsurf, Copilot, dll.) yang bekerja pada repositori **DapurPintar**. 

Sebelum menulis atau memodifikasi kode, agen **wajib** mematuhi kontrak teknis, arsitektur, dan desain yang telah ditetapkan.

---

## 1. Referensi Dokumen Proyek
Selalu rujuk ketiga dokumen utama berikut sebelum mengambil keputusan implementasi:
1. **`prd_dapur_pintar.md`**: Ruang lingkup fitur MVP, *user stories*, rumus persentase kecocokan resep, dan batasan fungsional.
2. **`ARCHITECTURE.md`**: Struktur *monorepo* Bun, skema database PostgreSQL (Drizzle ORM), kontrak API (Hono), dan algoritma konversi satuan.
3. **`DESIGN.md`**: Palet warna (*Emerald* & *Slate*), hierarki komponen UI, aturan responsif (*mobile-first*), dan standar aksesibilitas.

---

## 2. Perintah Eksekusi & Lingkungan (Bun Runtime)
Proyek ini menggunakan **Bun** sebagai satu-satunya *runtime*, *package manager*, dan *test runner*. **JANGAN PERNAH** menggunakan `npm`, `yarn`, `pnpm`, atau `node` dalam perintah CLI maupun skrip.

* **Instalasi Dependensi:**
  * Root workspace: `bun install`
  * Tambah paket ke workspace spesifik: `bun add <pkg> --filter <api|web|shared>`
* **Menjalankan Server Pengembangan:**
  * Jalankan semua aplikasi paralel: `bun run dev`
  * Jalankan API saja: `bun run --filter api dev`
  * Jalankan Web saja: `bun run --filter web dev`
* **Database & Migrasi (Drizzle ORM):**
  * Generate migrasi SQL: `bun run db:generate`
  * Jalankan migrasi: `bun run db:migrate`
  * Seed data awal: `bun run db:seed`
* **Testing & Typechecking:**
  * Jalankan unit/integration test: `bun test`
  * Validasi tipe TypeScript: `bun run --filter '*' typecheck`

---

## 3. Aturan Arsitektur & Struktur Monorepo

```text
apps/api        -> Backend Hono + Drizzle ORM + Better-Auth
apps/web        -> Frontend React 19 + Vite + TanStack Router/Query + Tailwind v4
packages/shared -> Skema Zod, konstanta kategori/satuan, & tipe TypeScript bersama
```

### Guardrails Arsitektur (Wajib Dipatuhi):
1. **Single Source of Truth untuk Validasi:** Semua skema validasi input/output API dan form frontend **harus** didefinisikan di `packages/shared/src/schemas/` menggunakan **Zod**, lalu diimpor oleh `apps/api` dan `apps/web`. Jangan membuat skema duplikat di frontend.
2. **End-to-End Type Safety:** Gunakan **Hono RPC Client** (`hc`) di `apps/web/src/lib/api-client.ts` untuk memanggil endpoint backend. Dilarang menggunakan `fetch` mentah dengan tipe `any`.
3. **Isolasi Data Multi-Tenant (`household_id`):** Setiap operasi baca/tulis pada tabel `pantry_items`, `shopping_items`, dan `cooking_logs` **wajib** memfilter berdasarkan `household_id` milik pengguna yang sedang terautentikasi.
4. **Transaksi Database Atomik:** Operasi **"Masak Sekarang"** (`cookRecipe`) yang mengurangi stok di `pantry_items` dan mencatat log ke `cooking_logs` **wajib** dibungkus dalam `db.transaction(async (tx) => { ... })` untuk mencegah inkonsistensi stok.
5. **Presisi Angka Kuantitas:** Jangan gunakan tipe `integer` untuk kuantitas bahan. Gunakan `DECIMAL(10, 2)` di PostgreSQL dan tangani pembulatan *floating-point* di JavaScript (misal: `Number(val.toFixed(2))`).

---

## 4. Konvensi Penulisan Kode (Code Style)

* **TypeScript Strict Mode:** `strict: true` aktif di seluruh workspace. Penggunaan `any` dan `@ts-ignore` **dilarang keras**. Gunakan `unknown` dengan *type narrowing* atau inferensi tipe Zod (`z.infer<typeof Schema>`).
* **Penamaan File & Variabel:**
  * File komponen React: `PascalCase.tsx` (contoh: `PantryItemCard.tsx`, `RecipeDetailModal.tsx`).
  * File utilitas, hooks, services, & routes: `kebab-case.ts` (contoh: `matcher.service.ts`, `use-pantry.ts`, `pantry.route.ts`).
  * Variabel & fungsi: `camelCase`.
  * Konstanta global & Enum: `UPPER_SNAKE_CASE`.
* **Bahasa UI vs Bahasa Kode:**
  * Seluruh nama variabel, fungsi, tabel database, kolom, dan komentar teknis ditulis dalam **Bahasa Inggris**.
  * Seluruh teks antarmuka pengguna (label tombol, pesan *toast*, placeholder, pesan error validasi UI) ditulis dalam **Bahasa Indonesia** yang ramah dan natural.

---

## 5. Aturan UI/UX & Styling (`DESIGN.md` Compliance)

Saat membangun atau memodifikasi komponen di `apps/web`:
1. **Palet Warna Semantik:**
   * Aksi utama & indikator siap masak ($100\%$): `emerald-600` / `emerald-700`.
   * Peringatan stok menipis ($\le \text{min\_threshold}$): `amber-600` / border `amber-300`.
   * Peringatan kedaluwarsa ($\le 3\text{ hari}$) & stok habis ($0$): `rose-600`.
   * Kanvas latar: `slate-50`, permukaan kartu: `white` dengan border `slate-200`.
2. **Mobile-First & Touch Targets:**
   * Desain layout dimulai dari layar mobile (`< 640px`), lalu diperluas ke tablet (`md:`) dan desktop (`lg:`).
   * Tombol interaktif (terutama stepper `+` / `-` pada kartu bahan) wajib memiliki ukuran sentuh minimal `36x36px` pada layar sentuh.
3. **Optimistic UI:** Perubahan kuantitas stok (`+` / `-`) dan pencentangan daftar belanja harus menggunakan *optimistic updates* di TanStack Query agar terasa instan ($< 50\text{ ms}$).
4. **Aksesibilitas:** Semua tombol berbasis ikon wajib memiliki atribut `aria-label` yang jelas (contoh: `aria-label="Tambah stok Telur Ayam"`).

---

## 6. Definisi Selesai (Definition of Done)
Sebelum menandai suatu tugas atau fitur sebagai selesai, AI Agent harus memverifikasi:
- [ ] Tidak ada error TypeScript (`bun run --filter '*' typecheck` lulus).
- [ ] Skema Zod di `packages/shared` sudah sinkron dengan skema Drizzle di `apps/api`.
- [ ] Logika konversi satuan (`gram`/`kg`, `ml`/`liter`) telah diuji menggunakan `bun test`.
- [ ] Tampilan responsif telah diverifikasi untuk ukuran layar mobile (`375px`) dan desktop (`1280px`).
- [ ] Tidak ada *hardcoded secrets* atau kredensial database yang tertinggal di dalam kode.