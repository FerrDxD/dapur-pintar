# ROADMAP.md — Sequential Execution Plan & Task Breakdown

Dokumen ini adalah **rencana eksekusi wajib** bagi AI Coding Agent untuk membangun aplikasi **DapurPintar** dari nol hingga siap produksi (*production-ready*). 

---

## ⚠️ ATURAN EKSEKUSI KETAT (STRICT SEQUENTIAL PROTOCOL)

1. **Sequential Gate (Prasyarat Berantai):** AI Agent **DILARANG MELOMPAT** ke task atau milestone berikutnya sebelum task saat ini selesai 100% dan lulus **Verification Gate**.
2. **Satu Task per Siklus:** Kerjakan maksimal satu *sub-task* (misal: `M1.1`) dalam satu sesi eksekusi, verifikasi hasilnya, tandai `[x]`, baru lanjut ke `M1.2`.
3. **Kepatuhan Dokumen:** Setiap implementasi wajib merujuk pada kontrak di **`AGENTS.md`**, **`ARCHITECTURE.md`**, **`DESIGN.md`**, dan **`prd_dapur_pintar.md`**.
4. **Stop & Report:** Jika sebuah *Verification Gate* gagal (misal: `typecheck` error atau migrasi database gagal), agen **wajib memperbaiki** masalah tersebut sebelum menyentuh file untuk task berikutnya.

---

## 📊 Ringkasan Milestone

| Milestone | Fokus Utama | Prasyarat | Status |
| :--- | :--- | :--- | :--- |
| **M1** | Monorepo Setup & Shared Contracts | Tidak ada (Start) | ⬜ Pending |
| **M2** | Database Schema, Seeding & Auth Foundation | Lulus **M1** | ⬜ Pending |
| **M3** | Backend Core API & Unit Conversion Engine | Lulus **M2** | ⬜ Pending |
| **M4** | Frontend Foundation & Smart Pantry UI | Lulus **M3** | ⬜ Pending |
| **M5** | Recipe Matcher UI & Smart Shopping List | Lulus **M4** | ⬜ Pending |
| **M6** | PWA Optimization, E2E Testing & Polish | Lulus **M5** | ⬜ Pending |

---

## M1: Monorepo Setup & Shared Contracts
**Tujuan:** Menyiapkan fondasi repositori *monorepo* menggunakan **Bun Workspaces**, konfigurasi TypeScript ketat, dan paket `packages/shared` sebagai *single source of truth*.

* **Prasyarat Milestone:** Repositori kosong / inisialisasi awal.

### Task Breakdown:
* [ ] **M1.1 — Inisialisasi Bun Workspaces & Root Config**
  * **Prasyarat:** Tidak ada.
  * **Aksi:** Buat struktur direktori `apps/api`, `apps/web`, dan `packages/shared`. Konfigurasi root `package.json`, `tsconfig.base.json` (`strict: true`), `.gitignore`, dan `.env.example`.
  * **Verification Gate:** Jalankan `bun install` di root tanpa error.

* [ ] **M1.2 — Setup `packages/shared` (Constants & Unit Conversion Factors)**
  * **Prasyarat:** `M1.1` selesai.
  * **Aksi:** Buat `packages/shared/src/constants/pantry.ts` berisi enum/konstanta Kategori Bahan, Lokasi Penyimpanan, Satuan, dan tabel faktor konversi ke *Base Unit* (`gram`, `ml`, `pcs`) sesuai `ARCHITECTURE.md` Bagian 5.2.
  * **Verification Gate:** File terkompilasi bersih tanpa error TypeScript.

* [ ] **M1.3 — Definisi Skema Validasi Zod di `packages/shared`**
  * **Prasyarat:** `M1.2` selesai.
  * **Aksi:** Buat skema Zod di `packages/shared/src/schemas/` untuk `PantryItemSchema`, `RecipeSchema`, `CookRecipeSchema`, dan `ShoppingItemSchema`, lalu ekspor tipe TypeScript-nya (`z.infer`) melalui `packages/shared/src/index.ts`.
  * **Verification Gate:** Jalankan `bun run --filter shared typecheck` (Exit code `0`).

> **🏁 Milestone M1 Gate:** Paket `@dapur-pintar/shared` dapat diimpor oleh workspace lain dan lolos `typecheck`.

---

## M2: Database Schema, Seeding & Auth Foundation
**Tujuan:** Membangun lapisan persistensi data PostgreSQL menggunakan Drizzle ORM dan autentikasi multi-tenant berbasis `household_id`.

* **Prasyarat Milestone:** Seluruh task pada **M1 (`M1.1` – `M1.3`)** lulus.

### Task Breakdown:
* [ ] **M2.1 — Inisialisasi Backend Hono & Koneksi Database**
  * **Prasyarat:** `M1` selesai.
  * **Aksi:** Setup `apps/api/package.json` (Hono, Drizzle ORM, postgres, Better-Auth). Buat `apps/api/src/db/index.ts` dan `drizzle.config.ts`. Buat endpoint healthcheck `GET /health`.
  * **Verification Gate:** Jalankan `bun run --filter api dev` dan `curl http://localhost:3000/health` mengembalikan `200 OK`.

* [ ] **M2.2 — Implementasi Skema Tabel Drizzle & Migrasi Awal**
  * **Prasyarat:** `M2.1` selesai.
  * **Aksi:** Buat seluruh tabel di `apps/api/src/db/schema.ts` (`users`, `households`, `household_members`, `ingredients_master`, `pantry_items`, `recipes`, `recipe_ingredients`, `cooking_logs`, `shopping_items`) sesuai ERD di `ARCHITECTURE.md` Bagian 4.1. Gunakan `decimal(10, 2)` untuk kuantitas.
  * **Verification Gate:** Jalankan `bun run db:generate` dan `bun run db:migrate` berhasil membuat seluruh tabel di PostgreSQL.

* [ ] **M2.3 — Database Seeder (`ingredients_master` & `recipes`)**
  * **Prasyarat:** `M2.2` selesai.
  * **Aksi:** Buat `apps/api/src/db/seed.ts` berisi minimal 20 bahan standar dapur Indonesia dan 5 resep masakan rumahan lengkap dengan takaran dan langkah memasak.
  * **Verification Gate:** Jalankan `bun run db:seed` sukses mengisi database secara idempoten (aman dijalankan berulang kali).

* [ ] **M2.4 — Autentikasi & Middleware Isolasi `household_id`**
  * **Prasyarat:** `M2.3` selesai.
  * **Aksi:** Konfigurasi autentikasi (register/login) dan pembuatan `household` otomatis saat user mendaftar. Buat middleware `apps/api/src/middlewares/auth.ts` yang menyuntikkan `userId` dan `householdId` ke dalam Hono Context (`c.set`).
  * **Verification Gate:** Request tanpa sesi ke route terproteksi mengembalikan `401 Unauthorized`; user terautentikasi mendapatkan `householdId` yang valid.

> **🏁 Milestone M2 Gate:** Database termigrasi, terisi data awal, dan middleware autentikasi aktif.

---

## M3: Backend Core API & Unit Conversion Engine
**Tujuan:** Membangun seluruh *business logic* dan REST/RPC API pada `apps/api` dengan jaminan keamanan data dan akurasi perhitungan stok.

* **Prasyarat Milestone:** Seluruh task pada **M2 (`M2.1` – `M2.4`)** lulus.

### Task Breakdown:
* [ ] **M3.1 — Unit Normalization & Recipe Matcher Service**
  * **Prasyarat:** `M2` selesai.
  * **Aksi:** Buat `apps/api/src/services/matcher.service.ts` untuk mengonversi satuan (misal `kg` ke `gram`) dan menghitung persentase kecocokan resep terhadap stok aktif rumah tangga (`qty > 0`).
  * **Verification Gate:** Buat unit test di `apps/api/src/services/matcher.service.test.ts` dan jalankan `bun test` (100% lulus, termasuk kasus konversi satuan berbeda).

* [ ] **M3.2 — API CRUD Inventaris Dapur (`pantry.route.ts`)**
  * **Prasyarat:** `M3.1` selesai.
  * **Aksi:** Buat endpoint `GET /pantry`, `POST /pantry`, `PATCH /pantry/:id`, `PATCH /pantry/:id/adjust` (quick stepper `+`/`-`), dan `DELETE /pantry/:id` dengan validasi Zod dari `@dapur-pintar/shared` serta filter wajib `household_id`.
  * **Verification Gate:** Uji seluruh endpoint CRUD dan pastikan user A tidak dapat mengakses/mengubah data `household_id` milik user B.

* [ ] **M3.3 — API Rekomendasi Resep & Eksekusi Masak Atomik (`recipe.route.ts`)**
  * **Prasyarat:** `M3.2` selesai.
  * **Aksi:** Buat endpoint `GET /recipes/recommendations` (terurut dari match `%` tertinggi) dan `POST /recipes/:id/cook`. Operasi `cook` **wajib** menggunakan `db.transaction()` untuk memotong stok `pantry_items` dan mencatat ke `cooking_logs`.
  * **Verification Gate:** Uji transaksi `POST /recipes/:id/cook` via `bun test`: stok berkurang akurat dan rollback terjadi jika terjadi error di tengah transaksi.

* [ ] **M3.4 — API Daftar Belanja Pintar (`shop.route.ts`)**
  * **Prasyarat:** `M3.3` selesai.
  * **Aksi:** Buat endpoint CRUD daftar belanja, endpoint `POST /shopping/sync-low-stock` (menarik bahan dengan `qty <= min_threshold` tanpa duplikasi), dan `POST /shopping/from-recipe/:recipeId`.
  * **Verification Gate:** Ekspor tipe `AppType` Hono di `apps/api/src/index.ts` dan pastikan `bun run --filter api typecheck` lulus tanpa error.

> **🏁 Milestone M3 Gate:** Seluruh API backend selesai, teruji dengan `bun test`, dan mengekspor tipe RPC untuk frontend.

---

## M4: Frontend Foundation & Smart Pantry UI
**Tujuan:** Membangun aplikasi web React + Tailwind v4 yang responsif (*mobile-first*) sesuai `DESIGN.md`, terhubung dengan Hono RPC Client, dan menyelesaikan fitur Manajemen Stok Dapur.

* **Prasyarat Milestone:** Seluruh task pada **M3 (`M3.1` – `M3.4`)** lulus.

### Task Breakdown:
* [ ] **M4.1 — Inisialisasi Vite, Tailwind v4, Design Tokens & Hono RPC Client**
  * **Prasyarat:** `M3` selesai.
  * **Aksi:** Setup `apps/web` dengan React 19, Tailwind CSS v4 (konfigurasi palet warna `Emerald` & `Slate` serta font `Inter` sesuai `DESIGN.md`), TanStack Query, dan `apps/web/src/lib/api-client.ts` menggunakan `hc<AppType>`.
  * **Verification Gate:** Aplikasi berjalan di `http://localhost:5173` dan berhasil melakukan ping ke API tanpa error CORS maupun tipe.

* [ ] **M4.2 — App Shell, Header, Stats Dashboard & Navigasi Tab**
  * **Prasyarat:** `M4.1` selesai.
  * **Aksi:** Bangun kerangka utama aplikasi: *Sticky Navbar*, 4 kartu ringkasan statistik (*Total Bahan*, *Hampir Habis*, *Segera Kedaluwarsa*, *Resep Siap Masak*), dan navigasi 3 tab (*Stok Dapur*, *Ide Masakan*, *Daftar Belanja*) dengan layout responsif mobile & desktop.
  * **Verification Gate:** Verifikasi tampilan responsif pada lebar viewport `375px` (Mobile) dan `1280px` (Desktop).

* [ ] **M4.3 — Halaman Stok Dapur: Grid Kartu Bahan & Filter Real-time**
  * **Prasyarat:** `M4.2` selesai.
  * **Aksi:** Buat komponen `PantryItemCard.tsx` (dengan *visual state* normal, *low stock* border amber, dan habis *opacity-60*), badge kedaluwarsa (`<= 3 hari`), kolom pencarian, filter kategori, serta *Empty State*.
  * **Verification Gate:** Data dari API ter-render dengan benar; filter dan pencarian merespons instan (`< 100ms`).

* [ ] **M4.4 — Modal Tambah/Edit Bahan & Optimistic Quick-Stepper (`+` / `-`)**
  * **Prasyarat:** `M4.3` selesai.
  * **Aksi:** Buat form modal tambah/edit bahan terintegrasi dengan skema Zod `packages/shared`. Implementasikan *Optimistic Update* pada TanStack Query saat tombol `+` atau `-` pada kartu diklik, disertai komponen *Toast Notification*.
  * **Verification Gate:** Klik `+` / `-` mengubah angka di UI secara instan dan tersinkronisasi ke database PostgreSQL setelah *page reload*.

> **🏁 Milestone M4 Gate:** Fitur Manajemen Stok Dapur berfungsi penuh *end-to-end* dari UI ke Database.

---

## M5: Recipe Matcher UI & Smart Shopping List
**Tujuan:** Menyelesaikan antarmuka rekomendasi resep, modal eksekusi memasak dengan pemotongan stok otomatis, dan halaman daftar belanja pintar.

* **Prasyarat Milestone:** Seluruh task pada **M4 (`M4.1` – `M4.4`)** lulus.

### Task Breakdown:
* [ ] **M5.1 — Halaman Ide Masakan & Filter Kecocokan (`100%`)**
  * **Prasyarat:** `M4` selesai.
  * **Aksi:** Buat komponen `RecipeMatchCard.tsx` dengan badge persentase kecocokan (`emerald`, `amber`, `slate`), daftar pratinjau status bahan (centang hijau vs coret merah), dan *toggle* filter *"Hanya yang bahannya lengkap (100%)"*.
  * **Verification Gate:** Resep tampil terurut berdasarkan kecocokan stok riil pengguna saat ini.

* [ ] **M5.2 — Modal Detail Resep & Aksi "Masak Sekarang"**
  * **Prasyarat:** `M5.1` selesai.
  * **Aksi:** Buat `RecipeDetailModal.tsx` yang menampilkan perbandingan takaran resep vs sisa stok dapur, langkah memasak, tombol **"Masak Sekarang (Kurangi Stok)"**, dan tombol **"Masukkan Bahan Kurang ke Belanja"**.
  * **Verification Gate:** Klik *"Masak Sekarang"* memicu mutasi API, menutup modal, memunculkan Toast sukses, dan memperbarui angka stok di tab *Stok Dapur* serta kartu statistik secara otomatis.

* [ ] **M5.3 — Halaman Daftar Belanja Pintar & Sinkronisasi Otomatis**
  * **Prasyarat:** `M5.2` selesai.
  * **Aksi:** Bangun tampilan tab *Daftar Belanja* berisi input manual cepat, daftar *checkbox* dengan *optimistic toggle*, tombol **"Tarik Stok Menipis"**, dan tombol **"Hapus Selesai"**.
  * **Verification Gate:** Seluruh alur sinkronisasi dari stok menipis dan bahan resep yang kurang masuk ke daftar belanja tanpa duplikasi.

> **🏁 Milestone M5 Gate:** Seluruh fitur inti MVP sesuai `prd_dapur_pintar.md` telah selesai diimplementasikan.

---

## M6: PWA Optimization, E2E Testing & Polish
**Tujuan:** Memastikan aplikasi siap digunakan di perangkat seluler sebagai PWA, lolos pengujian menyeluruh, dan memenuhi standar aksesibilitas.

* **Prasyarat Milestone:** Seluruh task pada **M5 (`M5.1` – `M5.3`)** lulus.

### Task Breakdown:
* [ ] **M6.1 — Konfigurasi Progressive Web App (PWA) & Caching**
  * **Prasyarat:** `M5` selesai.
  * **Aksi:** Tambahkan `manifest.json`, ikon aplikasi, meta tag viewport mobile, dan *Service Worker* agar aplikasi dapat di-install di layar utama smartphone (*Add to Home Screen*) dan tetap dapat dibaca saat koneksi internet tidak stabil.
  * **Verification Gate:** Audit Lighthouse PWA & Best Practices mencapai skor $\ge 90$.

* [ ] **M6.2 — Audit Aksesibilitas (WCAG AA) & Touch Target Verification**
  * **Prasyarat:** `M6.1` selesai.
  * **Aksi:** Pastikan seluruh modal mendukung tombol `Escape` dan *focus trap*, seluruh tombol ikon memiliki `aria-label`, dan tombol stepper di mobile memiliki area sentuh minimal `36x36px` sesuai `DESIGN.md` Bagian 6.
  * **Verification Gate:** Navigasi seluruh fitur utama menggunakan keyboard (`Tab`, `Enter`, `Escape`) berjalan lancar tanpa *focus trap* yang macet.

* [ ] **M6.3 — Final Monorepo Build & Integration Check**
  * **Prasyarat:** `M6.2` selesai.
  * **Aksi:** Bersihkan kode yang tidak terpakai, pastikan tidak ada `console.log` debugging atau *hardcoded secrets*, lalu jalankan full pipeline verifikasi.
  * **Verification Gate:** Jalankan `bun run --filter '*' typecheck && bun test && bun run build` — seluruh proses wajib selesai dengan exit code `0`.

> **🎉 PROJECT COMPLETE:** Aplikasi **DapurPintar** siap di-deploy ke lingkungan produksi!