# Security Audit — DapurPintar

Audit keamanan source-first terhadap commit `efd03e5` (worktree bersih), 16 Des 2026.
Dijalankan dengan profil **`quick`** (partial pass): 1 hunter wave, 1 final coverage critic,
1 verifikator independen per kandidat, plus verifikasi record final. Artefak lengkap:

- `C:\Users\Hype GLK\security-audit-skill\dapur-pintar\run-1\` (`findings.json`, `coverage-ledger.json`, `REPORT.md`, dll.)
- `threat-model/2026-12-16-quick\` (bukti & model threat modeling)

**Ringkasan:** 1 temuan confirmed (prioritas tertinggi), 1 lead yang perlu validasi,
1 kandidat ditolak, 5 unit covered, 2 unit deferred. Tidak ada temuan critical.

## Status perbaikan

| Temuan | Status | Commit |
| :--- | :--- | :--- |
| Revoke session bypass via cookie cache | **Ditutup** — `getSession` kini memakai `disableCookieCache` + `disableRefresh`; test replay pasca-logout ditambahkan | `ab9e847` |
| Log injection `/api/vitals` | **Ditutup** — `path` divalidasi regex (tolak newline/ANSI) dan logging diubah ke JSON terstruktur; 3 test ditambahkan | see commit below |
| `delta` stepper tanpa batas atas | **Ditutup** — dibatasi ±99.999.999,99 | see commit below |

---

## 1. URGENT — Temuan terkonfirmasi

### 1.1 Sesi yang sudah di-revoke masih bisa dipakai via cookie-cache (confirmed, `medium`; impact `high`)

**Fingerprint:** `session-cookiecache-revocation-not-enforced`

**Siapa terkena:** pengguna yang cookie session-nya pernah tersalin (browser bersama,
log/proxy, XSS sebelumnya), lalu melakukan logout / session di-revoke. Penyerang
memakai salinan cookie itu untuk mengakses data household korban.

**Akar masalah:** `apps/api/src/lib/auth.ts:23-29` mengaktifkan
`session.cookieCache` dengan `maxAge = 300` detik, dengan komentar eksplisit bahwa
`getSession` divalidasi dari cookie tanpa lookup tabel sesi.
`apps/api/src/middlewares/auth.ts:19-33` memanggil `getSession` sekali lalu hanya
menolak jika `session === null`. Pada `better-auth@1.7.30` yang terpasang
(`dist/api/routes/session.mjs:93-96`, `dist/cookies/index.mjs:99-167`), cookie-cache
yang valid dikembalikan langsung **tanpa** `internalAdapter.findSession`; hanya
tanda tangan HMAC dan `expiresAt` di dalam payload yang diperiksa. `signOut`
(`dist/api/routes/sign-out.mjs:49-54`) menghapus baris sesi di DB dan cookie di
browser yang melakukan logout, tetapi salinan cookie yang sudah dimiliki penyerang
tidak terpengaruh. `requireAuth` lalu mengambil `userId` dari cookie dan menyuntikkan
`householdId`, sehingga endpoint seperti `GET /api/pantry` mengembalikan data korban.

**Prasyarat penting:** penyerang harus lebih dulu memiliki salinan cookie bertanda
tangan — ini bukan pemalsian cookie oleh pengguna anonim. Jika prasyarat terpenuhi,
akses berlangsung sampai cache kedaluwarsa, dan dapat diperpanjang oleh jalur refresh
selama `expiresAt` sesi asli masih di masa depan.

**Perbaikan terkecil (di `apps/api/src/middlewares/auth.ts`):**
```ts
const session = await getAuth().api.getSession({
  headers: c.req.raw.headers,
  query: { disableCookieCache: true, disableRefresh: true },
});
```
Ini memaksa pembacaan tabel sesi yang otoritatif (pola `sensitiveSessionMiddleware`
yang sudah disediakan pustaka). Tambahkan denylist token yang dicentang di
`requireAuth`, dan/atau ikat `cookieCache.version` ke epoch revokasi. Turunkan
`maxAge` sebagai defense in depth.

**Regresi test:** hapus baris sesi, replay cookie yang tersimpan, pastikan `/api/me`
dan `/api/pantry` mengembalikan 401.

**Bukti:** `apps/api/src/lib/auth.ts:23-29`, `apps/api/src/middlewares/auth.ts:19-41`,
`apps/api/src/routes/pantry.route.ts:88`, `node_modules/.bun/better-auth@1.7.30*/node_modules/better-auth/dist/api/routes/session.mjs:50,93,155`,
`dist/cookies/index.mjs:99,157`, `dist/api/routes/sign-out.mjs:49-54`.

---

## 2. PERLU VALIDASI — lead prioritas berikutnya (bukan temuan terkonfirmasi)

### 2.1 Log injection pada `/api/vitals` (CWE-117)

**Fingerprint:** `rum-metrics-entry|log-injection|path->console.log|efd03e5`

`apps/api/src/routes/metrics.route.ts:6` menerima `path: z.string().max(200)` tanpa
filter karakter kontrol; baris 32 menginterpolasikannya mentah ke `console.log`.
Endpoint ini hanya memakai `sessionMiddleware`, jadi request anonim bisa mengirim
`\n` / ANSI escape untuk memalsukan baris log. Jalur source sudah terverifikasi,
tetapi **tidak ada consumer log/alerting yang terlihat di source**, sehingga dampak
lintas-prinsipal belum terbukti → `needs_validation`, bukan confirmed.

**Yang perlu diperiksa pemilik:** konfigurasi pipeline log produksi (stdout shipper,
alerting) apakah baris palsu sampai ke sistem bersama. Uji lokal: POST satu payload
ber-newline ke instance lokal dan lihat stdout (jangan ke deployment).

**Perbaikan yang disarankan:** validasi `path` dengan regex aman
(`/^\/[A-Za-z0-9\/_.-]*$/`) atau buang `[\x00-\x1F\x7F]`, dan pakai logging
terstruktur (field JSON) daripada interpolasi string.

---

## 3. DITOLAK — bukan temuan

### 3.1 Cache household dianggap bisa memberi otorisasi usang — ditolak verifikator

**Fingerprint:** `household-cache-stale-authorization-on-membership-change`

`household-cache.ts` memang TTL-only (60 detik) tanpa `invalidate`, dan `requireAuth`
melewati query DB saat cache hit. Namun syarat utamanya tidak ada: tidak ada jalur
yang mengubah keanggotaan household sementara sesi tetap hidup. `householdMembers`
hanya ditulis saat sign-up, `inviteCode` tidak pernah ditebus, tidak ada plugin
admin, `delete-user` dinonaktifkan di konfigurasi dan tetap menghapus semua sesi,
dan `update-user` hanya menulis kolom tabel `users`. Kandidat ditolak; tetap
dicatat sebagai hardening (tambahkan invalidate bila fitur join/leave dibuat).

---

## 4. Catatan hardening (bukan temuan)

- `PantryItemAdjustSchema.delta` tidak punya batas atas seperti helper `decimal`;
  delta ekstrem bisa memicu error numerik DB (500). `GREATEST(..., 0)` sudah
  mencegah stok negatif. Tambahkan `.max(99_999_999.99)`.
- `household_members.role` (`OWNER`/`MEMBER`) tidak pernah dipakai; bila operasi
  khusus owner ditambahkan, enzahkan role di operasi itu, bukan di filter tenant.
- Belum ada CSP/COOP/CORP; tidak ada DOM sink aktif hari ini, tetapi ini
  pertahanan berlapis yang baik di host deploy.
- Dependensi memakai rentang caret (`^`); lockfile sudah ada, tapi pin eksak
  meningkatkan reprodusibilitas supply-chain.
- `POST /api/vitals` sengaja tanpa `requireAuth`; jangan pernah menambahkan data
  tenant ke handler ini.

---

## 5. Cakupan & batas audit

- **Covered (5):** client/browser boundary, obvious exposures, pantry tenant isolation,
  recipe/shopping tenant isolation + cook transaction, RPC validation/pagination.
- **Candidate (3):** auth session boundary, household cache, vitals metrics (semua
  sudah melalui verifikasi independen).
- **Deferred (2, `quick_profile_final_critic`):** inventaris endpoint default
  Better-Auth di `/api/auth/*`; policy DB migrasi/RLS & jalur kredensial migrasi.
- **Execution boundary:** tidak ada sandbox dengan env kosong, network tertutup,
  target read-only, dan batas resource eksplisit — kode target **tidak dijalankan**.
  Semua klaim berasal dari review source (termasuk source dependency yang terpasang).
- **Validator skill** (`validate-findings.cjs`, `validate-coverage-ledger.cjs`) tidak
  bisa berjalan di Windows karena perlindungan input no-follow/nonblocking tidak
  tersedia; penggantinya adalah pengecekan parse JSON dan konsistensi manual.
- Profil `quick` = partial pass; deep challenge dan method terpisah tidak dijalankan.

---

## 6. Ringkasan threat model

`threat-model/2026-12-16-quick/` — mode **quick**, `status: partial`, revisi `r2`
(dari `selection.json` `r1`). Arsitektur utama `quick/multi-tenant-saas`, sekunder
`quick/web` dan `quick/api`. Lensa STRIDE dipakai sebagai coverage lens dengan
`method_ref: null`, bukan method yang dijalankan terpisah.

Skenario paling bermakna:

- **T-001** (`evidenced_weakness`, confidence high) — replay cookie sesi yang sudah
  di-revoke menghasilkan data household; sama dengan temuan confirmed di atas.
- **T-002** (`design_hypothesis`, low) — isolasi query lintas household; bukti
  protektif: semua query pantry/shopping/cook memakai `householdId` dari konteks dan
  ada test cross-tenant. Tidak ada RLS DB, dan tidak ada uji runtime.
- **T-003** (`design_hypothesis`, low) — cook concurrently / replay; transaksi
  + `FOR UPDATE` adalah counterevidence, tapi belum diuji konkurensi.
- **T-004** (`design_hypothesis`, low) — log injection via `/api/vitals`.

4 treatment semuanya **`proposed`** (belum diimplementasi/disetujui), 4 verification
berstatus **`not_run`**, 4 risiko **`unrated`** (rubric null). Artefak:
`SYSTEM_UNDER_REVIEW.md`, `selection.json/.md`, `quick-report.json`, `report.md`.
Celah terbuka G1–G11 + GP-G12 (tidak ada CI/deploy manifest, `.env.local` tidak
dibaca sesuai aturan, tidak ada uji runtime, RLS tidak terlihat, dll.).

Analisis quick **tidak** melakukan deep stage, challenge, method terpisah, penilaian
risiko, eksekusi verifikasi, atau klaim assurance/production-ready.
