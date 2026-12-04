---
title: "Laporan Singkat Classroom Case Study: Digitalisasi Satu Halaman Dokumen Budaya dengan OCR"
subtitle: "Teknologi dan Digitalisasi Budaya"
author: "Syukrillah · NIM 262011040 · Kelas B.026"
date: "Desember 2026"
lang: id
mainfont: "TeX Gyre Termes"
fontsize: 12pt
linestretch: 1.5
geometry: margin=3cm
header-includes:
  - \usepackage{float}
  - \floatplacement{figure}{H}
---

# 1. Dokumen dan tujuan

**Dokumen:** Wayan Geriya (1980), *Sistem Kesatuan Hidup Setempat Daerah Bali*, Direktorat Jenderal Kebudayaan,
Denpasar. Saya memakai halaman PDF 18 (halaman buku 8). Lisensinya *public domain* dan scannya diambil dari
Wikimedia Commons / id.wikisource dengan resolusi 1920 × 2947 px.

Halaman ini memenuhi kriteria tugas: teksnya terbaca, tetapi ada beberapa tantangan.

- Ada **tabel bergaris** berisi tanda `+`/`-`.
- Ada **istilah adat Bali** bercetak miring: *perbekel, bendesa adat, kelian banjar, pekaseh*.
- Ada **kata yang terpenggal** di akhir baris.
- Ada **huruf yang tintanya pudar**.
- Ada **bintik noda** di sekitar teks.

**Alat:** Tesseract 5.5 (bahasa `ind` + `eng`), OpenCV 4.13, dan Python (`pytesseract`, `jiwer`). Seluruh proses
berjalan secara lokal, tanpa layanan OCR online, sesuai prinsip etika di materi. Langkah lengkap dan kodenya ada di
notebook `CaseStudy_OCR_Halaman_Bali.ipynb`.

**Ground truth.** Teks acuan saya ambil dari teks Wikisource yang berstatus *tervalidasi*, lalu saya cocokkan ulang
dengan citra. Ternyata teks itu masih memuat empat salah OCR: `infonnan`, `dalain` (dua kali), dan `di dasarkan`.
Keempatnya saya perbaiki sebelum dipakai untuk menghitung metrik.

# 2. Langkah kerja

1. **File master dan diagnosis.** File master tidak diubah sama sekali; sidik jari SHA-256-nya dicek di awal dan di
   akhir. Hasil diagnosis: kemiringan 0°, tinggi kata ±37 px (cukup untuk OCR), 16 bintik noda terisolasi,
   4 garis tabel, dan 5 kata ber-*confidence* rendah.
2. **Pre-processing secukupnya.**
   - Deskew dilewati karena kemiringannya 0°.
   - Bintik noda dihapus hanya jika ukurannya ≤ 30 px *dan* letaknya lebih dari 15 px dari huruf. Akibatnya titik,
     koma, dan tanda `-` tidak tersentuh. Hanya 45 piksel (0,001%) yang berubah.
   - Crop dibatasi pada area konten. Hasilnya diverifikasi: jumlah komponen teks tetap 1031 dan tidak ada teks di
     luar area crop.
   - Beberapa varian kontras dan binarisasi **diuji dengan angka** sebelum diputuskan dipakai atau tidak.
3. **Zonasi tata letak.** Halaman dibagi menjadi zona teks, zona tabel (dideteksi dari garis horizontal), dan zona
   nomor halaman.
4. **OCR.**
   - Zona teks memakai psm 3, `ind+eng`.
   - Kolom teks tabel memakai psm 6, setelah garis tabel dihapus.
   - Setiap sel simbol di-OCR sendiri (psm 10, *whitelist* `+-`), lalu diverifikasi dengan bentuk geometrinya.
   - Nomor halaman memakai OCR khusus digit.
5. **Koreksi.** Kata ber-*confidence* < 60 diperiksa manual terhadap citra. Aturan semi-otomatis dipakai untuk spasi
   dan header tabel, dan kamus istilah lokal Bali dipakai untuk cek *exact match*. Semua koreksi dicatat di log.
6. **Post-processing enam tahap:** cleaning → koreksi → normalisasi → strukturisasi → verifikasi → ekspor.
   - Normalisasi menggabungkan kata yang terpenggal di akhir baris, tetapi **kata ulang dikecualikan**
     (*masing - masing* → *masing-masing*, bukan *masingmasing*).
   - **Ejaan asli tidak dimodernkan** (*metoda, obyek, hakekatnya, Analisa*).
   - Hasil diekspor ke Markdown, TXT, JSON metadata, dan PDF *searchable*.

# 3. Masalah, penyebab, koreksi, dan uji ulang

| Masalah | Penyebab | Koreksi | Uji ulang |
|----------------------|------------------------|----------------------------|------------------|
| Semua baris tabel hilang di OCR mentah (`&`, `#t`) | Garis dan kolom tabel; psm 3 membaca tabel sebagai blok gambar | Zona tabel, hapus garis, psm 6 untuk teks, OCR per sel untuk simbol | Sel tabel + header 0 → **41/41** |
| `+` terbaca `#`, `t`, `4` | Simbol tebal tanpa konteks kata | *Whitelist* `+-` per sel, lalu verifikasi bentuk (lebar × tinggi) | **21/21** simbol benar |
| "Tanda +" terbaca **"Tenda #"** | Tinta huruf *a* dan *n* pudar. "tenda" kata yang sah, jadi lolos *spell-check* | *Confidence* 36 → diverifikasi manual (kalimat paralel "Tanda -" di baris berikutnya) | Catatan tabel 1 → **2/2** |
| Kata terpenggal (*diper - gunakan*, *kebuda- yaan*) | Teks rata kanan-kiri | Gabung pemenggalan, kecuali kata ulang | CER 1,12% → **0,00%** |
| Nomor halaman hilang | Angka tunggal dianggap noise oleh psm 3. Crop versi awal juga ikut memotongnya | Crop mempertahankan blok setinggi huruf + zona footer dengan OCR digit | Nomor "**8**" terbaca, blob di luar crop = 0 |
| Bintik noda | Kondisi kertas/scan | Hapus bintik terisolasi ≤ 30 px | 16 bintik hilang, komponen teks tetap |
| Adaptive threshold memperburuk OCR | *Over-processing*: tepi huruf jadi bergerigi | Tidak dipakai | CER 1,38% vs 0,14% |

**Restorasi lokal** pada kata "Tanda" (erosi untuk menebalkan tinta) menaikkan *confidence* dari 50 menjadi 83,
tetapi hasilnya **tetap "Tenda"**. Jadi *confidence* tinggi tidak menjamin benar, dan bagian tinta yang sudah hilang
tidak bisa dipulihkan dari citra. Keputusan akhirnya harus lewat verifikasi manual.

![Zona tabel: garis dihapus, setiap sel simbol di-OCR terpisah (hijau = benar)](output/05_tabel.png){width=100%}

# 4. Hasil akhir

**Evaluasi teks** (CER/WER terhadap ground truth satu halaman: 1695 karakter, 243 kata). Kolom *Istilah* = istilah kunci tepat (dari 8), *Sel tabel* = sel tabel + header tepat (dari 41), *Catatan* = baris "Tanda ±" tepat (dari 2):

| Tahap | CER | WER | Istilah | Sel tabel | Catatan |
|------------------------------------|---------:|---------:|--------:|---------:|---------:|
| 0. OCR mentah halaman penuh | 12,80% | 27,57% | 8/8 | 0/41 | 1/2 |
| 1. Zonasi + OCR tabel per sel | 1,24% | 9,05% | 8/8 | 40/41 | 1/2 |
| 2. Cleaning | 1,24% | 9,05% | 8/8 | 40/41 | 1/2 |
| 3. Koreksi (aturan + manual) | 1,12% | 8,23% | 8/8 | 41/41 | 2/2 |
| 4. Normalisasi | **0,00%** | **0,00%** | 8/8 | 41/41 | 2/2 |

Catatan: angka 0,00% didapat **setelah satu koreksi manual** ("Tenda" → "Tanda") dan normalisasi pemenggalan kata.
Perbedaan spasi tidak dihitung sebagai kesalahan.

**Evaluasi restorasi citra.** Bintik noda turun dari 16 menjadi 0, dan jumlah komponen teks tetap 1031. Jadi tidak
ada informasi yang hilang dan tidak ada yang ditambahkan. Pada zona teks, CER sebelum dan sesudah restorasi sama-sama
0,14%. Artinya, pada scan yang sudah bersih, pre-processing global **tidak diperlukan** untuk akurasi; restorasinya
hanya memberi salinan arsip yang lebih bersih.

**Rubrik** (skala 1–4; bobot untuk tujuan **arsip**, sehingga keutuhan informasi paling penting):

| Aspek | Bobot | Mentah | Akhir | Dasar penilaian hasil akhir |
|--------------------|-------:|-------:|------:|----------------------------------------------|
| Kejelasan citra | 0,15 | 3 | 3 | Bintik dihapus, tetapi huruf pudar tidak bisa dipulihkan |
| Akurasi OCR | 0,25 | 1 | 4 | CER 0,00% (setelah koreksi) |
| Struktur dokumen | 0,15 | 2 | 4 | Tabel 7/7 baris, daftar bernomor 2/2, nomor halaman |
| Keterbacaan | 0,10 | 1 | 4 | WER 0,00%; teks bisa dipakai tanpa melihat gambar |
| Keutuhan informasi | 0,35 | 1 | 4 | 100% istilah, sel tabel, dan catatan tepat |
| **Skor tertimbang** | | **1,45** | **3,85** | |

**Keputusan:** OCR mentah masuk kategori *scan/OCR ulang* (skor 1,45). Hasil akhir **DITERIMA** (skor 3,85 ≥ 3,5).
Semua butir *checklist* QA dan etika lulus: master tidak berubah, ejaan asli dipertahankan, sumber dan lisensi
dicantumkan, dan OCR dijalankan secara lokal.

# 5. Kesimpulan

1. Masalah terbesar halaman ini ada pada **tata letak (tabel)**, bukan pada kualitas huruf. Penanganan per zona
   menurunkan CER dari 12,8% menjadi 1,2%.
2. **Pre-processing harus diuji, bukan diasumsikan.** Pada scan yang bersih, pre-processing tidak menambah akurasi,
   sedangkan adaptive threshold justru merusak.
3. ***Confidence* dan kamus tidak cukup.** Kesalahan yang membentuk kata sah ("Tenda") hanya tertangkap lewat
   verifikasi manual terhadap citra.
4. **Normalisasi harus memahami bahasa.** Kata ulang tidak boleh ikut digabung.
5. **Ground truth pun perlu diverifikasi.** Teks Wikisource yang berstatus "tervalidasi" masih mengandung salah OCR.

**Keterbatasan.** Lapisan teks pada PDF *searchable* berasal langsung dari Tesseract, jadi belum memuat koreksi.
Versi yang sudah terkoreksi ada di file `.md` dan `.txt`. Selain itu, hasil ini berlaku untuk satu halaman; halaman
dengan kerusakan lebih berat kemungkinan butuh restorasi yang lebih kuat atau scan ulang.

**Lampiran** (folder `CaseStudy_OCR/`):

- Notebook lengkap: `CaseStudy_OCR_Halaman_Bali.ipynb`
- Teks akhir: `output/halaman18_hasil.md` dan `output/halaman18_hasil.txt`
- PDF *searchable*: `output/halaman18_searchable.pdf`
- Log koreksi dan metrik: `output/halaman18_metadata.json`
- Citra hasil restorasi: `output/halaman18_restorasi.png`
- Gambar tiap tahap proses: `output/01_diagnosis.png` s.d. `output/07_evaluasi_tahap.png`
- Ground truth: `data/ground_truth.json`
