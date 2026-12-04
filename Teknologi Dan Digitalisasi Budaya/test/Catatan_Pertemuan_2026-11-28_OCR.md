# Catatan Pertemuan 28 Nov 2026 — OCR & Restorasi Dokumen Budaya

Mata kuliah: Teknologi dan Digitalisasi Budaya · Sumber: rekaman Teams (45 menit) → [Transkrip_Pertemuan_2026-11-28.md](Transkrip_Pertemuan_2026-11-28.md)

> Rekaman dimulai di tengah materi (bagian awal tentang "mengapa OCR dokumen budaya sulit" tidak terekam).
> Transkrip dibuat otomatis, jadi istilah di catatan ini sudah diluruskan (OSI R → OCR, VR → CER, dst.).
> Bagian yang kurang jelas di audio ditandai *(?)*.

---

## 1. Inti materi dalam satu kalimat

Kualitas digitalisasi teks budaya ditentukan oleh **alur kerja yang utuh**:
*capture* yang baik → *pre-processing*/restorasi secukupnya → OCR dengan pengaturan tepat → koreksi & *post-processing* → **evaluasi terukur** (metrik + rubrik) → perbaikan terdokumentasi → QA & etika.
Hasil OCR yang jelek sering kali bukan salah aplikasinya, tetapi **salah input** (scan/foto dan dokumennya).

---

## 2. Persiapan & pengambilan gambar (mencegah masalah sejak awal)

| Persiapan dokumen | Standar *capture* |
|---|---|
| Bersihkan dokumen dengan hati-hati | Resolusi ± **300 dpi** untuk teks cetak *(?)* — naskah rapuh/detail halus biasanya butuh lebih tinggi |
| Cek lipatan & kerusakan fisik | Simpan sebagai **TIFF / PNG** (lossless) |
| Pastikan **seluruh area** halaman terambil | Hindari kompresi **JPG berlebihan**, karena merusak tepi huruf dan menyulitkan OCR |
| Pencahayaan stabil, **tanpa bayangan/pantulan** | Penamaan file **konsisten** |
| Kelompokkan dokumen berdasarkan **bahasa**, jenis, dan tingkat kerusakan | Simpan **file master** sebelum diedit; yang diedit selalu **salinannya** |

Alasan menyimpan master: supaya hasil restorasi selalu bisa **dibandingkan** dengan aslinya.

---

## 3. Pre-processing & restorasi (sebelum OCR)

- **Deskew**: meluruskan halaman miring. **Cropping**: membuang tepi yang tidak relevan.
- **Denoising**: menghapus titik/noda yang bisa terbaca sebagai karakter.
- **Peningkatan kontras** dan **binarisasi** (memisahkan teks dari latar).
  - ⚠️ Hati-hati pada dokumen **berwarna, bercap/stempel, atau bernomor**, karena konversi hitam-putih bisa menghapus informasi penting.
- **Restorasi** memperbaiki kerusakan, sedangkan **enhancement** meningkatkan kejelasan. Keduanya **wajib menjaga keaslian**.
- *Over-processing*: dokumen tampak bersih tetapi **kehilangan informasi asli**. Dokumen budaya punya nilai spiritual dan identitas, jadi selalu bandingkan dengan master.

---

## 4. Memilih & mengatur software OCR

**Pilihan alat**

| Jenis | Kelebihan | Risiko |
|---|---|---|
| OCR **desktop** | kontrol manual, mendukung *batch*, data tetap di komputer sendiri | perlu instalasi |
| OCR **online** | praktis, tanpa instalasi | dokumen pribadi/milik komunitas **bisa tersimpan di server pihak ketiga** |
| **Open source** (mis. Tesseract *(?)*) | sederhana, mudah diintegrasikan dengan **Python** | — |

Bandingkan juga kemampuan **deteksi layout** dan **format ekspor**-nya.

**Pengaturan penting**
1. Pilih **bahasa utama** dengan benar; tambahkan bahasa lain hanya jika benar-benar perlu.
2. Gunakan **kamus khusus** untuk istilah lokal/budaya.
3. Periksa **urutan baca**; pakai **zona manual** jika deteksi otomatis gagal, terutama pada dokumen ber-**kolom & tabel**.

---

## 5. Langkah operasional

**Impor → Atur bahasa → Periksa layout → Jalankan OCR → Koreksi teks → Ekspor**

- Pekerjaan **belum selesai** saat tombol *Recognize* ditekan.
- Verifikasi ulang terutama **judul, tanggal, nama, angka, tabel**.
- Ekspor (TXT, DOCX, PDF, dll.) **setelah divalidasi**.

---

## 6. Pola kesalahan OCR & cara koreksi

**Kebingungan karakter** (paling umum): `O ↔ 0`, `I/l ↔ 1`, `B ↔ 8`, `S ↔ 5`

**Kesalahan struktur**: kata tergabung (atau terpecah), tanda baca hilang, urutan baca kacau pada layout kompleks.

**Koreksi**
- **Manual**: bandingkan teks OCR dengan gambar asli **per paragraf**, prioritaskan nama, tanggal, angka.
- **Semi-otomatis**: *spell checker*, *find & replace*, kamus khusus.
  ⚠️ *Replace all* sembarangan justru bisa **menimbulkan kesalahan baru**.

---

## 7. Post-processing (6 tahap)

1. **Cleaning**: buang simbol aneh dan spasi berlebih.
2. **Koreksi**: perbaiki kesalahan karakter & kata.
3. **Normalisasi**: seragamkan ejaan, singkatan, istilah.
4. **Structuring**: susun ulang paragraf, daftar, tabel.
5. **Verifikasi**: bandingkan hasil dengan dokumen asli.
6. **Ekspor**: simpan ke format akhir.

⚠️ **Formulir & tabel** butuh perhatian ekstra, karena **satu angka salah bisa mengubah makna data**.

---

## 8. Evaluasi kualitas

Yang dievaluasi ada dua:
- **Citra hasil restorasi**: teks lebih jelas? Tabel utuh? Ada informasi yang **hilang atau ditambahkan secara artifisial**?
- **Teks hasil OCR**: akurasi & kelengkapan, struktur (judul, kolom, tabel sesuai aslinya?), keterbacaan & konsistensi (bisa dipakai **tanpa melihat gambar**?).

**Keputusan hasil evaluasi**: diterima / direvisi / **scan ulang** / **OCR ulang**. Keputusan ini **harus didokumentasikan**.

### Metrik objektif

$$\text{CER} = \frac{S + D + I}{N_\text{karakter acuan}} \qquad \text{WER} = \frac{S + D + I}{N_\text{kata acuan}}$$

S = substitusi, D = penghapusan (*deletion*), I = penyisipan (*insertion*), acuan = *ground truth*. **Makin rendah makin baik.**

- **CER**: tingkat karakter. **WER**: rumus sama di tingkat kata, lebih dekat ke keterbacaan kalimat.
- **Exact match**: untuk *field* penting (nama, tanggal, nomor dokumen) yang **harus 100% sama**.
- Jika *ground truth* tidak tersedia: **sampling manual** beberapa halaman.

**Contoh dari dosen**: asli `desa adat` (9 karakter termasuk spasi), hasil OCR `desa adal`
- CER = 1/9 ≈ **11%** (1 substitusi t→l)
- WER = 1/2 = **50%** (1 dari 2 kata salah)

WER selalu "lebih keras" karena satu huruf salah membuat satu kata dihitung salah.

### Rubrik penilaian manusia (skala 1–4)

| Aspek | 1 = masih banyak masalah … 4 = siap digunakan |
|---|---|
| Kejelasan citra | |
| Akurasi OCR | |
| Struktur dokumen | |
| Keterbacaan | |
| Keutuhan informasi | |

Bobot tiap aspek disesuaikan dengan tujuan: untuk **arsip**, *keutuhan informasi* yang paling penting; untuk **analisis teks**, *akurasi & konsistensi* yang diutamakan.

---

## 9. Perbaikan terstruktur (5 langkah)

1. **Temukan masalah** dan jelaskan secara spesifik.
2. **Identifikasi penyebab**: scan buruk, resolusi rendah, bahasa salah, layout kompleks, atau *over-processing*.
3. **Pilih tindakan**: scan ulang, atur kontras, OCR ulang, atau koreksi manual.
4. **Uji ulang (*re-test*)**: pastikan perbaikannya berhasil.
5. **Dokumentasikan perubahan**: bandingkan file asli dengan file yang diubah.

**Cacat restorasi yang harus diwaspadai**
- *Over-sharpening*: muncul **artefak**.
- *Over-denoising*: menghapus detail kecil (titik, koma, tanda baca).
- Kontras berlebihan: huruf jadi **terlalu tipis**.
- *Cropping* salah: memotong **nomor halaman, catatan tepi, stempel**.
- **Pergeseran warna**: mengubah tampilan dan **nilai budaya** dokumen.

---

## 10. Quality Assurance & Etika

| Checklist QA | Prinsip etika |
|---|---|
| Input jelas, lengkap, tegak | **Jangan mengubah makna asli** saat konversi/koreksi |
| Restorasi meningkatkan keterbacaan tanpa menghilangkan informasi | Simpan **versi master** dan **versi hasil edit** |
| Judul, nama, angka, tabel, istilah khusus sudah diverifikasi | Hormati **hak cipta, privasi, dan budaya** (pemilik komunitas) |
| Nama file, format, **metadata, versi** konsisten | **Hindari OCR online** untuk dokumen rahasia/milik komunitas |

---

## 11. Tugas: Classroom Case Study (slide "Class Practice")

> Isi slide: *Digitize one page of a cultural or administrative document.*
> (1) Pilih 1 gambar dokumen berkualitas sedang dengan teks yang terbaca.
> (2) Capture/scan, lalu lakukan pre-processing dasar.
> (3) Jalankan OCR, koreksi teks, lakukan post-processing.
> (4) Evaluasi restorasi citra & hasil OCR dengan rubrik.
> (5) **Kumpulkan laporan singkat**: masalah, koreksi, dan hasil akhir.

Penjelasan lisan dosen di rekaman:

1. Pilih **1 halaman** dokumen budaya/administrasi yang teksnya jelas tetapi punya **sedikit tantangan** (agak miring, kusut *(?)*, atau berisi tabel).
2. Foto/scan, lalu **pre-processing dasar**.
3. Jalankan **OCR**, lalu **koreksi** dan **post-processing**.
4. Evaluasi **citra & teks** memakai **rubrik**, dan catat **nilai error (CER/WER) pada sampel**.
5. Buat **laporan singkat**: masalah yang ditemukan, perbaikan yang dilakukan, hasil akhir, dan **kesimpulan layak/tidak layak** beserta alasannya.

Kata dosen: *"ini bukan tugas ya, cuma kalian coba-coba aja"*, tetapi hasilnya diminta **ditunjukkan minggu depan**. Yang penting sudah mencoba OCR-nya.

---

## 12. Rangkuman dari dosen

1. Input gambar yang jelas menghasilkan OCR yang lebih akurat.
2. Koreksi dan post-processing menentukan apakah teks akhirnya benar-benar berguna.
3. Restorasi harus menyeimbangkan **keterbacaan** dan **keaslian**.
4. Kualitas OCR dievaluasi dengan **metrik dan rubrik**, bukan kesan sekilas.
5. Setiap kesalahan harus **diidentifikasi, diperbaiki, diuji ulang, dan didokumentasikan**.

Hasil yang diharapkan: teks digital yang akurat, mudah dibaca, dan **mudah dicari** (*searchable*).

---

## 13. Diskusi kelas (± menit 32–44)

**Presentasi seorang mahasiswa: sistem OCR + transliterasi aksara Bali dari lontar** (untuk lomba budaya kategori *digital*, juara 1–3)
- Motivasi: leluhurnya saksi **Puputan Badung** dan menulis **kidung di lontar** *(disebut diakui UNESCO)*. Keturunannya tidak bisa membaca aksara.
- Pipeline:
  - *cleansing* dengan **OpenCV**, lalu **deteksi layout**, lalu **object detection** + **image classification** untuk membedakan Aksara Bali dan Jawa.
  - Segmentasi **per baris** (satu lembar lontar biasanya 4 baris).
  - Data dari archive.org, lontar pribadi, dan dataset publik (mis. Kaggle *(?)*). Training di **Google Colab**.
  - Backend JS + Python, model diproses di server.
- **Gemini API** hanya dipakai untuk **terjemahan**, karena Gemini belum bisa membaca Aksara Sunda, Lontara, dan Batak, dan boros biaya. Pengenalan karakter dibuat sendiri.
- Kendala: guratan aksara sulit dibaca, bentuknya kompleks, dan gaya tulisan berbeda tiap orang.

**Tanggapan dosen**
- Idenya bagus dan **bisa dikembangkan menjadi bahan tesis**.
- Karena sudah dipublikasikan lewat lomba, perlu ditanyakan ulang apakah boleh dipakai untuk tesis. Mungkin cukup ambil salah satu metodenya; **bagian yang memakai API Gemini "jelas tidak bisa diterapkan"** *(?)*.
- **Klasifikasi jenis aksara** (Bali/Jawa) bisa dipakai, tetapi butuh dataset yang cukup.
- Mahasiswa itu minta **slide materi dikirim**, karena alurnya ingin disesuaikan dengan alur di slide.

Ada juga ide dari mahasiswa lain: **lengan robot untuk bermain gamelan**.

---

## 14. Kaitan dengan pekerjaan sendiri

- Prinsipnya sejalan dengan **praktik restorasi foto 360° Balong Dalem** di UTS: simpan master, jangan *over-processing*, bandingkan sebelum/sesudah, dan pakai metrik (di UTS: metrik *no-reference*; di sini: CER/WER yang butuh *ground truth*).
- Untuk latihan minggu depan, **Tesseract (`lang=ind`) + Python** cukup:
  1. Pre-processing dengan OpenCV (deskew, CLAHE/kontras, binarisasi Otsu/adaptive).
  2. OCR.
  3. Ketik manual *ground truth* 1 paragraf, lalu hitung CER/WER dengan library `jiwer`.
  4. Isi rubrik 1–4.
