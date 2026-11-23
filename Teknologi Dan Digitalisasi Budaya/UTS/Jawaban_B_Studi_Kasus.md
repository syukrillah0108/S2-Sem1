---
title: "Jawaban UTS Teknologi dan Digitalisasi Budaya — Bagian B (Studi Kasus)"
lang: id
mainfont: "TeX Gyre Termes"   # klon Times New Roman; ganti "Times New Roman" bila font tersebut terpasang
fontsize: 12pt
linestretch: 1.5
papersize: a4
geometry: "left=3cm,right=3cm,top=3cm,bottom=3cm"
---

| | |
|---|---|
| **Nama** | Syukrillah |
| **NIM** | 262011040 |
| **Kelas** | B.026 |
| **Mata Kuliah** | Teknologi dan Digitalisasi Budaya |
| **Program Studi** | S2 Sistem Informasi, ITB STIKOM Bali |
| **Notebook praktik** | `Praktik_Restorasi_Foto_BalongDalem.ipynb` (tautan: <https://colab.research.google.com/drive/1eICO79YSmNpcq99hGY9K4257bTIsdAXS?usp=sharing>) |

# B. Studi Kasus

## Konteks: Desa Babakanmulya dan upacara Kawin Cai

Skenario "desa adat yang arsip budayanya hanya tersimpan secara fisik" saya terapkan pada kasus nyata yang saya
amati langsung, yaitu **Desa Babakanmulya, Kecamatan Jalaksana, Kabupaten Kuningan**, pelaksana upacara adat
**Kawin Cai**. Dalam upacara ini, air mata air *Tirtayatra* dari **Balong Dalem** "dikawinkan" dengan air **Sumur
Tujuh** di Cibulan. Upacaranya digelar pada musim kemarau sebagai permohonan hujan, ungkapan syukur, dan pengingat
untuk menjaga mata air serta hutan di sekitarnya.

Kasus ini cocok untuk studi digitalisasi karena tiga hal:

1. **Pengetahuannya sebagian besar lisan.** Asal-usul Kawin Cai hidup dalam cerita sesepuh dan memiliki beberapa
   versi (Resi Makandria dengan Pwah Aksari Jabung, Resi Makandria dengan Pwah Sanghiyang Sri, dan Ki Mandarika dengan
   Dewi Sri). Tidak ada catatan pasti kapan tradisi ini pertama kali dilaksanakan.
2. **Melibatkan situs alam yang dikeramatkan**: mata air Tirtayatra, Batu Kawin, kolam Balong Dalem, dan makam
   Buyut Bayu, di kawasan Taman Nasional Gunung Ciremai. Situs ini dijaga kuncen, dan bagian yang dianggap sakral
   (mata air dan batu tapak) berbeda dari bagian yang umum (kolam).
3. **Rangkaian upacaranya kompleks**: penyembelihan hewan, pengambilan air dengan restu kuncen, *mapag cai* berjalan
   kaki ±5 km, penyatuan air, pengaliran di depan Batu Kawin, pembagian air, dan makan bersama, diiringi *lengser*,
   tarian, dan gamelan degung.

Pada **29 Oktober 2026** saya melakukan observasi di Balong Dalem dan menghasilkan **4 foto 360°** (kolam, alur mata
air, hulu sungai berbatu, area Batu Kawin yang sudah disiapkan untuk upacara) dan **1 foto kegiatan** persiapan
upacara. Salah satu foto 360° tersebut (hulu sungai berbatu) dipakai sebagai data uji pada praktik nomor 6.

![Empat foto 360° hasil observasi di Balong Dalem (ditampilkan dalam proyeksi datar equirectangular)](output/fig01_empat_foto_360.jpg)

## 1. Identifikasi jenis data budaya yang perlu didigitalisasi

| No | Jenis data | Contoh dalam kasus Kawin Cai / Desa Babakanmulya | Kondisi dan urgensi |
|--|--------|------------|----------|
| 1 | **Naskah dan dokumen tertulis** | Naskah lama, catatan desa tentang pelaksanaan upacara dari tahun ke tahun, daftar susunan acara, surat undangan, catatan pembagian air irigasi | Kertas mulai rusak dan menguning; satu-satunya salinan |
| 2 | **Foto kegiatan upacara** | Foto cetak upacara Kawin Cai tahun-tahun lalu yang disimpan di kantor desa; foto digital warga | Warna memudar, tergores; tanpa keterangan tahun dan nama tokoh |
| 3 | **Rekaman suara narasi tokoh adat** | Penuturan kuncen dan sesepuh tentang versi-versi legenda, makna upacara, pantangan, nama-nama situs | **Paling mendesak**, karena pengetahuan lisan hilang bersama narasumbernya |
| 4 | **Benda budaya (artefak)** | Kendi tempat air, *lodong* dan *bekong* (wadah bambu), perlengkapan sesajen, kostum *lengser*, perangkat gamelan degung | Sebagian mulai rusak; bentuk dan ukurannya belum terdokumentasi |
| 5 | **Situs dan lanskap** | Mata air Tirtayatra, Batu Kawin, kolam Balong Dalem, Sumur Tujuh/Sumur Kajayaan di Cibulan, jalur *mapag cai* | Situs bisa berubah (dulu tiga mata air, kini tinggal dua); perlu rekaman kondisi saat ini |
| 6 | **Pertunjukan dan prosesi (tak benda)** | Prosesi pengambilan dan penyatuan air, tarian penyambutan, iringan degung, *lengser* | Hanya terekam utuh bila direkam audio-video |
| 7 | **Data deskriptif / metadata pengetahuan** | Kalender pelaksanaan (bulan Rewah, Jumat Kliwon), urutan upacara, nama petugas, desa penerima air irigasi | Tersebar di ingatan orang; perlu disusun menjadi basis data |

## 2. Metode digitalisasi untuk setiap jenis data

| Jenis data | Metode | Spesifikasi yang disarankan | Alasan |
|------|-------|----------|----------|
| Naskah dan dokumen | **Scanning** + **OCR/HTR** + transliterasi manual | Pemindai *flatbed*/*book scanner* 400–600 dpi, warna 24-bit, master TIFF tanpa kompresi, turunan PDF/A dengan lapisan teks | Resolusi tinggi menangkap tinta yang pudar; OCR membuat isi bisa dicari; teks tulisan tangan atau berbahasa Sunda lama tetap perlu dikoreksi manual |
| Foto cetak upacara | **Scanning** + **restorasi digital** | 600–1200 dpi (agar bisa dicetak ulang lebih besar), TIFF 48-bit; restorasi pada salinan, bukan master | Foto pudar perlu dipulihkan warnanya; master tetap disimpan apa adanya sebagai bukti otentik |
| Rekaman narasi tokoh adat | **Perekaman audio** + transkripsi | WAV 48 kHz/24-bit, mikrofon *clip-on*; transkrip dalam bahasa Sunda + terjemahan Indonesia; anotasi waktu | WAV adalah format arsip tanpa kompresi; transkrip membuat isi wawancara bisa dicari |
| Benda budaya | **Pemindaian 3D (fotogrametri)** + fotografi digital terkalibrasi | 80–150 foto per objek dari berbagai sudut, kartu warna dan skala ukur; diolah di Meshroom/RealityCapture; ekspor OBJ/GLB | Fotogrametri cukup dengan kamera/ponsel (murah); model 3D merekam bentuk dan ukuran untuk replika atau museum virtual |
| Situs dan lanskap | **Fotografi 360°** + titik GPS + (opsional) drone | Foto 360° equirectangular dengan metadata GPano, satu titik di setiap lokasi penting; peta GIS | Memberi pengalaman "hadir" di situs; berguna untuk tur virtual dan memantau perubahan situs dari tahun ke tahun |
| Prosesi dan pertunjukan | **Video dokumentasi** multi-kamera + audio terpisah | Video 1080p/4K, minimal 2 sudut kamera, perekam audio terpisah untuk gamelan; master MOV/MP4 bitrate tinggi | Merekam gerak, bunyi, dan urutan upacara secara utuh |
| Data deskriptif | **Entri basis data/metadata** | Skema Dublin Core + kolom lokal (versi legenda, narasumber, tingkat kesakralan) | Menyatukan semua data di atas agar saling terhubung dan mudah dicari |

## 3. Tahapan kerja proyek Digitalisasi Arsip Budaya Desa

```
 1. PERSIAPAN --> 2. PENGUMPULAN DATA --> 3. DIGITALISASI --> 4. PENGOLAHAN & QC
                                                                       |
 7. PEMELIHARAAN <-- 6. PUBLIKASI & PEMANFAATAN <-- 5. PENYIMPANAN <---+
```

**1. Persiapan**

- Membentuk tim: perangkat desa, kuncen dan sesepuh (penentu apa yang boleh dan tidak boleh didokumentasikan),
  pemuda/karang taruna (operator), dan pendamping teknis dari kampus atau dinas kebudayaan.
- Musyawarah adat untuk **izin dan klasifikasi kesakralan**: konten publik, terbatas, dan sakral (tidak
  dipublikasikan). Untuk Kawin Cai, misalnya, perlu ditanyakan apakah bagian di mata air Tirtayatra boleh direkam.
- Menyusun **SOP dan standar teknis**: format file, resolusi, aturan penamaan file
  (contoh: `BBM_KC_2026_FOTO_0001.tif`), dan skema metadata.
- Menyiapkan peralatan: pemindai, kamera/ponsel, tripod, kamera 360°, perekam audio, NAS, dan *hard disk* cadangan.
- Menyiapkan formulir **persetujuan narasumber** (*informed consent*).

**2. Pengumpulan data**

- Inventarisasi seluruh arsip fisik di kantor desa dan milik warga: diberi nomor, dicatat kondisinya (baik, rusak
  ringan, rusak berat), lalu diprioritaskan. Yang paling rapuh dan paling unik didahulukan.
- Wawancara terstruktur dengan kuncen dan sesepuh tentang versi legenda, makna, dan tata cara.
- Observasi dan dokumentasi lapangan di situs (Balong Dalem, Cibulan) dan saat upacara berlangsung.

**3. Proses digitalisasi**

- Pemindaian dokumen dan foto, fotografi 360° situs, fotogrametri benda, perekaman audio dan video, sesuai metode
  pada nomor 2.
- Setiap file **master** disimpan apa adanya tanpa diedit.

**4. Pengolahan dan kontrol kualitas (QC)**

- Membuat salinan **turunan** (*derivative*) untuk diolah: restorasi foto, OCR, transkripsi audio, pemodelan 3D,
  kompresi untuk web.
- QC: memeriksa ketajaman, kelengkapan halaman, akurasi warna, dan kualitas audio; mengulang bila perlu.
- Mengisi metadata: judul, deskripsi, tanggal, lokasi, narasumber, hak cipta, tingkat akses, dan riwayat
  pengolahan.
- Menghitung *checksum* (SHA-256) setiap file master.

**5. Penyimpanan**

- Master di **server lokal desa (NAS RAID 1)**, salinan di *hard disk* eksternal, dan satu salinan terenkripsi di
  **cloud** (aturan 3-2-1).
- Metadata dan file turunan dikelola di **repositori digital** (misalnya Omeka S), yang menyediakan pencarian dan
  pengaturan hak akses.

**6. Publikasi dan pemanfaatan**

- Situs web arsip budaya desa yang berisi galeri foto, rekaman, transkrip legenda, dan model 3D benda upacara.
- **Tur virtual 360° Balong Dalem**: viewer interaktif dari foto 360° (seperti yang sudah dibuat pada praktik nomor 6),
  dengan titik informasi di Batu Kawin dan mata air.
- QR code di papan informasi situs yang mengarah ke halaman edukasi.
- Bahan ajar muatan lokal untuk sekolah di Jalaksana; konten promosi wisata budaya yang tetap menghormati batas
  kesakralan.

**7. Pemeliharaan (berkelanjutan)**

- Mendokumentasikan upacara setiap tahun agar arsip terus bertambah.
- Mengecek *checksum* dan menguji pemulihan *backup* secara berkala, serta memigrasikan format atau media
  setiap 5–7 tahun.
- Melatih kader pemuda desa sebagai pengelola arsip.

## 4. Risiko keamanan dan solusi pencegahannya

| No | Risiko | Contoh dalam proyek ini | Solusi pencegahan |
|--|-------|----------|----------|
| 1 | Kehilangan atau kerusakan data | *Hard disk* kantor desa rusak; laptop operator hilang; banjir atau kebakaran | *Backup* 3-2-1, NAS RAID, *checksum* berkala, uji *restore* |
| 2 | Serangan siber (ransomware, peretasan) | Komputer desa terinfeksi dari *flashdisk*; akun cloud desa diretas | Antivirus dan pembaruan rutin; *backup offline/immutable*; kata sandi kuat + autentikasi dua faktor; akun terpisah per pengguna |
| 3 | Akses tidak sah ke konten sakral | Rekaman ritual di mata air atau penuturan pantangan tersebar ke publik | Klasifikasi akses (publik/terbatas/sakral) yang diputuskan tokoh adat; *role-based access control*; enkripsi untuk konten sakral |
| 4 | Penyalahgunaan dan komersialisasi tanpa izin | Foto upacara dipakai iklan atau dijual sebagai *stock photo*; konten diklaim pihak lain | *Watermark* pada versi publik; lisensi jelas (CC BY-NC + label *Traditional Knowledge*); publikasi versi resolusi rendah saja |
| 5 | Pelanggaran privasi | Wajah peserta upacara, anak-anak, atau suara narasumber tersebar tanpa persetujuan | *Informed consent* tertulis; pengaburan wajah bila tidak ada izin; patuh UU No. 27/2022 tentang PDP |
| 6 | Manipulasi dan disinformasi | Foto diedit atau satu versi legenda disebarkan sebagai "satu-satunya versi yang benar" | Master tidak pernah diubah; metadata riwayat pengolahan; semua versi legenda dicatat bersama sumbernya |
| 7 | Keusangan format/media | File dalam format aplikasi tertentu tidak bisa dibuka 10 tahun lagi | Format terbuka (TIFF, PDF/A, WAV, MP4, GLB); migrasi berkala |
| 8 | Kesalahan manusia dan ketergantungan pada satu orang | File tertimpa; hanya satu operator yang tahu kata sandi | SOP tertulis; *versioning*; minimal dua pengelola terlatih; dokumentasi sistem |

## 5. Restorasi digital untuk foto dan dokumen budaya yang rusak

Restorasi digital adalah perbaikan **salinan digital** dari foto atau dokumen yang rusak, tanpa menyentuh benda
aslinya. Prinsip yang saya pegang: **file master hasil pindai tidak pernah diubah**. Semua restorasi dilakukan pada
salinan, dan setiap langkahnya dicatat. Teknik-teknik yang umum dipakai:

| Kerusakan | Teknik restorasi | Cara kerja singkat |
|-------|--------|----------|
| Warna pudar atau bergeser (menguning, kemerahan) | **Pemulihan warna**: *white balance* (gray world), peregangan level per kanal | Setiap kanal R, G, B direntangkan kembali ke rentang penuh, sehingga rona kuning hilang dan warna asli muncul |
| Foto tampak "datar" atau kusam | **Peningkatan kontras**: *histogram stretching*, *histogram equalization*, **CLAHE** | CLAHE meratakan histogram per petak kecil dengan batas klip, sehingga detail di area gelap terangkat tanpa membuat area terang terbakar |
| Pencahayaan tidak merata | Koreksi gamma, koreksi iluminasi (membagi dengan latar yang diburamkan) | Area terlalu gelap dicerahkan secara non-linear |
| Bintik, butiran film, noise pindaian | **Penghilangan noise**: median filter, bilateral filter, Non-Local Means | Piksel acak diganti rata-rata piksel yang polanya mirip; tepi tetap dijaga |
| Gambar buram | **Penajaman**: *unsharp masking*, filter Laplacian | Perbedaan antara gambar dan versi buramnya ditambahkan kembali untuk menegaskan tepi |
| Goresan, sobekan, noda, bagian hilang | **Rekonstruksi bagian hilang**: inpainting (Telea, Navier-Stokes), *patch-based/exemplar* inpainting, Poisson blending; kini juga inpainting berbasis AI | Area rusak ditandai dengan masker, lalu diisi dari informasi di sekitarnya atau dari tekstur serupa di bagian lain gambar |
| Dokumen teks pudar atau bernoda | **Konversi grayscale + thresholding adaptif** (Otsu, Sauvola) | Tulisan dipisahkan dari latar kertas yang bernoda, sehingga teks lebih jelas dan akurasi OCR meningkat |

Urutan juga penting. Kerusakan lokal (goresan) ditangani lebih dulu, lalu noise, kemudian koreksi global
(warna/level), kontras lokal, dan **penajaman paling akhir**. Bila penajaman dilakukan sebelum noise dibersihkan,
noise justru ikut diperkuat. Restorasi juga perlu dibedakan dari pemalsuan:
hasil restorasi harus diberi label "telah direstorasi", karena bagian yang direkonstruksi adalah perkiraan, bukan
informasi asli.

## 6. Praktik restorasi foto budaya dengan Python

Praktik lengkap ada di notebook **`Praktik_Restorasi_Foto_BalongDalem.ipynb`**
(<https://colab.research.google.com/drive/1eICO79YSmNpcq99hGY9K4257bTIsdAXS?usp=sharing>). Library yang dipakai: **OpenCV 4.13** (pengolahan citra), **NumPy**,
**Pillow** (metadata), **Matplotlib** (visualisasi), dan **Pandas** (tabel metrik). Praktik ini **tidak memakai
kerusakan buatan**. Semua yang diperbaiki adalah masalah yang memang ditemukan pada foto hasil observasi saya.

### 6a. Data uji

Data uji adalah **foto 360° hulu sungai berbatu di kompleks Balong Dalem** (29 Oktober 2026, pukul 09:12), yaitu alur
air dari mata air yang menjadi sumber air *Tirtayatra* dalam upacara Kawin Cai. Foto ini berukuran 8704 × 4352 piksel
dalam proyeksi equirectangular, hasil penjahitan otomatis 26 jepretan oleh ponsel, lengkap dengan metadata GPano.
Karena itu foto ini **tidak perlu di-*stitch* ulang** dan bisa langsung dilihat secara interaktif. Di notebook, foto
360° ditampilkan dengan viewer **Pannellum** yang bisa **digeser ke segala arah**.

Saat foto diperiksa dari segala arah, ditemukan **dua masalah nyata** yang mengganggu bila foto dijadikan arsip dan
media edukasi (misalnya tur virtual situs Kawin Cai):

| # | Masalah | Penyebab |
|--|-----------|-----------|
| 1 | **Sepatu dan kaki pemotret terekam di titik nadir** (bagian bawah kamera) dan menutupi permukaan batu | Pemotret berdiri di atas batu saat memutar ponsel untuk membuat foto 360°. Ini cacat yang sangat umum pada foto 360° yang dibuat tanpa tripod |
| 2 | **Area di bawah kanopi gelap dan kurang kontras**: tekstur batu, akar, dan aliran air sulit terbaca | Kanopi hutan yang rapat, sementara langit di atasnya sangat terang, sehingga rentang terang-gelapnya terlalu lebar |

![Masalah 1: sepatu pemotret di titik nadir. Kiri: foto 360° datar. Kanan: tampilan nadir beserta masker area yang akan direkonstruksi](output/fig03_cacat_nadir.jpg)

### 6b–6c. Teknik restorasi yang diterapkan

Dua teknik dari daftar soal diterapkan, masing-masing untuk satu masalah:

1. **Inpainting / rekonstruksi bagian yang hilang** (soal no. 7) → untuk masalah 1.
2. **CLAHE untuk meningkatkan kontras lokal** (soal no. 8) → untuk masalah 2.

Foto 360° tidak bisa langsung diolah seperti foto biasa. **Area nadir direntangkan ke seluruh lebar gambar datar**,
sehingga inpainting harus dikerjakan di **tampilan perspektif**. Selain itu, **tepi kiri dan kanan gambar sebenarnya
bersambung**, sehingga CLAHE harus dibuat "sadar sambungan". Potongan kode intinya:

```python
# --- Teknik 1: rekonstruksi area nadir -------------------------------
# a) proyeksikan nadir (pitch -90 derajat) ke tampilan perspektif
nadir = equirect_ke_perspektif(eq, fov=70, yaw=0, pitch=-90,
                               w=1800, h=1800)
# b) masker poligon area sepatu
cv2.fillPoly(masker, [poligon_sepatu], 255)
# c) cari offset sumber tekstur yang tepinya paling mirip
kandidat = cari_sumber_patch(nadir, masker)  # 3 terbaik, pilih visual
# d) tempel tekstur sumber + Poisson blending
M = np.float32([[1, 0, -dx], [0, 1, -dy]])
sumber = cv2.warpAffine(nadir, M, (W, H))
nadir_bersih = cv2.seamlessClone(sumber, nadir.copy(), masker,
                                 pusat, cv2.NORMAL_CLONE)
# e) proyeksikan balik ke foto 360 dengan tepi yang dihaluskan
eq_patch = perspektif_ke_equirect(eq, nadir_bersih, alpha,
                                  fov=70, yaw=0, pitch=-90)

# --- Teknik 2: CLAHE seam-aware pada kanal L (LAB) -------------------
lab = cv2.cvtColor(eq_patch, cv2.COLOR_BGR2LAB)
L = lab[..., 0]
p = 2 * (W // 16)                       # padding melingkar = 2 petak
Lp = np.hstack([L[:, -p:], L, L[:, :p]])  # kanan ke kiri & sebaliknya
clahe = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(20, 8))
lab[..., 0] = clahe.apply(Lp)[:, p:p + W]
eq_final = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
```

### 6d. Hasil sebelum dan sesudah

**Teknik 1: rekonstruksi area nadir.**

![Perbandingan metode pengisian: asli, inpainting difusi Telea (gumpalan tanpa tekstur), dan tiga kandidat patch-based + Poisson blending. Kandidat 3 dipilih.](output/fig04_kandidat_inpainting.jpg)

![Nadir sebelum dan sesudah; peta perbedaan menunjukkan hanya area sepatu (±1,8 % piksel) yang berubah pada foto 360°](output/fig05_nadir_sebelum_sesudah.jpg)

**Teknik 2: CLAHE seam-aware.**

![Detail area bayangan sebelum dan sesudah CLAHE: tekstur batu, akar, dan serasah lebih terbaca](output/fig09_detail_bayangan.jpg)

![Area sambungan kiri-kanan foto 360° sebelum CLAHE, dengan CLAHE biasa, dan dengan CLAHE seam-aware](output/fig06_seam.jpg)

**Hasil akhir (kedua teknik).**

![Foto 360° hulu sungai dari tiga arah pandang: sebelum (atas) vs sesudah (bawah)](output/fig07_360_sebelum_sesudah.jpg)

Hasil akhir disimpan sebagai foto 360° beresolusi penuh dengan **metadata EXIF, XMP GPano, dan profil warna ICC yang
dipertahankan**, sehingga tetap dikenali sebagai foto 360° oleh Google Photos, Facebook, atau viewer lain. Fungsi
`cv2.imwrite` tidak dipakai di sini karena membuang semua metadata. Di notebook juga tersedia viewer interaktif untuk
membandingkan sebelum dan sesudah sambil menggeser panorama.

### 6e. Fungsi setiap teknik dan alasan pemilihannya

| # | Teknik | Fungsi | Alasan dipilih |
|--|------|--------|-------------|
| 1 | **Patch-based inpainting + Poisson blending**, dikerjakan di tampilan perspektif nadir | Mengisi area yang tertutup objek pengganggu dengan tekstur batu yang diambil dari bagian lain foto, lalu menyelaraskan kecerahan dan warnanya dengan sekeliling (persamaan Poisson) agar sambungannya tak terlihat | Area sepatu cukup besar (±400 × 600 piksel di tampilan nadir). Inpainting difusi (Telea/Navier-Stokes) hanya cocok untuk kerusakan tipis seperti goresan; untuk lubang besar hasilnya gumpalan tanpa tekstur (terbukti pada gambar perbandingan). Sumber tekstur dicari otomatis berdasarkan kemiripan area di sekeliling masker, lalu tiga kandidat terbaik dipilih secara visual. Kandidat dengan skor terbaik justru menduplikasi retakan batu yang khas, sehingga dipilih kandidat 3 (*human-in-the-loop*) |
| 2 | **CLAHE seam-aware pada kanal L** | Menaikkan kontras **lokal** per petak dengan batas klip, sehingga detail di area gelap terangkat tanpa membuat area terang terbakar | Foto ini memiliki langit sangat terang sekaligus bayangan gelap. *Histogram equalization* global akan membuat langit terbakar; CLAHE hanya bekerja lokal. Diterapkan di kanal L agar warna daun dan batu tidak bergeser. Versi *seam-aware* (*wrap padding*) dipakai karena CLAHE biasa memunculkan garis di sambungan kiri-kanan foto 360° |

### Analisis perbandingan secara kuantitatif

Foto ini nyata, jadi tidak ada versi "asli yang belum rusak" sebagai acuan. Karena itu dipakai **metrik tanpa acuan
(*no-reference*)** yang langsung mengukur hal yang ingin diperbaiki. Kontras lokal adalah rata-rata simpangan baku
kecerahan dalam jendela 15 × 15 piksel; area bayangan adalah piksel yang gelap (L < 80) pada foto asli.

| Tahap | Kontras lokal area bayangan ↑ | Kontras lokal seluruh foto ↑ | Rata-rata kecerahan bayangan | Entropi (bit) ↑ | Piksel terbakar (%) | Rasio sambungan |
|---------|-----|-----|-----|----|-----|-----|
| Asli (sebelum) | 37,83 | 34,31 | 48,90 | 7,87 | 2,50 | 0,77 |
| 1. Setelah inpainting nadir | 37,67 | 34,17 | 51,07 | 7,87 | 2,50 | 0,77 |
| 2a. + CLAHE biasa (pembanding) | 45,38 | 42,77 | 45,59 | 7,95 | 2,33 | **1,59** |
| 2b. + CLAHE seam-aware (**final**) | **45,38** | **42,76** | 45,58 | **7,95** | **2,33** | **0,93** |

![Histogram kecerahan seluruh foto dan area bayangan, sebelum vs sesudah](output/fig08_histogram_kecerahan.png)

Hal-hal yang terlihat dari data:

1. **Inpainting bersifat intervensi minimal.** Hanya ±1,8 % piksel foto 360° yang berubah, semuanya di area sepatu,
   sedangkan bagian lain tidak tersentuh. Rata-rata kecerahan bayangan naik sedikit (48,9 → 51,1) karena sepatu hitam
   yang tadinya ikut terhitung sebagai "bayangan" kini digantikan permukaan batu yang lebih terang. Keterbatasannya,
   masih ada sisa bayangan samar di tepi celah batu sebelah kiri, karena tekstur sumber tidak identik dengan yang
   tertutup.
2. **Kontras lokal di area bayangan naik ±20 %** (37,8 → 45,4), dan di seluruh foto naik ±25 % (34,3 → 42,8). Artinya
   tekstur batu, akar, dan serasah daun di bawah kanopi lebih terbaca. Entropi naik (7,87 → 7,95 bit), menandakan
   sebaran tingkat kecerahan yang terpakai lebih luas.
3. **Area terang tidak rusak.** Piksel terbakar justru turun dari 2,50 % ke 2,33 %, berkat batas klip pada CLAHE.
4. **CLAHE tidak mencerahkan, melainkan menaikkan kontras.** Rata-rata kecerahan bayangan sedikit turun (51,1 → 45,6).
   Di histogram terlihat sebaran kecerahan area bayangan melebar ke dua arah: bagian tergelap makin gelap, bagian
   yang lebih terang makin terang. Bila tujuannya mencerahkan bayangan, perlu ditambah koreksi gamma.
5. **Versi seam-aware memperbaiki sambungan tanpa mengorbankan apa pun.** CLAHE biasa membuat selisih kecerahan di
   sambungan ±1,6 kali selisih antar-kolom normal, sehingga muncul garis vertikal saat panorama diputar. Versi
   seam-aware memberi rasio 0,93, setara dengan piksel bertetangga biasa (foto asli 0,77). Semua metrik lainnya sama
   persis antara kedua versi.

### 6f. Kesimpulan

1. **Dua masalah nyata pada foto 360° Balong Dalem berhasil ditangani dengan dua teknik restorasi.** Sepatu pemotret
   di nadir hilang dengan hanya ±1,8 % piksel yang berubah. Kontras lokal area bayangan naik ±20 % tanpa menambah
   piksel terbakar dan tanpa menimbulkan garis sambungan.
2. **Pemilihan teknik harus disesuaikan dengan jenis kerusakan.** Inpainting difusi cocok untuk kerusakan tipis,
   sedangkan area yang luas membutuhkan inpainting berbasis *patch* + Poisson blending. CLAHE lebih tepat daripada
   *equalization* global untuk foto dengan rentang terang-gelap yang lebar.
3. **Foto 360° membutuhkan penanganan khusus.** Proyeksi equirectangular, sambungan kiri-kanan, dan metadata GPano harus
   diperhitungkan. Ini menjadi pelajaran penting bila desa ingin membuat tur virtual situs budaya.
4. **Restorasi digital adalah rekonstruksi, bukan pengembalian informasi asli.** Tekstur batu hasil tambalan tidak
   pernah benar-benar ada di bawah sepatu tersebut. Karena itu, dalam proyek Digitalisasi Arsip Budaya Desa, **file
   master asli wajib disimpan tanpa perubahan**, sedangkan hasil restorasi disimpan sebagai versi turunan yang diberi
   label dan dicatat riwayat pengolahannya.

# Referensi

1. Kawin Cai. *Wikipedia bahasa Indonesia*. https://id.wikipedia.org/wiki/Kawin_Cai
2. PPID Kabupaten Kuningan. *Masyarakat Babakan Mulya Jalaksana Gelar Tradisi Kawin Cai*. https://ppid.kuningankab.go.id/artikel/masyarakat-babakan-mulya-jalaksana-gelar-tradisi-kawin-cai
3. Pemerintah Kabupaten Kuningan. *Tradisi Kawin Cai*. https://kuningankab.go.id/home/tradisi-kawin-cai/
4. detikTravel. *Kawin Cai, Upacara Adat Masyarakat Jalaksana untuk Memohon Turunnya Hujan*. https://travel.detik.com/travel-news/d-5747493/kawin-cai-upacara-adat-masyarakat-jalaksana-untuk-memohon-turunnya-hujan
5. Kumparan. *Mengenal Kawin Cai, Tradisi Warisan Kerajaan Cibulan di Kuningan*. https://kumparan.com/ciremaitoday/mengenal-kawin-cai-tradisi-warisan-kerajaan-cibulan-di-kuningan-1sAWrqiGRLh
6. *Peran Adat dan Pensakralan Mata Air terhadap Konservasi Air di Lereng Ciremai*. Jurnal Biologi Indonesia. https://biologyjournal.brin.go.id/index.php/jurnal_biologi_indonesia/article/view/3188
7. Telea, A. (2004). An Image Inpainting Technique Based on the Fast Marching Method. *Journal of Graphics Tools*, 9(1), 23–34.
8. Criminisi, A., Pérez, P., & Toyama, K. (2004). Region Filling and Object Removal by Exemplar-Based Image Inpainting. *IEEE Transactions on Image Processing*, 13(9), 1200–1212.
9. Pérez, P., Gangnet, M., & Blake, A. (2003). Poisson Image Editing. *ACM Transactions on Graphics*, 22(3), 313–318.
10. Zuiderveld, K. (1994). Contrast Limited Adaptive Histogram Equalization. *Graphics Gems IV*, 474–485.
11. Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
