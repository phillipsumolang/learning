# Simulasi CAT SKD CPNS & Pelacak Progress Nilai

Aplikasi web latihan ujian **Seleksi Kompetensi Dasar (SKD) CPNS** berstandar **CAT BKN (KepmenPANRB Nomor 674 Tahun 2026)** lengkap dengan pembahasan tiap soal dan pemantauan grafik perkembangan nilai setiap selesai latihan.

## Fitur Utama

- **Bank 125 Soal HOTS + Pembahasan Lengkap**:
  - **35 Soal TWK**: Nasionalisme, Integritas, Bela Negara, Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), dan Bahasa Negara.
  - **40 Soal TIU**: Verbal (Analogi, Silogisme, Analitis), Numerik (Berhitung, Deret Angka, Perbandingan Kuantitatif, Soal Cerita), dan Figural berbasis SVG.
  - **50 Soal TKP**: Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, dan Anti Radikalisme (skala bobot `1–5` di tiap opsi A–E).
- **Mode Simulasi CAT & Mode Belajar**:
  - **Simulasi CAT SKD Penuh (110 Soal / 100 Menit)** dengan timer hitung mundur akurat, penanda *Ragu-Ragu*, filter nomor soal, pintasan keyboard (`A–E`, `←/→`, `R`), dan *auto-save* sesi bila halaman tertutup/ter-refresh.
  - **Tryout Sprint 30 Soal (25 Menit)** & **Latihan Fokus per Subtes (TWK / TIU / TKP)** dengan opsi *Mode Belajar* (cek kunci dan pembahasan langsung).
  - **Latihan Adaptif Berbasis Riwayat**: satu klik untuk melatih sub-materi terlemah, mengulang soal yang salah/kosong dari ujian sebelumnya, atau mengerjakan soal bank yang belum pernah dijawab.
- **Analitik Progress & Evaluasi Mendalam**:
  - Grafik SVG interaktif tren perkembangan skor **Total SKD**, **TWK**, **TIU**, dan **TKP** beserta garis ambang resmi dan **Target Skor** pribadi + hitung mundur **Tanggal Ujian**.
  - **Evaluasi Jarak Aman Ambang Batas** (mendeteksi kelulusan tipis yang rawan), **Analisis Kecepatan per Soal**, serta **Peta Nomor Jawaban** interaktif di halaman pembahasan.
  - Peta penguasaan seluruh **19 sub-materi** per kategori, **Kalender Konsistensi (Streak 8 Minggu)**, dan pelacak cakupan bank soal.
  - Riwayat lengkap responsif (tabel desktop & kartu mobile), tema **Terang / Gelap**, dan penyimpanan otomatis di `localStorage` lengkap dengan **Export & Import JSON**.

## Menjalankan Secara Lokal

Karena dibangun dengan HTML5, Vanilla CSS, dan ES Modules murni tanpa *build step*, cukup jalankan server statis apa pun dari direktori repositori:

```bash
python3 -m http.server 3000
```

Lalu buka `http://localhost:3000` di browser.

## Menjalankan Pengujian Otomatis

```bash
node --test tests/verify.mjs
```

## Publikasi ke GitHub Pages

1. Push cabang `main` ke repositori GitHub Anda.
2. Buka **Settings → Pages** di GitHub.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
