# Product Requirements Document (PRD): DapurPintar

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Produk** | DapurPintar |
| **Versi Dokumen** | 1.0 (MVP) |
| **Status** | Draft / Ready for Review |
| **Target Rilis** | Q1 2027 |

---

## 1. Ringkasan Eksekutif & Latar Belakang
### 1.1 Masalah (Problem Statement)
Banyak rumah tangga menghadapi dua masalah utama dalam pengelolaan dapur sehari-hari:
1. **Food Waste (Pemborosan Makanan):** Bahan makanan di kulkas atau lemari sering terlupakan hingga melewati tanggal kedaluwarsa karena kurangnya pencatatan yang rapi.
2. **Kebingungan Menentukan Menu (Decision Fatigue):** Pengguna sering kesulitan memutuskan menu masakan yang bisa dibuat dari sisa bahan yang tersedia di dapur, sehingga berujung pada pembelian makanan di luar atau belanja bahan yang sebenarnya sudah ada.

### 1.2 Solusi & Visi Produk
**DapurPintar** adalah aplikasi asisten manajemen inventaris dapur dan perencana masakan (*pantry & meal planner*). Aplikasi ini membantu pengguna melacak stok bahan makanan beserta tanggal kedaluwarsanya, memberikan rekomendasi resep otomatis berdasarkan ketersediaan bahan, serta mengotomatisasi daftar belanja.

---

## 2. Target Pengguna (User Personas)
1. **Pekerja Sibuk / Anak Kos (20–30 tahun):** Membutuhkan rekomendasi masakan cepat dan praktis dari sisa bahan yang ada agar lebih hemat pengeluaran.
2. **Ibu Rumah Tangga / Pengelola Dapur Keluarga (28–45 tahun):** Membutuhkan pelacakan stok bahan secara detail (lokasi penyimpanan, batas minimum stok, dan kedaluwarsa) untuk meminimalisir pemborosan belanja bulanan/mingguan.

---

## 3. Tujuan & Metrik Keberhasilan (Success Metrics)
* **Adopsi Fitur Utama:** Minimal 70% pengguna aktif menambahkan minimal 5 bahan ke dalam inventaris pada 3 hari pertama.
* **Tingkat Konversi Memasak:** Minimal 40% pengguna menggunakan fitur *"Masak Sekarang"* (pemotongan stok otomatis) minimal 2 kali dalam seminggu.
* **Retensi Pengguna:** Tingkat retensi minggu ke-4 (W4 Retention) mencapai >35%.

---

## 4. Fitur Utama & Persyaratan Fungsional (MVP)

### 4.1 Manajemen Inventaris Dapur (Smart Pantry)
* **Input Bahan (CRUD):** Pengguna dapat menambah, mengubah, dan menghapus item bahan makanan dengan atribut:
  * Nama Bahan (Wajib)
  * Kategori (Sayur & Buah, Protein, Karbohidrat, Bumbu & Saus, Susu & Olahan, Lainnya)
  * Lokasi Penyimpanan (Kulkas, Freezer, Rak Dapur)
  * Kuantitas & Satuan (butir, gram, kg, siung, buah, ikat, ml, liter, sdm, bungkus)
  * Batas Minimum Stok (*Low Stock Threshold*)
  * Tanggal Kedaluwarsa (*Expiry Date* - Opsional)
* **Penyesuaian Cepat (*Quick Adjust*):** Tombol `+` dan `-` langsung pada kartu bahan untuk memperbarui sisa stok tanpa harus membuka formulir edit.
* **Pencarian & Filter:** Filter berdasarkan kategori penyimpanan dan pencarian kata kunci secara *real-time*.

### 4.2 Sistem Peringatan Dini (Early Warning System)
* **Indikator Stok Menipis:** Penanda visual otomatis jika kuantitas bahan $\le$ batas minimum yang ditentukan.
* **Indikator Kedaluwarsa:** Penanda visual (*badge*) untuk bahan yang akan kedaluwarsa dalam $\le 3$ hari atau sudah kedaluwarsa.

### 4.3 Mesin Rekomendasi Resep Otomatis (Recipe Matcher)
* **Algoritma Pencocokan:** Sistem membandingkan daftar bahan aktif di dapur (kuantitas $> 0$) dengan basis data resep, lalu menghitung persentase kecocokan:
  $$\text{Persentase Kecocokan} = \left( \frac{\text{Jumlah Bahan Tersedia}}{\text{Total Bahan Resep}} \right) \times 100\%$$
* **Pengurutan & Filter:** Resep diurutkan dari persentase kecocokan tertinggi. Tersedia filter khusus untuk menampilkan resep yang 100% siap masak.
* **Eksekusi Memasak (*Auto-Deduct Stock*):** Saat pengguna menekan tombol **"Masak Sekarang"** pada detail resep, sistem secara otomatis mengurangi kuantitas bahan di inventaris sesuai takaran resep.

### 4.4 Daftar Belanja Pintar (Smart Shopping List)
* **Sinkronisasi Otomatis:** Satu klik untuk menarik semua bahan yang berstatus *Stok Menipis* atau *Habis* ke dalam daftar belanja.
* **Integrasi Resep:** Pengguna dapat memasukkan bahan yang kurang dari suatu resep langsung ke daftar belanja.
* **Checklist & Input Manual:** Pengguna dapat mencentang item yang sudah dibeli, menghapus item yang selesai, atau menambahkan item belanja secara manual.

---

## 5. User Stories (Alur Pengguna)

| ID | Sebagai... | Saya ingin... | Agar saya bisa... |
| :--- | :--- | :--- | :--- |
| **US-01** | Pengguna | Mencatat bahan makanan beserta tanggal kedaluwarsanya | Menghindari makanan terbuang sia-sia karena busuk. |
| **US-02** | Pengguna | Melihat resep yang cocok dengan isi kulkas saya saat ini | Langsung memasak tanpa harus bingung memikirkan ide menu. |
| **US-03** | Pengguna | Stok bahan berkurang otomatis setelah saya selesai memasak | Tidak perlu repot menghitung ulang sisa bahan secara manual. |
| **US-04** | Pengguna | Menarik bahan yang hampir habis ke daftar belanja | Memastikan tidak ada kebutuhan dapur yang terlewat saat belanja. |

---

## 6. Persyaratan Non-Fungsional (Non-Functional Requirements)
* **Performa:** Waktu muat awal aplikasi $< 1.5$ detik; pencarian dan kalkulasi resep berjalan instan (*client-side* $< 100\text{ ms}$).
* **Penyimpanan Data (MVP):** Menggunakan `localStorage` browser agar data tetap tersimpan secara offline tanpa memerlukan registrasi akun di tahap awal.
* **Responsivitas (Mobile-First):** Antarmuka harus optimal diakses melalui layar *smartphone* (saat pengguna berdiri di depan kulkas atau berbelanja di pasar/supermarket) maupun *desktop*.

---

## 7. Roadmap Pengembangan (Future Releases)
* **Fase 2 (Cloud & Kolaborasi):** Autentikasi akun dan sinkronisasi *real-time* antar anggota keluarga (misal: suami dan istri berbagi daftar stok dan daftar belanja yang sama).
* **Fase 3 (AI & Pemindaian):**
  * *Receipt Scanner (OCR):* Foto struk belanja supermarket untuk memasukkan puluhan bahan ke inventaris secara otomatis.
  * *AI Recipe Generator:* Integrasi LLM untuk membuat resep kustom dari kombinasi bahan sisa yang tidak biasa.
* **Fase 4 (Notifikasi):** *Push notification* harian untuk mengingatkan bahan yang akan kedaluwarsa dalam 24 jam.