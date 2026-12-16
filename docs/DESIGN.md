# UI/UX & Design System Document: DapurPintar

> **Superseded.** This document described the first visual system ("Clean
> Organic Modern", slate + white cards). The shipped web app now uses the
> replacement world **"Label & Tag"** (paper ground, ink rules, stamped state,
> mono quantities) recorded in [`DESIGN.md`](../DESIGN.md) with tokens in
> [`apps/web/src/styles.css`](../apps/web/src/styles.css). This file is kept
> for history and for the wireframe/IA thinking that still holds.

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Produk** | DapurPintar |
| **Versi Dokumen** | 1.0 (Design System & UX Guidelines) |
| **Target Platform** | Responsive Web App / PWA (Mobile-First & Desktop) |
| **Aesthetic Direction** | *Clean Organic Modern* (Segar, Higienis, & Cepat Dipindai) |

---

## 1. Filosofi & Prinsip Desain (UX Principles)

Pengguna aplikasi manajemen dapur sering berinteraksi dalam kondisi **terburu-buru atau tangan tidak sepenuhnya bebas** (misalnya saat berdiri di depan kulkas yang terbuka, sedang memasak di depan kompor, atau berjalan di lorong supermarket). Oleh karena itu, desain **DapurPintar** bertumpu pada empat prinsip utama:

1. **Glanceability (Mudah Dipindai dalam 2 Detik):** Status kritis seperti bahan yang hampir kedaluwarsa atau stok menipis harus langsung terlihat melalui kode warna (*semantic color*) tanpa pengguna perlu membaca teks panjang.
2. **One-Handed Thumb Zone (Ramah Ibu Jari):** Pada tampilan *mobile*, aksi-aksi paling sering (menambah bahan baru, navigasi antar tab, dan tombol `+` / `-` kuantitas) ditempatkan pada area yang mudah dijangkau ibu jari.
3. **Zero-Friction Interaction (Minim Ketikan):** Mengurangi kebutuhan mengetik manual dengan menyediakan *quick-stepper* (`+` / `-`), pemilihan kategori berbasis ikon, dan sinkronisasi otomatis ke daftar belanja.
4. **Forgiving UX (Toleran terhadap Kesalahan):** Aksi destruktif atau perubahan stok massal (seperti menekan *"Masak Sekarang"*) selalu disertai umpan balik visual yang jelas (*toast notification* dengan opsi *Undo* jika memungkinkan).

---

## 2. Design System: Warna, Tipografi, & Ruang

### 2.1 Palet Warna (Color System)
Menggunakan kombinasi warna netral yang bersih (*Slate*) sebagai kanvas agar warna alami bahan makanan dan indikator status menonjol secara kontras.

| Peran Warna | Nama Token | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| **Primary Brand** | `Emerald 600` | `#059669` | Tombol aksi utama (*Tambah Bahan*, *Masak Sekarang*), aksen brand, status siap masak ($100\%$). |
| **Primary Hover** | `Emerald 700` | `#047857` | *Hover state* tombol utama dan indikator aktif. |
| **Surface / Card** | `White` | `#FFFFFF` | Latar kartu bahan, kartu resep, modal, dan *navbar*. |
| **App Background** | `Slate 50` | `#F8FAFC` | Latar belakang utama halaman untuk mengurangi silau (*eye strain*). |
| **Text Primary** | `Slate 900` | `#0F172A` | Judul resep, nama bahan, dan angka kuantitas utama. |
| **Text Secondary** | `Slate 500` | `#64748B` | Label kategori, satuan berat/volume, dan metadata waktu. |
| **Warning (Low Stock)** | `Amber 600` | `#D97706` | Peringatan stok menipis ($\le \text{min\_threshold}$) & kecocokan resep parsial ($60\% - 99\%$). |
| **Danger (Expiring)** | `Rose 600` | `#E11D48` | Peringatan bahan segera kedaluwarsa ($\le 3\text{ hari}$), stok habis ($0$), dan tombol hapus. |

### 2.2 Tipografi (Typography)
* **Font Family:** `Inter` (Sans-serif geometris yang memiliki keterbacaan tinggi pada angka dan ukuran kecil).
* **Skala Tipografi:**
  * **Page Title / Modal Header:** `20px` (`1.25rem`), `Bold (700)`, *Letter-spacing* `-0.02em`.
  * **Card Title (Nama Bahan/Resep):** `16px` (`1rem`), `Bold (700)`, *Line-height* `1.4`.
  * **Body & Instructions:** `14px` (`0.875rem`), `Regular (400)` / `Medium (500)`, *Line-height* `1.5`.
  * **Quantity Display:** `18px` (`1.125rem`), `Bold (700)`, `tabular-nums` (agar lebar angka sejajar saat diklik `+` / `-`).
  * **Badges & Micro-copy:** `11px - 12px` (`0.75rem`), `SemiBold (600)`.

### 2.3 Elevasi, Radius, & Spasi
* **Border Radius:**
  * Kartu Utama & Modal: `16px` (`rounded-2xl`) — memberikan kesan ramah dan modern.
  * Tombol & Input Form: `12px` (`rounded-xl`).
  * Badge Status & Kontrol Stepper: `8px` (`rounded-lg`) atau `9999px` (`rounded-full`).
* **Grid & Spacing:** Menggunakan kelipatan `4px` (`0.25rem`). Jarak antar kartu pada *grid* adalah `16px` (`gap-4`) di *mobile* dan `20px–24px` (`gap-5`/`gap-6`) di *desktop*.

---

## 3. Arsitektur Informasi & Wireframe Tata Letak

### 3.1 Struktur Navigasi
Aplikasi dibagi menjadi **3 konteks utama** tanpa sub-menu bertingkat agar pengguna tidak tersesat:
1. **Stok Dapur (`Pantry`):** Manajemen inventaris bahan aktif.
2. **Ide Masakan (`Recipes`):** Eksplorasi resep berdasarkan bahan yang dimiliki.
3. **Daftar Belanja (`Shopping`):** Daftar kebutuhan belanja otomatis & manual.

### 3.2 Wireframe Responsif (Mobile vs Desktop)

```text
+-------------------------------------------------------------------+
|  DESKTOP VIEW (Max-Width: 1280px)                                 |
|  +-------------------------------------------------------------+  |
|  | [Logo DapurPintar]                [Reset] [+ Tambah Bahan]  |  |
|  +-------------------------------------------------------------+  |
|  | [Total: 8]   [Hampir Habis: 2]   [Segera Exp: 2]  [Siap: 3] |  |
|  +-------------------------------------------------------------+  |
|  | [Stok Dapur | Ide Masakan (3) | Belanja (2)]  [Cari] [Cat v]|  |
|  +-------------------------------------------------------------+  |
|  | +-------------+ +-------------+ +-------------+ +---------+ |  |
|  | | Kart Bahan  | | Kart Bahan  | | Kart Bahan  | | Kart... | |  |
|  | | Telur Ayam  | | Sawi Hijau  | | Dada Ayam   | |         | |  |
|  | | 8 butir [-+]| | 1 ikat [- +]| | 500 gr [- +]| |         | |  |
|  | +-------------+ +-------------+ +-------------+ +---------+ |  |
+-------------------------------------------------------------------+

+-----------------------------------+
|  MOBILE VIEW (< 640px)            |
|  +-------------------------------+|
|  | [Logo]            [+ Bahan]   ||
|  +-------------------------------+|
|  | [Total: 8]   [Hampir Habis: 2]||
|  | [Segera Exp: 2]  [Siap: 3]    ||
|  +-------------------------------+|
|  | [  Stok  |  Ide (3) | Belanja]||
|  +-------------------------------+|
|  | [ Cari bahan dapur...       ] ||
|  | [ Semua Kategori          v ] ||
|  +-------------------------------+|
|  | +---------------------------+ ||
|  | | [Sayur]            [Edit] | ||
|  | | Sawi Hijau                | ||
|  | | Kulkas • 2 hari lagi      | ||
|  | | 1 ikat (Minim!)    [-][+] | ||
|  | +---------------------------+ ||
|  +-------------------------------+|
+-----------------------------------+
```

---

## 4. Spesifikasi Komponen UI Kunci

### 4.1 Kartu Bahan Dapur (*Pantry Item Card*)
Kartu ini dirancang dengan hierarki visual yang jelas dari atas ke bawah:
* **Header Kartu:** *Pill badge* kategori di kiri atas; tombol ikon *Edit* dan *Delete* di kanan atas (ukuran area sentuh minimal `32x32px`).
* **Body Kartu:** Nama bahan dalam cetak tebal, diikuti baris metadata lokasi penyimpanan (`Kulkas`, `Freezer`, `Rak Dapur`) dan status kedaluwarsa.
* **Visual State Border:**
  * *Normal:* Border `slate-200`, latar `white`.
  * *Low Stock:* Border `amber-300`, latar `amber-50/20`, label teks kecil `"Stok menipis!"`.
  * *Out of Stock (`qty = 0`):* Opasitas kartu turun menjadi `60%`, latar `slate-50`, angka kuantitas berwarna `rose-600` dengan label `"Habis!"`.
* **Footer Kartu (Action Bar):**
  * Kiri: Kuantitas dan satuan.
  * Kanan: *Quick Stepper* (`-` dan `+`) dengan ukuran tombol minimal `28x28px` (diperbesar menjadi `36x36px` pada layar sentuh *mobile*).

### 4.2 Kartu Rekomendasi Resep (*Recipe Match Card*)
* **Match Percentage Badge:** Ditempatkan di kanan atas kartu.
  * `100%`: Latar `emerald-100`, teks `emerald-800` (Menandakan bisa langsung dimasak).
  * `60% - 99%`: Latar `amber-100`, teks `amber-800` (Hanya kurang 1-2 bahan).
  * `< 60%`: Latar `slate-100`, teks `slate-600`.
* **Ingredient Preview List:** Menampilkan maksimal 4 bahan utama beserta ikon centang hijau (`check-circle-2`) untuk bahan yang tersedia dan ikon silang merah (`x-circle`) dengan teks coret (*strikethrough*) untuk bahan yang tidak ada.
* **Primary CTA:** Tombol penuh di bagian bawah kartu (*"Lihat Resep & Masak"*). Berwarna `Emerald 600` jika kecocokan $100\%$, dan *outline* netral jika $< 100\%$.

### 4.3 Modal Detail Resep & Konfirmasi Memasak
* **Header:** Sticky di bagian atas modal agar tombol tutup (`X`) selalu dapat diakses saat menggulir langkah memasak yang panjang.
* **Komparasi Stok Real-time:** Setiap baris bahan menampilkan perbandingan antara takaran yang dibutuhkan resep vs sisa stok riil di dapur (contoh: `Stok: 8 butir`).
* **Smart Footer Action:**
  * Jika bahan lengkap: Menampilkan tombol **"Masak Sekarang (Kurangi Stok)"**.
  * Jika ada bahan kurang: Menampilkan dua tombol — **"Masukkan Bahan Kurang ke Belanja"** (utama) dan **"Tetap Masak"** (sekunder, untuk kasus pengguna ingin melakukan substitusi bahan sendiri).

---

## 5. Interaksi Mikro & Umpan Balik (Micro-Interactions)

| Pemicu Aksi | Respons UI & Animasi |
| :--- | :--- |
| **Klik tombol `+` / `-` stok** | Angka kuantitas berubah seketika (*optimistic update*). Jika mencapai `0`, kartu bertransisi halus menjadi *state* habis (`opacity-60`). |
| **Klik "Masak Sekarang"** | Modal resep tertutup, data stok di latar belakang diperbarui, dan muncul **Toast Notification** dari bawah layar selama 3 detik: *"Selamat memasak [Nama Resep]! Stok bahan telah diperbarui."* |
| **Klik "Tarik Stok Menipis"** | Item yang stoknya $\le$ batas minimum disalin ke daftar belanja tanpa duplikasi. Badge angka pada tab **Daftar Belanja** bertambah secara dinamis. |
| **Empty State (Pencarian Nihil)** | Menampilkan ilustrasi ikon kotak terbuka dengan teks empatik dan tombol pintasan langsung untuk menambah bahan baru. |

---

## 6. Standar Aksesibilitas (Accessibility / WCAG AA)

* **Kontras Warna:** Seluruh teks utama dan *badge* status memenuhi rasio kontras minimal `4.5:1` terhadap latar belakangnya.
* **Touch Target Size:** Semua elemen interaktif (tombol stepper, *checkbox* daftar belanja, tab navigasi) memiliki area sentuh minimal `40x40px` di perangkat *mobile* untuk mencegah salah tekan (*mis-tap*).
* **Aksesibilitas Keyboard & Screen Reader:**
  * Setiap modal mendukung penutupan menggunakan tombol `Escape` dan menjebak fokus (*focus trap*) di dalam modal selama terbuka.
  * Tombol berbasis ikon wajib memiliki atribut `title` atau `aria-label` yang deskriptif (misal: `aria-label="Kurangi stok Telur Ayam"`).