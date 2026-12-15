# DapurPintar

Asisten manajemen stok dapur, rekomendasi resep dari bahan yang tersedia, dan daftar belanja pintar.

## Stack

- **Runtime & package manager:** Bun (workspaces monorepo)
- **API:** Hono + Drizzle ORM + PostgreSQL (Neon) + Better-Auth
- **Web:** React 19 + Vite + Tailwind CSS v4 + TanStack Router & Query (PWA)
- **Shared:** skema Zod, konstanta domain, dan mesin pencocokan resep (`packages/shared`)

## Struktur

```text
apps/api        Backend Hono (REST + RPC types)
apps/web        Frontend React (PWA)
packages/shared Kontrak bersama (Zod, konstanta, matching)
docs/           PRD, ARCHITECTURE, DESIGN, MILESTONES
```

## Menjalankan

```bash
bun install
cp .env.example .env      # isi DATABASE_URL (atau pakai `neon init` + `neon deploy`)
bun run db:migrate
bun run db:seed
bun run dev              # API :3000 + Web :5173
```

## Perintah

| Perintah | Fungsi |
| :--- | :--- |
| `bun run dev` | Jalankan API dan Web paralel |
| `bun run test` | Unit + integration test (butuh `DATABASE_URL`) |
| `bun run typecheck` | Cek tipe seluruh workspace |
| `bun run build` | Build API dan Web |
| `bun run db:generate` / `db:migrate` / `db:seed` | Kelola database |

## Milestone

Lihat `docs/MILESTONES.md` - seluruh milestone M1-M6 selesai.
