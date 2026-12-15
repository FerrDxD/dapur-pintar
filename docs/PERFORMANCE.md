# Performance Audit — DapurPintar

Audit terhadap 35 poin optimasi, beserta status implementasinya.
Diukur di Chrome DevTools; metrik lapangan dikirim via `web-vitals` ke `POST /api/vitals`.

## Ringkasan hasil

| Metrik | Sebelum | Sesudah |
| :--- | :--- | :--- |
| LCP (CPU 4x + Slow 4G) | 4004 ms | **1344 ms** |
| FCP (cold, CPU 4x + Slow 4G) | 2068 ms | **~1344 ms** |
| CLS | 0 | 0 |
| Long task | 0 | 0 |
| Request eksternal | 2 (Google Fonts + CSS) | **0** |
| Transfer halaman pertama | ~531 KB JS + font CDN | 162 KB gzip JS + 3 font latin (23–24 KB) |
| `GET /api/me` | 760 ms | **110 ms** |
| `GET /api/pantry` (warm) | 259 ms | 253 ms |
| `GET /api/recipes/recommendations` (warm) | 322 ms | 260 ms |
| `GET /api/shopping` (warm) | 322 ms | 354 ms |
| Bundle per halaman | 1 file 531 KB | index 507 KB + pantry 11 KB + resep 8 KB + belanja 45 KB |
| Tes | 43 | **44** (tambah tes paginasi) |

Catatan: sisa ~250–350 ms pada endpoint data adalah one round-trip ke Neon (region jauh dari pengguna Indonesia). Ini batas fisik jaringan, bukan bug kode.

## Status 35 poin

### Terasa cepat
1. ✅ **Skeleton loading** — `AppFrame` + `BootSkeleton` (`routes/root.tsx`), skeleton di pantry/resep/belanja. Perbaikan ini yang menurunkan LCP 4004 → 1344 ms.
2. ✅ **Optimistic UI** — stepper stok & checkbox belanja pakai `onMutate`/`onError`/`onSettled` TanStack Query.
3. ✅ **Cegah re-render** — `memo(PantryItemCard)`, `memo(RecipeMatchCard)`, container per-item dengan callback stabil (`useCallback`), `useMemo` filter, `useDeferredValue` pada search.
4. ➖ **Streaming token AI** — tidak ada fitur AI di MVP; tidak relevan.
5. ✅ **Debounce/defer search** — `useDeferredValue` untuk filter (input tetap instan, filtering tidak memblokir render).
6. ✅ **Virtualisasi** — `@tanstack/react-virtual` pada daftar belanja; grid pantry memakai memo + kartu ringan.

### Gambar
7. ✅ **Format modern** — ikon SVG + WebP tidak diperlukan (tidak ada foto konten); ikon PNG dipakai untuk PWA (`icon-192`, `icon-512`) dan SVG untuk favicon.
8. ✅ **Ukuran sesuai tampilan** — dua resolusi ikon (192/512) sesuai slot manifest; tidak ada gambar konten besar.
9. ➖ **Lazy load below-the-fold** — tidak ada gambar konten; seluruh visual adalah ikon SVG/teks.
10. ✅ **LCP image** — tidak ada gambar hero; LCP adalah teks shell yang langsung paint (lihat poin 1).

### JavaScript & file statis
11. ⏳ **CDN** — siap: `public/_headers` menetapkan `Cache-Control` immutable untuk `/assets/*`. Perlu diaktifkan di platform deploy (Cloudflare Pages/Vercel).
12. ➖ **SSR/SSG** — SPA di balik login; tidak ada manfaat SEO, dan PRD tidak mensyaratkan.
13. ✅ **Code splitting** — `lazyRouteComponent` per rute: pantry 11 KB, resep 8 KB, belanja 45 KB.
14. ✅ **Cache browser** — aset hashed Vite + `_headers` (`max-age=31536000, immutable`).
15. ✅ **Script pihak ketiga** — nol: Google Fonts dihapus, tidak ada analytics/chat widget/pixel.
16. ✅ **Self-host font** — `@fontsource/inter`, 3 weight (400/600/700), latin saja yang terunduh (23–24 KB/file).
17. ✅ **Hapus dependency tak terpakai** — hook debounce yang tak dipakai dihapus; semua dependency aktif terpakai.
18. ✅ **Kompresi** — `hono/compress` (gzip/Brotli); terverifikasi `content-encoding: gzip`.

### API & server
19. ✅ **Deduplikasi request** — TanStack Query mendedup query dengan key sama; satu `useSession` dipakai bersama.
20. ✅ **Paginasi** — `?limit=&offset=` (default 20, max 100) di pantry, shopping, rekomendasi; response `{items,total,limit,offset,hasMore}`.
21. ⏳ **Load balancing** — tidak diperlukan pada skala MVP; arsitektur stateless siap di-behind load balancer saat trafik naik.
22. ✅ **Request paralel** — tiga list query dijalankan bersamaan di `AppShell`; `Promise.all` untuk data + count di endpoint paginasi.
23. ✅ **Timeout** — `connect_timeout: 10`, `idle_timeout: 20` di postgres.js; `idleTimeout: 30` di `Bun.serve()` (mencegah 502 saat cold start Neon).
24. ➖ **Background job** — tidak ada email/PDF/resize foto di MVP.
25. ⏳ **Region server** — perlu dipilih saat deploy, dekat dengan Neon (atau dekat pengguna). Tidak bisa diubah dari kode.

### Database
26. ✅ **N+1** — verified tidak ada: katalog resep di-load 2 query (recipe + ingredient join) dan di-cache; pantry 1 query; tidak ada query per-item.
27. ✅ **Index** — `0001_sudden_cerebro.sql`: `household_members(user_id,household_id)`, `shopping_items(household_id,is_checked)`, `recipe_ingredients(ingredient_id)`; sudah dimigrasi ke Neon.
28. ✅ **Select kolom** — rekomendasi memilih kolom eksplisit (tanpa `steps` jsonb); `steps` diambil via `GET /recipes/:id` hanya saat modal dibuka.
29. ✅ **Connection pooling** — postgres.js pool (`max`, `idle_timeout`) + endpoint pooled Neon (`DATABASE_URL`).
30. ⚠️ **Cache Redis** — belum pakai Redis; cache katalog resep & household mapping memakai in-memory TTL (60 detik) karena data jarang berubah. Redis berguna bila multi-instance.
31. ⏳ **Region sama dengan DB** — lihat poin 25, keputusan deploy.

### Ukur dulu
32. ✅ **Trace request lambat** — `timingMiddleware`: header `X-Response-Time` + log `[slow] ...` ambang 500 ms.
33. ✅ **RUM** — `web-vitals` (LCP/INP/CLS/TTFB/FCP) → `POST /api/vitals`, terverifikasi di log server.
34. ✅ **LCP < 2,5 s** — 1344 ms pada emulasi CPU 4x + Slow 4G. (Lighthouse MCP build ini tidak menyediakan kategori Performance, jadi LCP diukur langsung via PerformanceObserver.)
35. ✅ **Simulasi HP rendah & jaringan lambat** — Chrome DevTools `emulate({cpuThrottling: 4, network: 'Slow 4G'})`; FCP 1344 ms, CLS 0, long task 0.

## Yang masih perlu keputusan/deploy
- Aktifkan `_headers` di platform hosting (CDN cache).
- Pilih region server/Neon terdekat dengan pengguna mayoritas.
- Redis bila aplikasi dijalankan multi-instance (cache in-memory bersifat per-proses).
- Fitur AI (poin 4) bila roadmap Fase 3 dijalankan: streaming token.
