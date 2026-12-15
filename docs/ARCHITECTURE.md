# System Architecture Document: DapurPintar

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Proyek** | DapurPintar |
| **Versi Arsitektur** | 1.0 (Production-Ready Fullstack) |
| **Runtime Utama** | Bun (`v1.1+`) |
| **Status** | Approved for Engineering |

---

## 1. Tech Stack & Pemilihan Teknologi

Arsitektur **DapurPintar** dirancang dengan pendekatan **Type-Safe End-to-End** menggunakan ekosistem TypeScript dan **Bun** sebagai *runtime* utama untuk memaksimalkan kecepatan eksekusi, efisiensi memori, dan pengalaman pengembang (*Developer Experience*).

### 1.1 Core Stack
* **Runtime & Package Manager:** **Bun** (Menggantikan Node.js, npm/yarn, dan Jest sekaligus sebagai *bundler* serta *test runner*).
* **Frontend Framework:** **React 19** dengan **Vite** (atau **Next.js App Router** jika membutuhkan SSR/SEO untuk halaman resep publik). Pada arsitektur ini kita menggunakan **Vite + React + TanStack Router** untuk performa *Single Page Application* (SPA) yang sangat responsif dan mendukung *offline-first* (PWA).
* **Styling & UI Components:** **Tailwind CSS v4** + **Shadcn/UI** + **Lucide Icons**.
* **State Management & Data Fetching:** **TanStack Query (React Query)** untuk *server-state caching* & *optimistic updates*, dipadukan dengan **Zustand** untuk *client UI state*.
* **Backend Framework:** **Hono** (Berjalan di atas `Bun.serve()`, sangat ringan, cepat, dan memiliki dukungan RPC *end-to-end* ke klien).
* **Database & ORM:** **PostgreSQL 16** dengan **Drizzle ORM** (Ringan, *zero-overhead*, dan menghasilkan migrasi SQL yang bersih).
* **Validasi Skema:** **Zod** (Digunakan bersama antara Frontend dan Backend).
* **Autentikasi:** **Better-Auth** atau **Lucia Auth** (Mendukung sesi berbasis cookie dan OAuth Google).

---

## 2. Struktur Repositori (Monorepo)

Kita menggunakan **Bun Workspaces** untuk mengelola *frontend*, *backend*, dan *shared packages* (skema validasi & tipe data) dalam satu repositori agar tidak terjadi duplikasi kode.

```text
dapur-pintar/
├── apps/
│   ├── api/                        # Backend Service (Hono + Bun)
│   │   ├── src/
│   │   │   ├── db/
│   │   │   │   ├── index.ts        # Koneksi pool PostgreSQL
│   │   │   │   ├── schema.ts       # Definisi tabel Drizzle ORM
│   │   │   │   └── seed.ts         # Data awal resep & satuan standar
│   │   │   ├── middlewares/
│   │   │   │   ├── auth.ts         # Validasi sesi pengguna & household
│   │   │   │   └── error.ts        # Global error handler
│   │   │   ├── routes/
│   │   │   │   ├── auth.route.ts   # Endpoint login/register
│   │   │   │   ├── pantry.route.ts # CRUD stok bahan dapur
│   │   │   │   ├── recipe.route.ts # Pencocokan resep & eksekusi masak
│   │   │   │   └── shop.route.ts   # Manajemen daftar belanja
│   │   │   ├── services/
│   │   │   │   ├── matcher.service.ts # Algoritma pencocokan & konversi satuan
│   │   │   │   └── cron.service.ts    # Pengecekan bahan kedaluwarsa harian
│   │   │   └── index.ts            # Entry point server Hono
│   │   ├── drizzle/                # File migrasi SQL otomatis
│   │   ├── drizzle.config.ts
│   │   └── package.json
│   │
│   └── web/                        # Frontend PWA (React + Vite)
│       ├── public/
│       │   └── manifest.json       # Konfigurasi PWA (Installable di HP)
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/             # Komponen dasar (Button, Modal, Badge)
│       │   │   ├── pantry/         # Kartu bahan, filter, modal tambah
│       │   │   ├── recipes/        # Kartu resep, modal detail masak
│       │   │   └── shopping/       # Komponen daftar belanja
│       │   ├── hooks/              # Custom hooks (usePantry, useRecipes)
│       │   ├── lib/
│       │   │   ├── api-client.ts   # Hono RPC Client (Type-safe)
│       │   │   └── utils.ts        # Helper format tanggal & satuan
│       │   ├── routes/             # Halaman aplikasi (TanStack Router)
│       │   └── main.tsx
│       ├── index.html
│       ├── vite.config.ts
│       └── package.json
│
├── packages/
│   └── shared/                     # Kode yang dipakai bersama API & Web
│       ├── src/
│       │   ├── schemas/            # Skema validasi Zod (Pantry, Recipe, Shop)
│       │   ├── constants/          # Daftar kategori, lokasi, & faktor konversi unit
│       │   └── index.ts
│       └── package.json
│
├── .env.example
├── bun.lockb
├── package.json                    # Konfigurasi Bun Workspaces
└── tsconfig.base.json
```

---

## 3. Dependensi Proyek (Bun)

### 3.1 Root `package.json` (Workspaces)
```json
{
  "name": "dapur-pintar-monorepo",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "bun run --parallel --filter '*' dev",
    "build": "bun run --filter '*' build",
    "db:generate": "bun run --filter api db:generate",
    "db:migrate": "bun run --filter api db:migrate",
    "db:seed": "bun run --filter api db:seed"
  }
}
```

### 3.2 Instalasi Dependensi via Bun CLI
* **Shared Package (`packages/shared`):**
  ```bash
  bun add zod
  ```
* **Backend API (`apps/api`):**
  ```bash
  bun add hono @hono/zod-validator drizzle-orm postgres better-auth
  bun add -d drizzle-kit @types/bun
  ```
* **Frontend Web (`apps/web`):**
  ```bash
  bun add react react-dom @tanstack/react-router @tanstack/react-query zustand lucide-react clsx tailwind-merge
  bun add -d vite @vitejs/plugin-react tailwindcss @tailwindcss/vite @types/react @types/react-dom
  ```

---

## 4. Skema Database & Entity Relationship Diagram (ERD)

Skema database dirancang mendukung fitur **Multi-User / Household** (satu dapur dapat dikelola bersama oleh anggota keluarga).

### 4.1 Diagram Relasi Entitas (Mermaid ERD)
```mermaid
erDiagram
    USERS ||--o{ HOUSEHOLD_MEMBERS : belongs_to
    HOUSEHOLDS ||--o{ HOUSEHOLD_MEMBERS : has
    HOUSEHOLDS ||--o{ PANTRY_ITEMS : stores
    HOUSEHOLDS ||--o{ SHOPPING_ITEMS : maintains
    HOUSEHOLDS ||--o{ COOKING_LOGS : records
    
    INGREDIENTS_MASTER ||--o{ PANTRY_ITEMS : standardizes
    INGREDIENTS_MASTER ||--o{ RECIPE_INGREDIENTS : used_in
    RECIPES ||--|{ RECIPE_INGREDIENTS : requires
    RECIPES ||--o{ COOKING_LOGS : cooked_in

    USERS {
        uuid id PK
        string email UK
        string name
        timestamp created_at
    }

    HOUSEHOLDS {
        uuid id PK
        string name
        string invite_code UK
        timestamp created_at
    }

    PANTRY_ITEMS {
        uuid id PK
        uuid household_id FK
        uuid ingredient_id FK "Nullable untuk bahan kustom"
        string custom_name
        string category
        string storage_location
        decimal quantity
        string unit
        decimal min_threshold
        date expiry_date
        timestamp updated_at
    }

    RECIPES {
        uuid id PK
        string title
        string category
        int prep_time_mins
        string difficulty
        jsonb steps
        string image_url
    }

    RECIPE_INGREDIENTS {
        uuid id PK
        uuid recipe_id FK
        uuid ingredient_id FK
        decimal required_qty
        string unit
        boolean is_optional
    }

    SHOPPING_ITEMS {
        uuid id PK
        uuid household_id FK
        string item_name
        decimal quantity
        string unit
        boolean is_checked
        string source "MANUAL | LOW_STOCK | RECIPE"
    }
```

### 4.2 Penjelasan Tabel Kunci
1. **`ingredients_master`:** Tabel kamus bahan standar (misal: *Telur Ayam*, *Bawang Merah*, *Dada Ayam*) beserta satuan dasar dan rasio konversinya (misal: $1\text{ kg} = 1000\text{ gram}$). Ini mencegah masalah ketidakcocokan teks (*typo*) saat mencocokkan stok dengan resep.
2. **`pantry_items`:** Menyimpan inventaris riil milik rumah tangga. Menggunakan tipe data `DECIMAL(10, 2)` untuk `quantity` agar akurat saat pengurangan pecahan (misal: $0.5\text{ ikat}$ atau $0.25\text{ kg}$).
3. **`cooking_logs`:** Mencatat riwayat masakan yang telah dieksekusi pengguna untuk keperluan analitik nutrisi, pengeluaran, dan rekomendasi menu favorit di masa depan.

---

## 5. Flowchart Sistem & Alur Logika Utama

### 5.1 Alur Pencocokan Resep & Pemotongan Stok Otomatis (*Cook & Auto-Deduct*)
Diagram berikut menjelaskan proses transaksi saat pengguna membuka tab **Ide Masakan** hingga menekan tombol **Masak Sekarang**.

```mermaid
flowchart TD
    A([Pengguna Membuka Tab Ide Masakan]) --> B[Fetch Data Pantry Aktif qty > 0]
    B --> C[Fetch Database Resep & Komposisi Bahan]
    C --> D{Loop Setiap Resep}
    
    D --> E[Bandingkan Bahan Resep vs Stok Pantry]
    E --> F[Konversi Satuan jika berbeda misal: kg ke gram]
    F --> G[Hitung Persentase Kecocokan Bahan]
    G --> D
    
    D -- Selesai Semua Resep --> H[Urutkan Resep: Match % Tertinggi ke Terendah]
    H --> I[Tampilkan Daftar Resep ke UI]
    
    I --> J{Pengguna Klik 'Masak Sekarang'?}
    J -- Tidak --> K([Selesai / Lihat Resep Lain])
    J -- Ya --> L[Mulai Database Transaction]
    
    L --> M[Kurangi Quantity Bahan di Tabel pantry_items]
    M --> N[Catat Riwayat di Tabel cooking_logs]
    N --> O{Cek Apakah Ada Stok <= min_threshold?}
    
    O -- Ya --> P[Tawarkan / Otomatis Tambah ke shopping_items]
    O -- Tidak --> Q[Commit Transaction]
    P --> Q
    
    Q --> R[Invalidate Cache & Update UI Real-time]
    R --> S([Tampilkan Notifikasi Sukses Memasak])
```

### 5.2 Alur Konversi Satuan (*Unit Normalization Engine*)
Untuk menangani perbedaan satuan antara stok dapur dan resep (contoh: stok disimpan dalam `kg`, sementara resep meminta dalam `gram`), lapisan `matcher.service.ts` menerapkan normalisasi satuan ke **Base Unit**:

$$\text{Base Quantity} = \text{Input Quantity} \times \text{Conversion Factor}$$

| Grup Satuan | Base Unit | Faktor Konversi |
| :--- | :--- | :--- |
| **Massa (Berat)** | `gram` | `gram`: $1$, `kg`: $1000$, `ons`: $100$ |
| **Volume (Cair)** | `ml` | `ml`: $1$, `liter`: $1000$, `sdm`: $15$, `sdt`: $5$ |
| **Satuan Utuh** | `pcs` | `butir`: $1$, `buah`: $1$, `siung`: $1$, `ikat`: $1$, `bungkus`: $1$ |

---

## 6. Keamanan & Strategi Deployment

* **Validasi Input Berlapis:** Setiap *request* API divalidasi menggunakan `@hono/zod-validator` sebelum menyentuh logika bisnis maupun *database*.
* **Row-Level Authorization:** Setiap *query* pada `pantry_items` dan `shopping_items` wajib menyertakan filter `WHERE household_id = :currentUserHouseholdId` untuk menjamin isolasi data antar keluarga.
* **Deployment Target:**
  * **Backend & Database:** Dapat di-*deploy* menggunakan container Docker tunggal berbasis image `oven/bun:1-alpine` di platform seperti **Railway**, **Fly.io**, atau **VPS**, terhubung ke **Neon** atau **Supabase** (Managed PostgreSQL).
  * **Frontend:** Di-*build* menjadi aset statis (`bun run build`) dan di-*deploy* ke **Cloudflare Pages** atau **Vercel** untuk latensi CDN terendah.