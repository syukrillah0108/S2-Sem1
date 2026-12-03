# Transkrip Video

Aplikasi HTML + CSS + JS untuk mentranskrip video/audio langsung di Google Chrome
memakai mesin pengenal suara bawaan Chrome (Web Speech API). Tanpa server, tanpa instalasi,
dan file tidak diunggah ke mana pun.

## Cara pakai

1. Buka `index.html` dengan **Google Chrome** (klik dua kali, atau seret ke jendela Chrome).
2. Pilih atau seret file video/audio (mp4, webm, mkv, mp3, m4a, wav …).
3. Atur **Bahasa** (default Indonesia) dan **Jalur paralel** (default 4).
4. Klik **▶ Mulai transkrip**. Biarkan tab tetap terbuka sampai selesai.
5. Periksa hasilnya. Teks bisa langsung diedit, dan klik `[mm:ss]` untuk memutar video dari titik itu.
6. **⬇ Unduh** sebagai TXT, Markdown, SRT/VTT (subtitle), atau JSON.

Transkrip tersimpan otomatis di browser. Jika file yang sama dibuka lagi, muncul tombol **Pulihkan**.

## Offline (tanpa internet)

| Mesin | Butuh internet? | Catatan |
|---|---|---|
| **Offline (on-device)** | Hanya **sekali**, untuk mengunduh paket bahasa (±30 detik) | Diproses di komputer sendiri |
| **Online (server Google)** | Ya, selama proses berjalan | Audio dikirim ke Google |

- Mode **Otomatis** memakai offline jika paket bahasanya ada, dan pindah ke online jika tidak.
- Paket offline diunduh otomatis saat pertama kali menekan Mulai dalam keadaan online.
  Setelah itu cukup buka `index.html`, dan proses jalan walau tanpa internet.
- Bahasa Indonesia sudah tersedia offline di Chrome 158. Bahasa lain cek di keterangan bawah pilihan "Mesin".

## Kecepatan

Proses berjalan seiring waktu putar audio. **Jalur paralel** membagi file menjadi beberapa bagian
yang ditranskrip bersamaan. Misalnya video 45 menit dengan 4 jalur selesai ±12 menit.
Menaikkan "Kecepatan" putar ke 1,5× menurunkan akurasi (banyak kata hilang), jadi lebih baik tambah jalur.

## Mulai dari / Sampai

Isi untuk mentranskrip sebagian saja, atau untuk melanjutkan proses yang terhenti.
Kolom "Mulai dari" otomatis terisi posisi terakhir setelah tombol Selesai atau Pulihkan.

## Syarat

- Google Chrome **139+** (diuji di Chrome 158, Linux). Browser lain (Firefox, Safari) tidak didukung.
- File yang bisa diputar Chrome. Jika tidak bisa, konversi dulu, misalnya
  `ffmpeg -i input.mkv -vn -c:a aac output.m4a`.

## Struktur

```
index.html       tampilan
css/style.css    gaya (mendukung mode gelap)
js/util.js       fungsi bantu (format waktu, unduh, salin)
js/engine.js     mesin: jalur paralel + SpeechRecognition + penggabungan hasil antarjalur
js/export.js     ekspor TXT / MD / SRT / VTT / JSON
js/app.js        logika antarmuka
```

Cara kerja: setiap jalur memutar sebagian file lewat elemen `<audio>` → WebAudio (tidak keluar ke speaker)
→ `MediaStreamTrack` → `SpeechRecognition.start(track)`. Antarjalur ada tumpang-tindih ±10 detik,
lalu hasilnya digabung sehingga kalimat di sambungan tidak terpotong atau dobel.
