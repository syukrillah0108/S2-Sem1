---
pagetitle: "Resume Video Gradient Boosting"
lang: id
---

::: cover
<p class="kicker">Tugas · Advanced Machine Learning</p>

# Resume Video Gradient Boosting

<p class="subtitle">StatQuest with Josh Starmer — <i>Gradient Boost</i> Part 1 (Regression Main Ideas), Part 2 (Regression Details), Part 3 (Classification)</p>

<table class="anggota">
<thead><tr><th>No</th><th>Nama</th><th>NIM</th></tr></thead>
<tbody>
<tr><td>1</td><td>Ida Bagus Gede Wahyu Suyoga</td><td>262011026</td></tr>
<tr><td>2</td><td>Shri Khubayan Kusuma</td><td>262011037</td></tr>
<tr><td>3</td><td>Syukrillah</td><td>26201104</td></tr>
</tbody>
</table>

<p class="meta"><b>Dosen pengampu:</b> Assoc. Prof. Dr. Gede Angga Pradipta, S.T., M.Eng.<br>
Program Studi Magister Sistem Informasi · ITB STIKOM Bali · Desember 2026</p>
:::

## 1. Pendahuluan

*Gradient Boosting* adalah metode *ensemble* yang membangun model prediksi secara **bertahap**. Model dimulai dari satu tebakan sederhana. Setiap langkah lalu menambahkan satu pohon keputusan kecil yang belajar dari **kesalahan (residual)** model sebelumnya. Kontribusi tiap pohon diperkecil dengan *learning rate*, sehingga model bergerak ke jawaban yang benar lewat banyak langkah kecil.

Video StatQuest yang dipelajari terdiri atas tiga bagian:

| Bagian | Judul | Durasi | Fokus |
|---|---|---|---|
| Part 1 | *Regression Main Ideas* | ±15 menit | Intuisi gradient boost untuk memprediksi nilai kontinu (berat badan) |
| Part 2 | *Regression Details* | ±26 menit | Algoritma asli langkah demi langkah beserta matematikanya |
| Part 3 | *Classification* | ±16 menit | Gradient boost untuk klasifikasi (suka film *Troll 2* atau tidak) |

Video mengasumsikan penonton sudah memahami *decision tree*, AdaBoost, *bias–variance trade-off*, regresi logistik, dan *gradient descent*. Menurut video, algoritma gradient boost tampak rumit karena bisa dikonfigurasi dengan banyak cara. Pada praktiknya, ±99% penggunaan hanya memakai satu konfigurasi untuk regresi dan satu untuk klasifikasi. Kedua konfigurasi itulah yang dibahas.

## 2. Part 1 — Ide Utama Gradient Boost untuk Regresi

### 2.1 Perbandingan dengan AdaBoost

| Aspek | AdaBoost | Gradient Boost |
|---|---|---|
| Titik awal | Langsung membuat *stump* (pohon 1 cabang) | Satu **daun** berisi tebakan awal (rata-rata) |
| Ukuran pohon | Hanya *stump* | Lebih besar dari stump, tetapi tetap dibatasi (contoh: 4 daun; praktik 8–32 daun) |
| Dasar pohon berikutnya | Kesalahan pohon sebelumnya | Kesalahan (residual) pohon sebelumnya |
| Bobot pohon | Berbeda-beda (*amount of say* sesuai kinerja) | **Sama** untuk semua pohon (*learning rate*) |
| Berhenti | Jumlah stump tercapai / fit sempurna | Jumlah pohon tercapai / pohon tambahan tidak memperbaiki fit |

### 2.2 Langkah-langkah (contoh: memprediksi berat dari tinggi, warna favorit, dan gender 6 orang)

1. **Tebakan awal.** Untuk regresi, tebakan pertama adalah rata-rata berat, yaitu **71,2 kg** untuk semua orang.
2. **Hitung pseudo-residual**, yaitu selisih nilai observasi dan prediksi. Contoh orang pertama: $88 - 71{,}2 = 16{,}8$. Istilah *pseudo* mengingatkan bahwa ini gradient boost, bukan regresi linear.
3. **Bangun pohon untuk memprediksi residual** (bukan berat aslinya) dengan fitur tinggi, warna, dan gender. Jumlah daun dibatasi, sehingga daun lebih sedikit daripada residual. Bila beberapa residual jatuh ke daun yang sama, nilainya diganti dengan **rata-ratanya**.
4. **Gabungkan daun awal dan pohon.** Tanpa pengecilan, prediksi orang pertama menjadi $71{,}2 + 16{,}8 = 88$, persis sama dengan observasi. Hasil ini justru buruk: model terlalu pas dengan data latih (*bias* rendah, *variance* tinggi).
5. **Gunakan *learning rate* ($\nu$, antara 0 dan 1)** untuk memperkecil kontribusi pohon. Dengan $\nu = 0{,}1$: $71{,}2 + 0{,}1 \times 16{,}8 = 72{,}9$. Prediksi ini sedikit lebih dekat ke 88 daripada 71,2. Menurut Jerome Friedman, penemu gradient boost, banyak langkah kecil ke arah yang benar menghasilkan prediksi yang lebih baik pada data uji (variance lebih rendah).
6. **Ulangi.** Hitung residual baru dari prediksi terbaru (orang pertama: $88 - 72{,}9 = 15{,}1$), lalu bangun pohon baru. Setelah dua pohon: $71{,}2 + 0{,}1(16{,}8) + 0{,}1(15{,}1) = 74{,}4$. Setiap pohon yang ditambahkan membuat residual makin kecil.
7. **Berhenti** saat jumlah pohon maksimum tercapai atau penambahan pohon tidak lagi mengecilkan residual secara berarti.
8. **Prediksi data baru**: tebakan awal + $\nu \times$ output pohon 1 + $\nu \times$ output pohon 2 + … Pada contoh video, hasilnya 70 kg.

![Replikasi contoh Part 1 di notebook kelompok: residual setiap orang mengecil setiap kali pohon ditambahkan (kiri). Dengan learning rate 1,0, data latih langsung pas sempurna (kanan), gejala *overfitting* yang dihindari dengan learning rate kecil.](../gambar/toy_regresi_residual.png)

## 3. Part 2 — Detail Algoritma Gradient Boost untuk Regresi

Part 2 membahas algoritma asli secara formal dengan data yang lebih kecil: tinggi, warna favorit, gender, dan berat **3 orang** (88, 76, dan 56 kg). Karena hanya ada 3 sampel, pohon yang dipakai berupa *stump* (2 daun). Pada praktiknya gradient boost memakai pohon yang lebih besar.

### 3.1 Input: data dan *loss function* yang dapat diturunkan

Data ditulis sebagai $\{(x_i, y_i)\}_{i=1}^{n}$. Di sini $x_i$ adalah baris fitur, $y_i$ adalah berat, dan $n = 3$. *Loss function* yang paling umum untuk regresi adalah

$$L\big(y_i, F(x_i)\big) = \tfrac{1}{2}\big(y_i - F(x_i)\big)^2 .$$

Tanpa $\tfrac12$, rumus ini sama dengan *squared residual* pada regresi linear. Faktor $\tfrac12$ tidak mengubah model mana yang terbaik. Faktor itu dipakai karena turunannya menjadi sederhana: dengan *chain rule*, angka 2 hasil penurunan saling menghapus dengan $\tfrac12$, sehingga

$$\frac{\partial L}{\partial F} = -\big(y_i - F(x_i)\big),$$

yaitu **residual negatif**. Gradient boost sering memakai turunan ini.

### 3.2 Langkah 1 — Inisialisasi model dengan nilai konstan

$$F_0(x) = \arg\min_{\gamma} \sum_{i=1}^{n} L(y_i, \gamma)$$

Kita mencari satu nilai prediksi $\gamma$ yang meminimalkan total loss. Turunan dijumlahkan dan disamakan dengan nol, sehingga $\gamma$ = **rata-rata** observasi. Pada contoh, $F_0(x) = 73{,}3$, berupa satu daun yang memprediksi semua orang berberat 73,3 kg.

### 3.3 Langkah 2 — *Loop* membuat pohon, $m = 1, \dots, M$ (praktik umum $M = 100$)

#### (A) Hitung pseudo-residual

$$r_{im} = -\left[\frac{\partial L\big(y_i, F(x_i)\big)}{\partial F(x_i)}\right]_{F = F_{m-1}} = y_i - F_{m-1}(x_i)$$

Untuk $m = 1$: $r_{1,1} = 88 - 73{,}3 = 14{,}7$, $r_{2,1} = 2{,}7$, $r_{3,1} = -17{,}3$. **Turunan inilah "gradient" yang menjadi nama metode.** Dengan loss ini hasilnya residual biasa. Dengan loss lain hasilnya hanya *mirip* residual, sehingga disebut *pseudo-residual*.

#### (B) Latih pohon regresi ke $r_{im}$

Setiap daun diberi label sebagai *terminal region* $R_{jm}$ ($j = 1, \dots, J_m$). Pada contoh, orang ke-3 (tinggi < 1,55) masuk ke $R_{1,1}$, sedangkan orang ke-1 dan ke-2 masuk ke $R_{2,1}$.

#### (C) Hitung nilai output setiap daun

$$\gamma_{jm} = \arg\min_{\gamma} \sum_{x_i \in R_{jm}} L\big(y_i, F_{m-1}(x_i) + \gamma\big)$$

Langkah ini mirip Langkah 1, dengan dua perbedaan: prediksi sebelumnya ikut diperhitungkan, dan penjumlahan hanya mencakup sampel di daun tersebut. Untuk loss kuadrat, solusinya adalah **rata-rata residual di daun**: $\gamma_{1,1} = -17{,}3$ dan $\gamma_{2,1} = (14{,}7 + 2{,}7)/2 = 8{,}7$.

#### (D) Perbarui prediksi

$$F_m(x) = F_{m-1}(x) + \nu \sum_{j=1}^{J_m} \gamma_{jm}\, I(x \in R_{jm})$$

Dengan $\nu = 0{,}1$: $F_1(x_1) = 73{,}3 + 0{,}1 \times 8{,}7 = 74{,}2$, $F_1(x_2) = 74{,}2$, dan $F_1(x_3) = 73{,}3 + 0{,}1 \times (-17{,}3) = 71{,}6$. Ketiga prediksi lebih dekat ke nilai observasi. Langkah A–D lalu diulang untuk $m = 2,\ 3,\ \dots,\ M$.

### 3.4 Langkah 3 — Output

Output algoritma adalah $F_M(x)$. Dengan $M = 2$, prediksi untuk orang baru adalah $73{,}3 + 0{,}1(-17{,}3) + 0{,}1(-15{,}6) \approx 70$ kg.

## 4. Part 3 — Gradient Boost untuk Klasifikasi

Contoh Part 3 memakai data 6 orang (suka popcorn, umur, warna favorit). Target-nya adalah apakah orang itu menyukai film *Troll 2*: 4 orang suka dan 2 tidak. Klasifikasi dengan gradient boost banyak kemiripannya dengan **regresi logistik**.

1. **Prediksi awal = log(odds)**, padanan "rata-rata" dalam regresi logistik: $\log(4/2) = 0{,}69$.
2. **Ubah ke probabilitas** dengan fungsi logistik:
   $$p = \frac{e^{\log(\text{odds})}}{1 + e^{\log(\text{odds})}} = 0{,}67.$$
   Karena $p > 0{,}5$, semua orang diklasifikasikan "suka *Troll 2*". Ambang 0,5 umum dipakai, tetapi nilai lain juga boleh (lihat ROC dan AUC).
3. **Pseudo-residual** = observasi − probabilitas prediksi. Observasi bernilai 1 (suka) atau 0 (tidak), sehingga residualnya $1 - 0{,}7 = 0{,}3$ atau $0 - 0{,}7 = -0{,}7$ (video membulatkan $p$ menjadi 0,7).
4. **Bangun pohon** dengan fitur popcorn, umur, dan warna untuk memprediksi residual. Pada contoh, pohon dibatasi 3 daun (praktik 8–32).
5. **Nilai output daun perlu ditransformasi.** Prediksi model berada dalam satuan log(odds), sedangkan residual berasal dari probabilitas, sehingga keduanya tidak bisa langsung dijumlahkan. Transformasi yang paling umum:
   $$\gamma_j = \frac{\sum_{i \in R_j} r_i}{\sum_{i \in R_j} p_i\,(1 - p_i)}$$
   Pembilangnya adalah jumlah residual di daun. Penyebutnya adalah jumlah $p_i(1-p_i)$, dengan $p_i$ = probabilitas prediksi **sebelumnya** untuk sampel tersebut. Penurunan rumus ini dibahas pada Part 4. Contoh dari video:
   - daun dengan satu residual: $\dfrac{-0{,}7}{0{,}7 \times 0{,}3} = -3{,}3$;
   - daun dengan dua residual menghasilkan $-1$;
   - daun dengan tiga residual menghasilkan $1{,}4$.
6. **Perbarui log(odds)** dengan *learning rate*. Video memakai $\nu = 0{,}8$ agar efeknya terlihat; yang umum dipakai adalah 0,1.
   - Orang pertama: $0{,}7 + 0{,}8 \times 1{,}4 = 1{,}8$, menjadi $p = 0{,}9$. Ini langkah kecil ke arah yang benar.
   - Orang kedua: $0{,}7 + 0{,}8 \times (-1) = -0{,}1$, menjadi $p = 0{,}5$. Prediksi ini justru **lebih buruk**, dan ini salah satu alasan dibutuhkan banyak pohon, bukan satu.
7. **Ulangi.** Hitung residual baru dari probabilitas terbaru, yang kini berbeda untuk setiap orang, lalu bangun pohon kedua. Rumus daun kini memakai probabilitas terakhir masing-masing sampel. Pada contoh, output daun pohon kedua antara lain $-2$ dan $0{,}6$. Proses diulang sampai jumlah pohon maksimum tercapai atau residual menjadi sangat kecil.
8. **Klasifikasi data baru**: log(odds) = daun awal + $\nu \times$ output pohon 1 + $\nu \times$ output pohon 2 = $2{,}3$, menjadi $p = 0{,}9 > 0{,}5$, sehingga orang tersebut diklasifikasikan **suka *Troll 2***.

## 5. Ringkasan: Regresi vs Klasifikasi

| Komponen | Regresi | Klasifikasi (biner) |
|---|---|---|
| Loss function | $\tfrac12(y - F)^2$ | *negative log-likelihood* (regresi logistik) |
| Prediksi awal $F_0$ | rata-rata $y$ | $\log(\text{odds}) = \log\frac{\#\text{positif}}{\#\text{negatif}}$ |
| Pseudo-residual | $y - F_{m-1}(x)$ | $y - p$, dengan $p = \sigma(F_{m-1}(x))$ |
| Output daun $\gamma_j$ | rata-rata residual di daun | $\sum r_i \,/\, \sum p_i(1-p_i)$ |
| Update | $F_m = F_{m-1} + \nu\gamma$ | $F_m = F_{m-1} + \nu\gamma$ (satuan log-odds) |
| Prediksi akhir | $F_M(x)$ | $p = \dfrac{e^{F_M}}{1+e^{F_M}}$, kelas positif jika $p >$ ambang |

**Hyperparameter utama** yang disebut di video:

- jumlah pohon $M$, umumnya 100 atau lebih;
- *learning rate* $\nu$, umumnya 0,1 (nilai kecil = langkah kecil yang lebih stabil);
- jumlah daun maksimum per pohon, umumnya 8–32;
- ambang klasifikasi, umumnya 0,5.

## 6. Penerapan pada Dataset (ringkasan implementasi)

Algoritma di atas diimplementasikan dari nol dalam Python (notebook `Gradient_Boosting_Bank_Marketing.ipynb`) dan diterapkan pada dataset **UCI Bank Marketing** (`bank-full.csv`, 45.211 nasabah; target: berlangganan deposito berjangka, ±11,7% "yes"). Fitur `duration` dibuang karena baru diketahui setelah telepon selesai, sehingga bocor ke target.

- **Validasi implementasi.** Pada data contoh di video, notebook menghasilkan angka yang sama: 71,2 → 72,9 → 74,4 (Part 1); 74,2 / 74,2 / 71,6 (Part 2); log(odds) 0,69 dan $p = 0{,}67$ (Part 3). Pada Bank Marketing, probabilitasnya identik dengan `GradientBoostingClassifier` scikit-learn (selisih maksimum $8 \times 10^{-15}$).
- **Pengaruh learning rate** (gambar di bawah). Dengan $\nu = 1{,}0$, model langsung overfit. Dengan $\nu = 0{,}1$, log-loss validasi terendah tercapai setelah ±200 pohon. Hasil ini sejalan dengan pesan video tentang langkah-langkah kecil.
- **Hasil uji** (20% data, ambang dipilih dari data validasi):

| Model | ROC-AUC | PR-AUC | F1 |
|---|---|---|---|
| Dummy (proporsi kelas) | 0,500 | 0,117 | 0,000 |
| Regresi logistik | 0,772 | 0,411 | 0,453 |
| **Gradient boosting (implementasi sendiri; 93 pohon, 16 daun, $\nu$ = 0,1)** | **0,802** | **0,458** | **0,500** |
| XGBoost (parameter sama) | 0,802 | 0,469 | 0,503 |

![Log-loss data latih dan validasi Bank Marketing terhadap jumlah pohon untuk beberapa learning rate. Learning rate 1,0 langsung keluar dari grafik karena overfit.](../gambar/bank_learning_rate.png)

## 7. Kesimpulan

1. Gradient boosting membangun model secara aditif: **daun awal** (rata-rata atau log-odds), lalu **pohon-pohon kecil** yang masing-masing memprediksi residual model sebelumnya. Setiap pohon dikalikan *learning rate* yang sama.
2. Nama *gradient* berasal dari pseudo-residual, yaitu turunan negatif *loss function* terhadap prediksi. Karena itu algoritma yang sama dapat dipakai untuk regresi maupun klasifikasi cukup dengan mengganti loss function.
3. Untuk regresi, output daun = rata-rata residual. Untuk klasifikasi, output daun perlu ditransformasi menjadi $\sum r / \sum p(1-p)$ agar berada dalam satuan log(odds).
4. *Learning rate* kecil dan banyak pohon menukar kecepatan dengan generalisasi yang lebih baik. Ukuran pohon dibatasi (8–32 daun) agar setiap pohon tetap *weak learner*.

## Referensi

1. Starmer, J. *Gradient Boost Part 1 (of 4): Regression Main Ideas*. StatQuest with Josh Starmer [video], YouTube.
2. Starmer, J. *Gradient Boost Part 2 (of 4): Regression Details*. StatQuest with Josh Starmer [video], YouTube.
3. Starmer, J. *Gradient Boost Part 3 (of 4): Classification*. StatQuest with Josh Starmer [video], YouTube.
4. Friedman, J. H. (2001). Greedy function approximation: A gradient boosting machine. *Annals of Statistics*, 29(5), 1189–1232.
5. Moro, S., Cortez, P., & Rita, P. (2014). A data-driven approach to predict the success of bank telemarketing. *Decision Support Systems*, 62, 22–31.
