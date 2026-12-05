/**
 * Bank Soal Tes Intelegensia Umum (TIU) SKD CPNS — Standar CAT BKN
 * Total: 55 Soal (9 Subtopik: Verbal, Numerik Berhitung/Rasio/Deret Angka & Huruf/Soal Cerita, & Figural SVG)
 */

export const QUESTIONS_TIU = [
  // =========================================================================
  // 1. VERBAL - ANALOGI (tiu-01 s.d. tiu-05)
  // =========================================================================
  {
    id: 'tiu-01',
    category: 'TIU',
    subtopic: 'Verbal - Analogi',
    question: 'Perhatikan kalimat berikut: "Dokter menggunakan stetoskop untuk memeriksa detak jantung pasien." Hubungan antarobjek pada kalimat tersebut paling setara dengan hubungan pada kalimat ...',
    svg: null,
    options: [
      { key: 'A', text: 'Petani menggunakan cangkul untuk memanen padi di sawah.', svg: null },
      { key: 'B', text: 'Astronom menggunakan teleskop untuk mengamati benda langit.', svg: null },
      { key: 'C', text: 'Penulis menggunakan kertas untuk menerbitkan novel fiksi.', svg: null },
      { key: 'D', text: 'Sopir menggunakan bensin untuk mengemudikan bus antarkota.', svg: null },
      { key: 'E', text: 'Pelukis menggunakan pameran untuk menjual lukisan kanvas.', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah analisis: Kalimat soal memuat pola hubungan [Profesi] menggunakan [instrumen pengamatan/pemeriksaan spesifik] untuk memeriksa/mengamati [objek sasaran]. Dokter (profesi) menggunakan stetoskop (instrumen akustik pemeriksa) untuk memeriksa detak jantung pasien (objek). Pola yang setara adalah: Astronom (profesi) menggunakan teleskop (instrumen optik pengamat) untuk mengamati benda langit (objek). Opsi A salah karena cangkul bukan alat memanen padi; C salah karena kertas adalah media dan penerbitan dilakukan penerbit; D salah karena bensin adalah bahan bakar; E salah karena pameran adalah kegiatan/tempat, bukan instrumen.'
  },
  {
    id: 'tiu-02',
    category: 'TIU',
    subtopic: 'Verbal - Analogi',
    question: 'Perhatikan kalimat berikut: "Kekeringan berkepanjangan menyebabkan gagal panen di berbagai daerah pertanian." Pola hubungan sebab-akibat pada kalimat tersebut setara dengan kalimat ...',
    svg: null,
    options: [
      { key: 'A', text: 'Hujan deras terjadi setelah awan mendung menyelimuti langit kota.', svg: null },
      { key: 'B', text: 'Olahraga rutin dilakukan agar kebugaran tubuh tetap terjaga setiap hari.', svg: null },
      { key: 'C', text: 'Vaksinasi massal berhasil menekan angka penyebaran penyakit menular.', svg: null },
      { key: 'D', text: 'Inflasi tinggi mengakibatkan penurunan daya beli di kalangan masyarakat.', svg: null },
      { key: 'E', text: 'Gempa bumi tektonik diukur kekuatannya menggunakan seismograf digital.', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah analisis: Kalimat soal memiliki struktur kausalitas searah (sebab mendahului akibat) dengan nuansa [kondisi krisis/gangguan negatif] menyebabkan [dampak kerugian] pada [lingkup terdampak]. Opsi D memiliki struktur identik: Inflasi tinggi (kondisi gangguan ekonomi negatif) mengakibatkan penurunan daya beli (dampak merugikan) di kalangan masyarakat (lingkup terdampak). Opsi A urutannya terbalik (akibat disebut sebelum sebab); opsi B adalah hubungan tindakan-tujuan positif; opsi C adalah intervensi pencegahan berdampak positif; opsi E adalah hubungan fenomena dan alat ukur.'
  },
  {
    id: 'tiu-03',
    category: 'TIU',
    subtopic: 'Verbal - Analogi',
    question: 'Perhatikan kalimat berikut: "Ulat mengalami metamorfosis hingga berubah menjadi kupu-kupu." Hubungan tahapan perkembangan antara ulat dan kupu-kupu pada kalimat tersebut setara dengan hubungan pada kalimat ...',
    svg: null,
    options: [
      { key: 'A', text: 'Berudu mengalami pertumbuhan bertahap hingga berubah menjadi katak.', svg: null },
      { key: 'B', text: 'Kedelai mengalami proses fermentasi ragi hingga berubah menjadi tempe.', svg: null },
      { key: 'C', text: 'Kayu jati mengalami proses pemahatan hingga berubah menjadi kursi ukir.', svg: null },
      { key: 'D', text: 'Air tawar mengalami pendinginan ekstrem hingga berubah menjadi es batu.', svg: null },
      { key: 'E', text: 'Telur ayam mengalami proses penggorengan hingga berubah menjadi telur mata sapi.', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah analisis: Ulat adalah fase larva (muda) dalam siklus hidup biologis yang berkembang secara alami menjadi individu dewasa dari spesies yang sama, yaitu kupu-kupu. Hubungan siklus hidup biologis yang setara terdapat pada berudu (fase larva amfibi) yang tumbuh dan bermetamorfosis menjadi katak (fase dewasa). Opsi B dan E merupakan pengolahan bahan pangan, opsi C merupakan kerajinan bahan mentah menjadi perabot, dan opsi D merupakan perubahan wujud fisika benda mati.'
  },
  {
    id: 'tiu-04',
    category: 'TIU',
    subtopic: 'Verbal - Analogi',
    question: 'Perhatikan kalimat berikut: "Kepala sekolah memimpin guru-guru dalam rapat evaluasi pembelajaran di sekolah." Hubungan peran kepemimpinan, anggota tim, dan tempat bertugas pada kalimat tersebut setara dengan kalimat ...',
    svg: null,
    options: [
      { key: 'A', text: 'Wasit memimpin penonton dalam pertandingan sepak bola di stadion.', svg: null },
      { key: 'B', text: 'Presiden memimpin duta besar asing dalam sidang kabinet di istana.', svg: null },
      { key: 'C', text: 'Kasir memimpin pelanggan dalam antrean pembayaran di pasar swalayan.', svg: null },
      { key: 'D', text: 'Dokter spesialis memimpin pasien rawat inap dalam operasi di rumah sakit.', svg: null },
      { key: 'E', text: 'Nakhoda memimpin anak buah kapal dalam operasional pelayaran di kapal.', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah analisis: Struktur relasi kalimat soal adalah [Pemimpin tertinggi unit kerja] memimpin [personel/staf pelaksana bawahannya] dalam menjalankan tugas di [tempat kerja/unitnya]: Kepala sekolah -> guru-guru -> sekolah. Relasi yang persis setara adalah Nakhoda (pemimpin tertinggi kapal) memimpin anak buah kapal (awak/personel pelaksana di bawah komandonya) dalam operasional pelayaran di kapal (tempat bertugas). Opsi A, C, dan D salah karena penonton, pelanggan, dan pasien bukan bawahan struktural; opsi B salah karena duta besar asing bukan anggota kabinet presiden.'
  },
  {
    id: 'tiu-05',
    category: 'TIU',
    subtopic: 'Verbal - Analogi',
    question: 'Perhatikan kalimat berikut: "Helm dikenakan di kepala untuk melindungi pengendara dari benturan." Hubungan alat pelindung, bagian tubuh, dan fungsi proteksi pada kalimat tersebut setara dengan kalimat ...',
    svg: null,
    options: [
      { key: 'A', text: 'Kacamata baca dikenakan di mata untuk memperjelas tulisan berukuran kecil.', svg: null },
      { key: 'B', text: 'Jam tangan dikenakan di pergelangan tangan untuk menunjukkan waktu secara tepat.', svg: null },
      { key: 'C', text: 'Sarung tangan karet dikenakan di tangan untuk melindungi pekerja dari cairan kimia.', svg: null },
      { key: 'D', text: 'Kalung emas dikenakan di leher untuk memperindah penampilan saat pesta.', svg: null },
      { key: 'E', text: 'Payung lipat disimpan di dalam tas untuk mengantisipasi turunnya hujan.', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah analisis: Pola kalimat soal adalah [Alat Pelindung Diri (APD)] dikenakan di [bagian tubuh spesifik] untuk melindungi pemakai dari [bahaya fisik/lingkungan]. Helm (APD) -> kepala (bagian tubuh) -> melindungi dari benturan (bahaya). Kalimat yang setara adalah opsi C: Sarung tangan karet (APD) dikenakan di tangan (bagian tubuh) untuk melindungi pekerja dari cairan kimia (bahaya). Opsi A adalah alat bantu baca, B alat penunjuk waktu, D perhiasan estetika, dan E menyebutkan tas (bukan bagian tubuh).'
  },

  // =========================================================================
  // 2. VERBAL - SILOGISME (tiu-06 s.d. tiu-10)
  // =========================================================================
  {
    id: 'tiu-06',
    category: 'TIU',
    subtopic: 'Verbal - Silogisme',
    question: 'Premis 1: Jika nilai SKD melampaui ambang batas dan peringkat peserta masuk tiga kali jumlah formasi, maka peserta berhak mengikuti tahap SKB.\nPremis 2: Nilai SKD Dimas melampaui ambang batas dan peringkatnya masuk tiga kali jumlah formasi.\nKesimpulan yang tepat berdasarkan kedua premis tersebut adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Dimas pasti dinyatakan lulus menjadi CPNS pada tahun berjalan.', svg: null },
      { key: 'B', text: 'Semua peserta yang mengikuti tahap SKB memiliki nilai di atas Dimas.', svg: null },
      { key: 'C', text: 'Dimas berhak mengikuti tahap SKB.', svg: null },
      { key: 'D', text: 'Jika Dimas mengikuti tahap SKB, maka peringkatnya tertinggi di instansinya.', svg: null },
      { key: 'E', text: 'Peserta selain Dimas tidak berhak mengikuti tahap SKB.', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah deduksi (Modus Ponens): Misalkan P = "nilai SKD melampaui ambang batas", Q = "peringkat peserta masuk tiga kali jumlah formasi", dan R = "peserta berhak mengikuti tahap SKB". Premis 1 berbentuk implikasi (P ∧ Q) → R. Premis 2 menyatakan bahwa untuk Dimas berlaku (P ∧ Q). Berdasarkan kaidah Modus Ponens [(P ∧ Q) → R, dan (P ∧ Q), maka R], kesimpulan yang sah dan pasti benar adalah: "Dimas berhak mengikuti tahap SKB" (Opsi C).'
  },
  {
    id: 'tiu-07',
    category: 'TIU',
    subtopic: 'Verbal - Silogisme',
    question: 'Premis 1: Jika pengajuan kredit modal usaha disetujui bank, maka pemohon memiliki riwayat kredit lancar dan agunan yang memadai.\nPremis 2: Pak Budi tidak memiliki riwayat kredit lancar atau tidak memiliki agunan yang memadai.\nSimpulan yang paling tepat adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Pengajuan kredit modal usaha Pak Budi tidak disetujui bank.', svg: null },
      { key: 'B', text: 'Pengajuan kredit modal usaha Pak Budi tetap disetujui bank dengan bunga khusus.', svg: null },
      { key: 'C', text: 'Pak Budi sama sekali tidak memiliki riwayat kredit lancar maupun agunan.', svg: null },
      { key: 'D', text: 'Jika Pak Budi menyerahkan agunan tambahan, pengajuan kreditnya pasti disetujui.', svg: null },
      { key: 'E', text: 'Tidak dapat ditarik kesimpulan yang sah dari kedua premis tersebut.', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah deduksi (Hukum De Morgan + Modus Tollens): Misalkan P = "pengajuan kredit disetujui bank", Q = "pemohon memiliki riwayat kredit lancar", dan R = "pemohon memiliki agunan yang memadai". Premis 1: P → (Q ∧ R). Premis 2: ~Q ∨ ~R. Berdasarkan Hukum De Morgan, pernyataan (~Q ∨ ~R) ekuivalen dengan ~(Q ∧ R). Selanjutnya dengan kaidah Modus Tollens [P → (Q ∧ R), dan ~(Q ∧ R), maka ~P], diperoleh simpulan yang sah: "Pengajuan kredit modal usaha Pak Budi tidak disetujui bank" (Opsi A).'
  },
  {
    id: 'tiu-08',
    category: 'TIU',
    subtopic: 'Verbal - Silogisme',
    question: 'Premis 1: Jika pasokan bahan bakar lancar, maka operasional pembangkit listrik berlangsung stabil.\nPremis 2: Jika operasional pembangkit listrik berlangsung stabil, maka kegiatan produksi pabrik berjalan optimal.\nPernyataan yang ekuivalen dengan kesimpulan dari kedua premis di atas adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Jika pasokan bahan bakar tidak lancar, maka kegiatan produksi pabrik tidak berjalan optimal.', svg: null },
      { key: 'B', text: 'Jika kegiatan produksi pabrik berjalan optimal, maka pasokan bahan bakar lancar.', svg: null },
      { key: 'C', text: 'Jika operasional pembangkit listrik tidak stabil, maka kegiatan produksi pabrik tidak berjalan optimal.', svg: null },
      { key: 'D', text: 'Pasokan bahan bakar lancar dan kegiatan produksi pabrik berjalan optimal.', svg: null },
      { key: 'E', text: 'Jika kegiatan produksi pabrik tidak berjalan optimal, maka pasokan bahan bakar tidak lancar.', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah deduksi (Silogisme Hipotesis & Kontraposisi): Misalkan P = "pasokan bahan bakar lancar", Q = "operasional pembangkit listrik berlangsung stabil", dan R = "kegiatan produksi pabrik berjalan optimal". Dari Premis 1 (P → Q) dan Premis 2 (Q → R), menggunakan Silogisme Hipotesis diperoleh kesimpulan utama: P → R. Dalam logika proposisional, implikasi P → R hanya ekuivalen secara logis dengan kontraposisinya, yaitu ~R → ~P: "Jika kegiatan produksi pabrik tidak berjalan optimal, maka pasokan bahan bakar tidak lancar" (Opsi E). Opsi A adalah invers (~P → ~R) dan opsi B adalah konvers (R → P) yang merupakan sesat pikir logika.'
  },
  {
    id: 'tiu-09',
    category: 'TIU',
    subtopic: 'Verbal - Silogisme',
    question: 'Premis 1: Semua peserta pelatihan kepemimpinan wajib menyusun rancangan proyek perubahan.\nPremis 2: Sebagian pegawai bagian keuangan adalah peserta pelatihan kepemimpinan.\nKesimpulan yang tepat dari kedua premis tersebut adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Semua pegawai bagian keuangan wajib menyusun rancangan proyek perubahan.', svg: null },
      { key: 'B', text: 'Sebagian pegawai bagian keuangan wajib menyusun rancangan proyek perubahan.', svg: null },
      { key: 'C', text: 'Sebagian pegawai bagian keuangan tidak wajib menyusun rancangan proyek perubahan.', svg: null },
      { key: 'D', text: 'Semua yang wajib menyusun rancangan proyek perubahan berasal dari bagian keuangan.', svg: null },
      { key: 'E', text: 'Tidak ada pegawai bagian keuangan yang menyusun rancangan proyek perubahan.', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah deduksi (Silogisme Kategorik Berkuantor): Premis 1 menyatakan himpunan Peserta Pelatihan ⊆ Wajib Menyusun Proyek Perubahan (∀x: P(x) → W(x)). Premis 2 menyatakan adanya irisan tak kosong antara Pegawai Keuangan dan Peserta Pelatihan (∃x: K(x) ∧ P(x)). Karena setiap anggota P(x) pasti memenuhi W(x), maka anggota K(x) yang menjadi bagian dari P(x) tersebut juga pasti memenuhi W(x), yakni ∃x: K(x) ∧ W(x). Jadi: "Sebagian pegawai bagian keuangan wajib menyusun rancangan proyek perubahan" (Opsi B). Perhatikan bahwa Opsi C salah karena kuantor "sebagian" (minimal satu) tidak menjamin sisanya tidak wajib.'
  },
  {
    id: 'tiu-10',
    category: 'TIU',
    subtopic: 'Verbal - Silogisme',
    question: 'Premis 1: Semua dokumen rahasia negara disimpan di ruang arsip khusus berakses terbatas.\nPremis 2: Tidak satu pun berkas di meja resepsionis yang disimpan di ruang arsip khusus berakses terbatas.\nKesimpulan yang sah berdasarkan kedua premis di atas adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Sebagian berkas di meja resepsionis merupakan dokumen rahasia negara.', svg: null },
      { key: 'B', text: 'Semua berkas yang disimpan di ruang arsip khusus berakses terbatas adalah dokumen rahasia negara.', svg: null },
      { key: 'C', text: 'Sebagian dokumen rahasia negara diletakkan sementara di meja resepsionis.', svg: null },
      { key: 'D', text: 'Tidak ada berkas di meja resepsionis yang merupakan dokumen rahasia negara.', svg: null },
      { key: 'E', text: 'Semua berkas yang bukan dokumen rahasia negara diletakkan di meja resepsionis.', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah deduksi: Misalkan R(x) = "x adalah dokumen rahasia negara", A(x) = "x disimpan di ruang arsip khusus berakses terbatas", dan M(x) = "x adalah berkas di meja resepsionis". Premis 1: ∀x (R(x) → A(x)), yang kontraposisinya adalah ∀x (~A(x) → ~R(x)). Premis 2: ∀x (M(x) → ~A(x)). Dengan menggabungkan keduanya diperoleh ∀x (M(x) → ~R(x)), artinya setiap berkas di meja resepsionis pasti bukan dokumen rahasia negara, atau "Tidak ada berkas di meja resepsionis yang merupakan dokumen rahasia negara" (Opsi D).'
  },

  // =========================================================================
  // 3. VERBAL - ANALITIS (tiu-11 s.d. tiu-15)
  // =========================================================================
  {
    id: 'tiu-11',
    category: 'TIU',
    subtopic: 'Verbal - Analitis',
    question: 'Enam delegasi—Ardi, Bela, Citra, Dodi, Eka, dan Farah—duduk mengelilingi sebuah meja bundar dengan enam kursi berjarak sama menghadap ke pusat meja. Diketahui ketentuan posisi duduk sebagai berikut:\n(1) Ardi duduk tepat berhadapan dengan Dodi.\n(2) Eka duduk tepat di antara Ardi dan Farah (bersebelahan langsung dengan keduanya).\n(3) Bela tidak duduk bersebelahan dengan Dodi.\nBerdasarkan informasi tersebut, siapakah yang duduk tepat berhadapan dengan Farah?',
    svg: null,
    options: [
      { key: 'A', text: 'Ardi', svg: null },
      { key: 'B', text: 'Citra', svg: null },
      { key: 'C', text: 'Dodi', svg: null },
      { key: 'D', text: 'Bela', svg: null },
      { key: 'E', text: 'Eka', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah pemetaan kursi melingkar (nomor kursi 1 s.d. 6 berurutan melingkar, di mana kursi berhadapan berselisih 3 nomor: 1↔4, 2↔5, 3↔6): (1) Tempatkan Ardi di kursi 1, maka Dodi yang berhadapan dengannya berada di kursi 4. (2) Eka duduk tepat di antara Ardi (kursi 1) dan Farah; maka Eka harus di kursi 2 dan Farah di kursi 3 (atau secara simetris cermin: Eka di kursi 6 dan Farah di kursi 5). (3) Pada susunan pertama, sisa kursi kosong adalah kursi 5 dan kursi 6. Karena kursi 5 bersebelahan langsung dengan Dodi (kursi 4) sedangkan Bela tidak duduk bersebelahan dengan Dodi, maka Bela wajib menempati kursi 6 dan Citra menempati kursi 5. Susunan melingkar lengkapnya: 1-Ardi, 2-Eka, 3-Farah, 4-Dodi, 5-Citra, 6-Bela (pada susunan cermin hasilnya tetap identik secara relasional). Kursi 3 (Farah) tepat berhadapan dengan kursi 6 (Bela). Jadi yang duduk berhadapan dengan Farah adalah Bela (Opsi D).'
  },
  {
    id: 'tiu-12',
    category: 'TIU',
    subtopic: 'Verbal - Analitis',
    question: 'Lima narasumber seminar—Gita, Hadi, Indra, Jaka, dan Kiki—duduk berjajar dalam satu baris kursi bernomor 1 sampai 5 dari kiri ke kanan. Diketahui ketentuan berikut:\n(1) Indra duduk tepat di kursi nomor 3.\n(2) Gita duduk di kursi bernomor lebih kecil daripada Indra, tetapi tidak bersebelahan dengan Indra.\n(3) Kiki dan Jaka duduk pada dua kursi yang bersebelahan.\n(4) Kiki duduk bersebelahan langsung dengan Indra.\nUrutan duduk kelima narasumber dari kursi nomor 1 sampai kursi nomor 5 yang benar adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Gita, Kiki, Indra, Hadi, Jaka', svg: null },
      { key: 'B', text: 'Gita, Hadi, Indra, Kiki, Jaka', svg: null },
      { key: 'C', text: 'Hadi, Gita, Indra, Kiki, Jaka', svg: null },
      { key: 'D', text: 'Gita, Hadi, Indra, Jaka, Kiki', svg: null },
      { key: 'E', text: 'Kiki, Jaka, Indra, Gita, Hadi', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah penyusunan baris kursi [1, 2, 3, 4, 5]: Dari syarat (1), Kursi 3 = Indra. Dari syarat (2), kursi bernomor lebih kecil dari 3 adalah kursi 1 dan 2; karena Gita tidak bersebelahan dengan Indra (bukan kursi 2), maka Kursi 1 = Gita. Kursi yang tersisa adalah 2, 4, dan 5. Dari syarat (3), Kiki dan Jaka harus menempati dua kursi bersebelahan, sehingga satu-satunya pasangan kursi kosong yang bersebelahan adalah kursi 4 dan 5; akibatnya Kursi 2 pasti ditempati oleh Hadi. Dari syarat (4), Kiki bersebelahan dengan Indra (Kursi 3), sehingga Kursi 4 = Kiki dan Kursi 5 = Jaka. Urutan lengkap dari kursi 1 ke 5 adalah: Gita, Hadi, Indra, Kiki, Jaka (Opsi B).'
  },
  {
    id: 'tiu-13',
    category: 'TIU',
    subtopic: 'Verbal - Analitis',
    question: 'Tim auditor internal menjadwalkan inspeksi terhadap lima unit kerja—Gudang, Keuangan, Laboratorium, Produksi, dan Teknologi Informasi—selama lima hari kerja berturut-turut dari Senin sampai Jumat (satu unit per hari) dengan aturan:\n(1) Inspeksi unit Laboratorium dilaksanakan pada hari Rabu.\n(2) Inspeksi unit Gudang dilaksanakan tepat satu hari sebelum inspeksi unit Produksi.\n(3) Inspeksi unit Keuangan dilaksanakan pada salah satu hari sebelum inspeksi unit Laboratorium.\n(4) Inspeksi unit Teknologi Informasi dilaksanakan lebih awal daripada inspeksi unit Keuangan.\nBerdasarkan jadwal tersebut, unit kerja yang diinspeksi pada hari Jumat adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Gudang', svg: null },
      { key: 'B', text: 'Keuangan', svg: null },
      { key: 'C', text: 'Teknologi Informasi', svg: null },
      { key: 'D', text: 'Laboratorium', svg: null },
      { key: 'E', text: 'Produksi', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah deduksi jadwal [Senin, Selasa, Rabu, Kamis, Jumat]: (1) Rabu = Laboratorium. (3) Keuangan diinspeksi sebelum Rabu, artinya Keuangan berada di Senin atau Selasa. (4) Teknologi Informasi diinspeksi lebih awal daripada Keuangan, sehingga satu-satunya kemungkinan sebelum Rabu adalah: Senin = Teknologi Informasi dan Selasa = Keuangan. Kini tersisa hari Kamis dan Jumat. Berdasarkan syarat (2), Gudang diinspeksi tepat sehari sebelum Produksi, maka Kamis = Gudang dan Jumat = Produksi. Jadwal lengkap: Senin (Teknologi Informasi), Selasa (Keuangan), Rabu (Laboratorium), Kamis (Gudang), Jumat (Produksi). Jadi hari Jumat adalah unit Produksi (Opsi E).'
  },
  {
    id: 'tiu-14',
    category: 'TIU',
    subtopic: 'Verbal - Analitis',
    question: 'Enam pemohon paspor—Lina, Maman, Nina, Oki, Putri, dan Qori—dilayani satu per satu dalam antrean bernomor urut 1 (paling depan) sampai 6 (paling belakang). Diketahui:\n(1) Nina berada tepat pada urutan ke-4.\n(2) Lina dilayani lebih dahulu daripada Oki dan tepat terdapat satu orang di antara keduanya.\n(3) Putri berada tepat satu urutan di depan Qori.\n(4) Maman dilayani sebelum Nina.\nPemohon yang berada pada urutan ke-1 dan urutan ke-6 secara berturut-turut adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Lina dan Qori', svg: null },
      { key: 'B', text: 'Putri dan Maman', svg: null },
      { key: 'C', text: 'Maman dan Qori', svg: null },
      { key: 'D', text: 'Lina dan Oki', svg: null },
      { key: 'E', text: 'Putri dan Oki', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah analisis antrean [1, 2, 3, 4, 5, 6]: Dari syarat (1), urutan 4 = Nina. Dari syarat (2), pasangan (Lina, Oki) berselisih 2 nomor (Oki = Lina + 2). Karena nomor 4 sudah diisi Nina, pasangan (Lina, Oki) tidak mungkin (2, 4) maupun (4, 6), sehingga hanya mungkin (1, 3) atau (3, 5). Uji Kasus I: Jika (Lina, Oki) = (3, 5), maka slot kosong tersisa adalah {1, 2, 6}; syarat (3) mengharuskan Putri dan Qori berurutan langsung menjadi (1, 2), sehingga Maman terpaksa di urutan 6—ini melanggar syarat (4) bahwa Maman sebelum Nina (< 4). Uji Kasus II: (Lina, Oki) = (1, 3), slot kosong tersisa {2, 5, 6}. Agar Putri tepat di depan Qori (syarat 3), maka Putri = 5 dan Qori = 6, sedangkan Maman menempati urutan 2 (memenuhi syarat 4: 2 < 4). Urutan sah satu-satunya: 1-Lina, 2-Maman, 3-Oki, 4-Nina, 5-Putri, 6-Qori. Jadi urutan ke-1 dan ke-6 adalah Lina dan Qori (Opsi A).'
  },
  {
    id: 'tiu-15',
    category: 'TIU',
    subtopic: 'Verbal - Analitis',
    question: 'Sebuah kementerian menyusun urutan prioritas lima proyek strategis—Proyek P, Q, R, S, dan T—dari prioritas tertinggi hingga terendah tanpa ada peringkat yang sama. Diketahui:\n(1) Proyek R memiliki prioritas lebih tinggi daripada Proyek Q, tetapi lebih rendah daripada Proyek S.\n(2) Proyek P memiliki prioritas lebih rendah daripada Proyek Q.\n(3) Proyek T memiliki prioritas lebih rendah daripada Proyek S, namun lebih tinggi daripada Proyek R.\nApabila anggaran tahun berjalan hanya mencukupi untuk membiayai tiga proyek dengan prioritas tertinggi, maka proyek yang akan dibiayai adalah ...',
    svg: null,
    options: [
      { key: 'A', text: 'Proyek S, Proyek R, dan Proyek Q', svg: null },
      { key: 'B', text: 'Proyek T, Proyek R, dan Proyek P', svg: null },
      { key: 'C', text: 'Proyek S, Proyek T, dan Proyek R', svg: null },
      { key: 'D', text: 'Proyek S, Proyek T, dan Proyek Q', svg: null },
      { key: 'E', text: 'Proyek T, Proyek Q, dan Proyek P', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah pengurutan ketaksamaan prioritas: Dari syarat (1), diperoleh S > R > Q. Dari syarat (2), Q > P sehingga urutannya menjadi S > R > Q > P. Dari syarat (3), S > T > R (T berada di antara S dan R). Dengan menyisipkan T di antara S dan R, diperoleh urutan lengkap dari prioritas tertinggi ke terendah: S > T > R > Q > P. Maka tiga proyek dengan prioritas tertinggi adalah Proyek S, Proyek T, dan Proyek R (Opsi C).'
  },

  // =========================================================================
  // 4. NUMERIK - BERHITUNG (tiu-16 s.d. tiu-20)
  // =========================================================================
  {
    id: 'tiu-16',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Hasil dari (2¼ + 1,5) : (5/8) − (8/5 × 1,25) adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '4', svg: null },
      { key: 'B', text: '4,25', svg: null },
      { key: 'C', text: '4,5', svg: null },
      { key: 'D', text: '5', svg: null },
      { key: 'E', text: '5,5', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah perhitungan bertahap:\n1. Ubah ke pecahan biasa: 2¼ = 9/4, 1,5 = 3/2 = 6/4, dan 1,25 = 5/4.\n2. Hitung penjumlahan dalam kurung pertama: 9/4 + 6/4 = 15/4.\n3. Lakukan pembagian dengan 5/8: (15/4) : (5/8) = (15/4) × (8/5) = (15/5) × (8/4) = 3 × 2 = 6.\n4. Hitung perkalian dalam kurung kedua: (8/5) × (5/4) = 8/4 = 2.\n5. Kurangkan hasilnya: 6 − 2 = 4 (Opsi A).'
  },
  {
    id: 'tiu-17',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Nilai dari 37,5% dari 640 ditambah 12,5% dari 480 dikurangi 20% dari 350 adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '190', svg: null },
      { key: 'B', text: '205', svg: null },
      { key: 'C', text: '210', svg: null },
      { key: 'D', text: '220', svg: null },
      { key: 'E', text: '230', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah cepat menggunakan pecahan istimewa:\n1. Ingat konversi persentase ke pecahan: 37,5% = 3/8; 12,5% = 1/8; dan 20% = 1/5.\n2. Hitung suku pertama: (3/8) × 640 = 3 × 80 = 240.\n3. Hitung suku kedua: (1/8) × 480 = 60.\n4. Hitung suku ketiga: (1/5) × 350 = 70.\n5. Operasi akhir: 240 + 60 − 70 = 300 − 70 = 230 (Opsi E).'
  },
  {
    id: 'tiu-18',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Nilai dari (368² − 132²) / (236 × 25) adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '12', svg: null },
      { key: 'B', text: '16', svg: null },
      { key: 'C', text: '20', svg: null },
      { key: 'D', text: '24', svg: null },
      { key: 'E', text: '25', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah cepat menggunakan identitas selisih dua kuadrat a² − b² = (a + b)(a − b):\n1. Misalkan a = 368 dan b = 132.\n2. Hitung a + b = 368 + 132 = 500.\n3. Hitung a − b = 368 − 132 = 236.\n4. Substitusikan ke pembilang: (500 × 236) / (236 × 25).\n5. Sederhanakan faktor 236 pada pembilang dan penyebut: 500 / 25 = 20 (Opsi C).'
  },
  {
    id: 'tiu-19',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Hasil dari √0,0625 + (1,5 × 0,4) − (0,375 : 0,75) adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '0,125', svg: null },
      { key: 'B', text: '0,25', svg: null },
      { key: 'C', text: '0,30', svg: null },
      { key: 'D', text: '0,35', svg: null },
      { key: 'E', text: '0,85', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah perhitungan desimal dan akar kuadrat:\n1. √0,0625 = √(625 / 10.000) = 25 / 100 = 0,25 (hati-hati: 4 angka di belakang koma menghasilkan 2 angka di belakang koma setelah diakarkan).\n2. 1,5 × 0,4 = 0,60.\n3. 0,375 : 0,75 = 375 / 750 = 1/2 = 0,50.\n4. Jumlahkan seluruh bagian: 0,25 + 0,60 − 0,50 = 0,85 − 0,50 = 0,35 (Opsi D).'
  },
  {
    id: 'tiu-20',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Jika diketahui x + y = 12 dan x × y = 32, maka nilai dari x² + y² + 3xy adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '80', svg: null },
      { key: 'B', text: '176', svg: null },
      { key: 'C', text: '112', svg: null },
      { key: 'D', text: '208', svg: null },
      { key: 'E', text: '240', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah manipulasi aljabar cepat:\n1. Gunakan identitas kuadrat jumlah: (x + y)² = x² + 2xy + y², sehingga x² + y² = (x + y)² − 2xy.\n2. Maka bentuk x² + y² + 3xy = [(x + y)² − 2xy] + 3xy = (x + y)² + xy.\n3. Substitusikan nilai x + y = 12 dan xy = 32: 12² + 32 = 144 + 32 = 176.\n(Verifikasi langsung: bilangan yang memenuhi adalah x = 8 dan y = 4, sehingga 8² + 4² + 3(32) = 64 + 16 + 96 = 176. Jawaban yang benar adalah Opsi B.)'
  },

  // =========================================================================
  // 5. NUMERIK - DERET ANGKA (tiu-21 s.d. tiu-25)
  // =========================================================================
  {
    id: 'tiu-21',
    category: 'TIU',
    subtopic: 'Numerik - Deret Angka',
    question: 'Tentukan suku berikutnya dari deret angka berikut:\n4, 7, 13, 23, 38, 59, 87, ...',
    svg: null,
    options: [
      { key: 'A', text: '115', svg: null },
      { key: 'B', text: '119', svg: null },
      { key: 'C', text: '121', svg: null },
      { key: 'D', text: '122', svg: null },
      { key: 'E', text: '123', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah analisis deret bertingkat dua:\n- Deret utama: 4, 7, 13, 23, 38, 59, 87, ...\n- Selisih tingkat 1: +3, +6, +10, +15, +21, +28\n- Selisih tingkat 2: +3, +4, +5, +6, +7\nSelisih tingkat 2 bertambah 1 secara teratur, sehingga selisih tingkat 2 berikutnya adalah +8. Maka selisih tingkat 1 berikutnya adalah 28 + 8 = +36. Suku berikutnya pada deret utama adalah 87 + 36 = 123 (Opsi E).'
  },
  {
    id: 'tiu-22',
    category: 'TIU',
    subtopic: 'Numerik - Deret Angka',
    question: 'Tentukan dua suku berikutnya dari deret angka berikut:\n3, 45, 6, 40, 12, 35, 24, 30, ..., ...',
    svg: null,
    options: [
      { key: 'A', text: '36, 25', svg: null },
      { key: 'B', text: '48, 20', svg: null },
      { key: 'C', text: '48, 25', svg: null },
      { key: 'D', text: '42, 25', svg: null },
      { key: 'E', text: '48, 35', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah analisis deret larik ganda (dua sub-deret selang-seling):\n- Larik 1 (suku ke-1, 3, 5, 7, 9): 3, 6, 12, 24, ... memiliki pola dikali 2 (×2). Maka suku ke-9 = 24 × 2 = 48.\n- Larik 2 (suku ke-2, 4, 6, 8, 10): 45, 40, 35, 30, ... memiliki pola dikurangi 5 (−5). Maka suku ke-10 = 30 − 5 = 25.\nJadi dua suku berikutnya adalah 48, 25 (Opsi C).'
  },
  {
    id: 'tiu-23',
    category: 'TIU',
    subtopic: 'Numerik - Deret Angka',
    question: 'Tentukan angka yang tepat untuk melanjutkan deret berikut:\n2, 5, 7, 12, 19, 31, 50, ...',
    svg: null,
    options: [
      { key: 'A', text: '79', svg: null },
      { key: 'B', text: '81', svg: null },
      { key: 'C', text: '83', svg: null },
      { key: 'D', text: '89', svg: null },
      { key: 'E', text: '91', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah analisis deret pola Fibonacci (setiap suku mulai suku ke-3 merupakan hasil penjumlahan dua suku tepat sebelumnya, Un = U(n−2) + U(n−1)):\n- U3 = 2 + 5 = 7\n- U4 = 5 + 7 = 12\n- U5 = 7 + 12 = 19\n- U6 = 12 + 19 = 31\n- U7 = 19 + 31 = 50\n- U8 = 31 + 50 = 81 (Opsi B).'
  },
  {
    id: 'tiu-24',
    category: 'TIU',
    subtopic: 'Numerik - Deret Angka',
    question: 'Tentukan suku berikutnya dari deret angka berikut:\n4, 8, 11, 22, 25, 50, 53, ...',
    svg: null,
    options: [
      { key: 'A', text: '56', svg: null },
      { key: 'B', text: '100', svg: null },
      { key: 'C', text: '103', svg: null },
      { key: 'D', text: '106', svg: null },
      { key: 'E', text: '109', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah analisis pola operasi bergantian:\n- 4 → 8 (× 2)\n- 8 → 11 (+ 3)\n- 11 → 22 (× 2)\n- 22 → 25 (+ 3)\n- 25 → 50 (× 2)\n- 50 → 53 (+ 3)\nPola berulang secara konsisten: ×2, +3, ×2, +3, ×2, +3. Setelah operasi +3 (menghasilkan 53), operasi selanjutnya adalah ×2, sehingga suku berikutnya = 53 × 2 = 106 (Opsi D).'
  },
  {
    id: 'tiu-25',
    category: 'TIU',
    subtopic: 'Numerik - Deret Angka',
    question: 'Tentukan suku berikutnya dari deret angka berikut:\n2, 2, 4, 12, 48, 240, ...',
    svg: null,
    options: [
      { key: 'A', text: '1.440', svg: null },
      { key: 'B', text: '1.200', svg: null },
      { key: 'C', text: '960', svg: null },
      { key: 'D', text: '1.480', svg: null },
      { key: 'E', text: '1.680', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah analisis deret perkalian bertingkat:\n- 2 × 1 = 2\n- 2 × 2 = 4\n- 4 × 3 = 12\n- 12 × 4 = 48\n- 48 × 5 = 240\nPengali bertambah 1 pada setiap langkah (×1, ×2, ×3, ×4, ×5). Maka langkah berikutnya dikalikan 6: 240 × 6 = 1.440 (Opsi A).'
  },

  // =========================================================================
  // 6. NUMERIK - PERBANDINGAN KUANTITATIF (tiu-26 s.d. tiu-30)
  // =========================================================================
  {
    id: 'tiu-26',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Sebuah toko buku memberikan diskon bertingkat sebesar 20% kemudian ditambah lagi 10% (dari harga setelah diskon pertama) untuk sebuah buku referensi seharga Rp500.000,00.\nDiketahui:\nX = Total potongan harga (rupiah) dari diskon bertingkat 20% + 10% tersebut.\nY = Potongan harga tunggal sebesar 30% dari Rp500.000,00.\nManakah hubungan yang benar antara kuantitas X dan Y?',
    svg: null,
    options: [
      { key: 'A', text: 'X > Y', svg: null },
      { key: 'B', text: 'X < Y', svg: null },
      { key: 'C', text: 'X = Y', svg: null },
      { key: 'D', text: 'X = 2Y', svg: null },
      { key: 'E', text: 'Hubungan antara X dan Y tidak dapat ditentukan', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah perhitungan kuantitas X dan Y:\n1. Menghitung X (diskon bertingkat 20% lalu 10% dari Rp500.000):\n   - Potongan pertama = 20% × Rp500.000 = Rp100.000 (sisa harga Rp400.000).\n   - Potongan kedua = 10% × Rp400.000 = Rp40.000.\n   - Total potongan X = Rp100.000 + Rp40.000 = Rp140.000 (setara diskon tunggal 28%).\n2. Menghitung Y (diskon tunggal 30% dari Rp500.000):\n   - Y = 30% × Rp500.000 = Rp150.000.\n3. Karena Rp140.000 < Rp150.000, maka hubungan yang benar adalah X < Y (Opsi B).'
  },
  {
    id: 'tiu-27',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Sebuah mobil menempuh perjalanan sejauh 180 km dalam waktu 2 jam 15 menit.\nDiketahui:\nX = Kecepatan rata-rata mobil tersebut dalam satuan km/jam.\nY = 75\nManakah hubungan yang benar antara kuantitas X dan Y?',
    svg: null,
    options: [
      { key: 'A', text: 'X > Y', svg: null },
      { key: 'B', text: 'X < Y', svg: null },
      { key: 'C', text: 'X = Y', svg: null },
      { key: 'D', text: '2X = Y', svg: null },
      { key: 'E', text: 'Hubungan antara X dan Y tidak dapat ditentukan', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah perhitungan kuantitas X:\n1. Konversikan waktu 2 jam 15 menit ke dalam satuan jam secara tepat: 2 + (15/60) jam = 2 + 1/4 jam = 9/4 jam (2,25 jam).\n2. Hitung kecepatan rata-rata X = Jarak / Waktu = 180 / (9/4) = 180 × (4/9) = 20 × 4 = 80 (km/jam).\n3. Bandingkan X = 80 dengan Y = 75: karena 80 > 75, maka X > Y (Opsi A).'
  },
  {
    id: 'tiu-28',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Diketahui sistem persamaan linear dua variabel: 2p + 3q = 28 dan p − q = 4.\nApabila ditentukan kuantitas:\nX = p + q\nY = p − 2\nManakah hubungan yang benar antara kuantitas X dan Y?',
    svg: null,
    options: [
      { key: 'A', text: 'X < Y', svg: null },
      { key: 'B', text: 'X = Y', svg: null },
      { key: 'C', text: '2X = Y', svg: null },
      { key: 'D', text: 'X = 2Y', svg: null },
      { key: 'E', text: 'Hubungan antara X dan Y tidak dapat ditentukan', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah penyelesaian sistem persamaan:\n1. Dari p − q = 4, kalikan kedua ruas dengan 3 menjadi 3p − 3q = 12.\n2. Jumlahkan dengan persamaan pertama (2p + 3q = 28): (2p + 3p) + (3q − 3q) = 28 + 12 → 5p = 40 → p = 8.\n3. Substitusikan p = 8 ke p − q = 4: 8 − q = 4 → q = 4.\n4. Hitung kuantitas X dan Y:\n   - X = p + q = 8 + 4 = 12\n   - Y = p − 2 = 8 − 2 = 6\n5. Hubungan eksak antara X = 12 dan Y = 6 adalah 12 = 2 × 6, yaitu X = 2Y (Opsi D).'
  },
  {
    id: 'tiu-29',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Perhatikan definisi kuantitas X dan Y berikut:\nX = Nilai dari 37,5% × 160\nY = Rata-rata hitung dari lima bilangan: 42, 52, 60, 68, dan 78\nManakah hubungan yang benar antara kuantitas X dan Y?',
    svg: null,
    options: [
      { key: 'A', text: 'X > Y', svg: null },
      { key: 'B', text: 'X < Y', svg: null },
      { key: 'C', text: 'X = Y', svg: null },
      { key: 'D', text: 'X = 2Y', svg: null },
      { key: 'E', text: 'Hubungan antara X dan Y tidak dapat ditentukan', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah perhitungan kuantitas X dan Y:\n1. Menghitung X: 37,5% = 3/8, maka X = (3/8) × 160 = 3 × 20 = 60.\n2. Menghitung Y: jumlahkan kelima bilangan secara berpasangan simetris: (42 + 78) + (52 + 68) + 60 = 120 + 120 + 60 = 300. Maka rata-rata Y = 300 / 5 = 60.\n3. Karena X = 60 dan Y = 60, maka hubungan yang benar adalah X = Y (Opsi C).'
  },
  {
    id: 'tiu-30',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Diketahui a dan b adalah bilangan bulat yang memenuhi persamaan a² = 49 dan b² = 25.\nApabila ditentukan kuantitas:\nX = a + b\nY = 4\nManakah hubungan yang benar antara kuantitas X dan Y?',
    svg: null,
    options: [
      { key: 'A', text: 'X > Y', svg: null },
      { key: 'B', text: 'X < Y', svg: null },
      { key: 'C', text: 'X = Y', svg: null },
      { key: 'D', text: 'X = 3Y', svg: null },
      { key: 'E', text: 'Hubungan antara X dan Y tidak dapat ditentukan', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah analisis tanda akar persamaan kuadrat:\n1. Karena a² = 49 tanpa syarat a positif, maka a = 7 atau a = −7.\n2. Karena b² = 25 tanpa syarat b positif, maka b = 5 atau b = −5.\n3. Uji kemungkinan nilai X = a + b:\n   - Jika a = 7 dan b = 5, maka X = 7 + 5 = 12, sehingga X > Y (12 > 4).\n   - Jika a = 7 dan b = −5, maka X = 7 + (−5) = 2, sehingga X < Y (2 < 4).\n   - Jika a = −7 dan b = −5, maka X = −12, sehingga X < Y (−12 < 4).\nKarena perbandingan X terhadap Y menghasilkan kesimpulan yang berubah-ubah bergantung pada nilai a dan b yang dipilih, maka hubungan antara X dan Y tidak dapat ditentukan (Opsi E).'
  },

  // =========================================================================
  // 7. NUMERIK - SOAL CERITA (tiu-31 s.d. tiu-35)
  // =========================================================================
  {
    id: 'tiu-31',
    category: 'TIU',
    subtopic: 'Numerik - Soal Cerita',
    question: 'Suatu proyek pembangunan jembatan direncanakan selesai dalam waktu 40 hari oleh 21 orang pekerja. Setelah dikerjakan selama 12 hari, pekerjaan terpaksa dihentikan selama 7 hari akibat cuaca ekstrem. Agar proyek tetap selesai tepat waktu sesuai rencana awal, berapa banyak pekerja tambahan yang dibutuhkan?',
    svg: null,
    options: [
      { key: 'A', text: '5 orang', svg: null },
      { key: 'B', text: '6 orang', svg: null },
      { key: 'C', text: '7 orang', svg: null },
      { key: 'D', text: '8 orang', svg: null },
      { key: 'E', text: '28 orang', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah penyelesaian perbandingan berbalik nilai (proyek terhenti):\n1. Sisa hari normal setelah bekerja 12 hari = 40 − 12 = 28 hari (dengan beban kerja setara 28 × 21 = 588 hari-orang).\n2. Sisa hari efektif setelah terhenti 7 hari = 28 − 7 = 21 hari.\n3. Jumlah pekerja total yang diperlukan untuk menyelesaikan sisa beban kerja dalam 21 hari:\n   P_total = (28 × 21) / 21 = 28 orang pekerja.\n4. Pekerja tambahan yang dibutuhkan = P_total − Pekerja awal = 28 − 21 = 7 orang.\n(Rumus cepat CAT BKN: Tambahan Pekerja = [Pekerja Awal × Hari Terhenti] / Sisa Hari Efektif = [21 × 7] / 21 = 7 orang. Jawaban: Opsi C.)'
  },
  {
    id: 'tiu-32',
    category: 'TIU',
    subtopic: 'Numerik - Soal Cerita',
    question: 'Sebuah pabrik konveksi mampu memproduksi 360 potong seragam dalam waktu 4 hari menggunakan 6 mesin jahit berkecepatan identik. Apabila pabrik tersebut menambah 2 mesin jahit sejenis, berapa potong seragam yang dapat diproduksi dalam waktu 5 hari?',
    svg: null,
    options: [
      { key: 'A', text: '450 potong', svg: null },
      { key: 'B', text: '480 potong', svg: null },
      { key: 'C', text: '520 potong', svg: null },
      { key: 'D', text: '560 potong', svg: null },
      { key: 'E', text: '600 potong', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah penyelesaian perbandingan senilai majemuk:\n1. Kapasitas produksi 1 mesin dalam 1 hari = 360 potong / (4 hari × 6 mesin) = 360 / 24 = 15 potong per mesin per hari.\n2. Jumlah mesin setelah penambahan = 6 + 2 = 8 mesin.\n3. Lama waktu produksi baru = 5 hari.\n4. Total produksi = 15 potong × 8 mesin × 5 hari = 15 × 40 = 600 potong (Opsi E).'
  },
  {
    id: 'tiu-33',
    category: 'TIU',
    subtopic: 'Numerik - Soal Cerita',
    question: 'Kota A dan Kota B dihubungkan oleh jalur lurus sepanjang 280 km. Roni berangkat dari Kota A menuju Kota B pada pukul 07.00 dengan kecepatan rata-rata 60 km/jam. Tiga puluh menit kemudian, Sinta berangkat dari Kota B menuju Kota A melalui jalur yang sama dengan kecepatan rata-rata 65 km/jam. Pada pukul berapakah Roni dan Sinta akan berpapasan?',
    svg: null,
    options: [
      { key: 'A', text: '09.30', svg: null },
      { key: 'B', text: '09.00', svg: null },
      { key: 'C', text: '09.15', svg: null },
      { key: 'D', text: '09.45', svg: null },
      { key: 'E', text: '10.00', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah penyelesaian gerak saling berpapasan beda waktu berangkat:\n1. Selisih waktu berangkat = 30 menit = 0,5 jam (Sinta berangkat pukul 07.30).\n2. Jarak yang telah ditempuh Roni dari pukul 07.00 s.d. 07.30 = 60 km/jam × 0,5 jam = 30 km.\n3. Sisa jarak antara keduanya tepat pada pukul 07.30 = 280 km − 30 km = 250 km.\n4. Waktu berpapasan dihitung sejak pukul 07.30:\n   t = Sisa Jarak / (v_Roni + v_Sinta) = 250 / (60 + 65) = 250 / 125 = 2 jam.\n5. Waktu berpapasan = pukul 07.30 + 2 jam = pukul 09.30 (Opsi A).'
  },
  {
    id: 'tiu-34',
    category: 'TIU',
    subtopic: 'Numerik - Soal Cerita',
    question: 'Seorang pedagang membeli sepasang sepatu olahraga dari distributor dengan harga Rp360.000,00. Pedagang tersebut ingin mencantumkan harga label sedemikian rupa sehingga meskipun pembeli diberikan diskon sebesar 20% dari harga label, pedagang tetap memperoleh keuntungan sebesar 20% dari harga beli. Berapakah harga label yang harus dipasang?',
    svg: null,
    options: [
      { key: 'A', text: 'Rp518.400,00', svg: null },
      { key: 'B', text: 'Rp540.000,00', svg: null },
      { key: 'C', text: 'Rp504.000,00', svg: null },
      { key: 'D', text: 'Rp520.000,00', svg: null },
      { key: 'E', text: 'Rp576.000,00', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah perhitungan aritmetika sosial (untung & diskon):\n1. Harga beli (HB) = Rp360.000,00.\n2. Harga jual bersih setelah diskon (HJ) agar untung 20%:\n   HJ = (100% + 20%) × Rp360.000 = 1,2 × Rp360.000 = Rp432.000,00.\n3. Karena diskon sebesar 20% dihitung dari harga label (HL), maka HJ adalah 80% dari HL:\n   0,8 × HL = Rp432.000 → HL = Rp432.000 / 0,8 = Rp4.320.000 / 8 = Rp540.000,00 (Opsi B).'
  },
  {
    id: 'tiu-35',
    category: 'TIU',
    subtopic: 'Numerik - Soal Cerita',
    question: 'Nilai rata-rata ujian kompetensi dari 24 peserta pada kelompok pertama adalah 78. Setelah nilai dari 6 peserta pada kelompok kedua digabungkan, nilai rata-rata seluruh peserta naik menjadi 80. Berapakah nilai rata-rata dari 6 peserta pada kelompok kedua tersebut?',
    svg: null,
    options: [
      { key: 'A', text: '82', svg: null },
      { key: 'B', text: '84', svg: null },
      { key: 'C', text: '86', svg: null },
      { key: 'D', text: '88', svg: null },
      { key: 'E', text: '90', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah perhitungan rata-rata gabungan:\n1. Jumlah nilai kelompok pertama (n1 = 24, x̄1 = 78) = 24 × 78 = 1.872.\n2. Total peserta gabungan = 24 + 6 = 30 peserta, dengan rata-rata gabungan x̄_gab = 80.\n3. Jumlah nilai gabungan seluruh peserta = 30 × 80 = 2.400.\n4. Jumlah nilai 6 peserta kelompok kedua = 2.400 − 1.872 = 528.\n5. Nilai rata-rata kelompok kedua (x̄2) = 528 / 6 = 88 (Opsi D).'
  },

  // =========================================================================
  // 8. FIGURAL - ANALOGI & SERIAL (tiu-36 s.d. tiu-40)
  // =========================================================================
  {
    id: 'tiu-36',
    category: 'TIU',
    subtopic: 'Figural - Analogi & Serial',
    question: 'Perhatikan kelanjutan pola serial gambar dari kiri ke kanan berikut. Tentukan gambar yang tepat untuk mengisi kotak bertanda tanya (?)!',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 120" width="100%" height="120" role="img" aria-label="Pola serial rotasi panah dan perpindahan titik hitam"><g transform="translate(38,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="#14213D"/><g transform="rotate(0 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="124" y1="60" x2="144" y2="60"/><polyline points="139,55 145,60 139,65"/></g><g transform="translate(152,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="15" cy="65" r="5" fill="#14213D"/><g transform="rotate(90 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="238" y1="60" x2="258" y2="60"/><polyline points="253,55 259,60 253,65"/></g><g transform="translate(266,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="65" cy="65" r="5" fill="#14213D"/><g transform="rotate(180 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="352" y1="60" x2="372" y2="60"/><polyline points="367,55 373,60 367,65"/></g><g transform="translate(380,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#F8FAFC" stroke="#14213D" stroke-width="2" stroke-dasharray="5,4"/><text x="40" y="49" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#14213D">?</text></g></svg>',
    options: [
      {
        key: 'A',
        text: 'Pola A',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="#14213D"/><g transform="rotate(270 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'
      },
      {
        key: 'B',
        text: 'Pola B',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="65" cy="15" r="5" fill="#14213D"/><g transform="rotate(0 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'
      },
      {
        key: 'C',
        text: 'Pola C',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="65" cy="15" r="5" fill="#14213D"/><g transform="rotate(90 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'
      },
      {
        key: 'D',
        text: 'Pola D',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="65" cy="15" r="5" fill="#14213D"/><g transform="rotate(270 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'
      },
      {
        key: 'E',
        text: 'Pola E',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><circle cx="65" cy="15" r="5" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g transform="rotate(270 40 40)"><line x1="40" y1="58" x2="40" y2="24" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polyline points="31,33 40,22 49,33" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'
      }
    ],
    answer: 'D',
    explanation: 'Langkah analisis pola figural serial:\n1. Panah di pusat kotak berputar 90° searah jarum jam pada setiap langkah: menghadap Atas (kotak 1) → Kanan (kotak 2) → Bawah (kotak 3). Maka pada kotak ke-4 panah harus menghadap Kiri (270°).\n2. Titik hitam penuh di sudut kotak berpindah 1 sudut berlawanan arah jarum jam pada setiap langkah: Kiri-Atas (kotak 1) → Kiri-Bawah (kotak 2) → Kanan-Bawah (kotak 3). Maka pada kotak ke-4 titik hitam harus berada di sudut Kanan-Atas.\nGambar yang memiliki panah menghadap Kiri dan titik hitam penuh di sudut Kanan-Atas adalah Pola D (Opsi D).'
  },
  {
    id: 'tiu-37',
    category: 'TIU',
    subtopic: 'Figural - Analogi & Serial',
    question: 'Perhatikan hubungan perubahan dari gambar pertama ke gambar kedua pada pasangan kiri berikut. Terapkan aturan perubahan yang sama pada pasangan kanan untuk menentukan gambar pada kotak (?)!',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 120" width="100%" height="120" role="img" aria-label="Analogi figural pencerminan horizontal dan inversi warna"><g transform="translate(22,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="16,20 16,60 46,60" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/><circle cx="58" cy="28" r="8" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="108" y1="60" x2="128" y2="60"/><polyline points="123,55 129,60 123,65"/></g><g transform="translate(134,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="64,20 64,60 34,60" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="22" cy="28" r="8" fill="#14213D"/></g><g fill="#14213D"><circle cx="245" cy="53" r="3"/><circle cx="245" cy="67" r="3"/><circle cx="255" cy="53" r="3"/><circle cx="255" cy="67" r="3"/></g><g transform="translate(286,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="16,18 46,18 46,32 30,32 30,62 16,62" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><polygon points="58,42 68,52 58,62 48,52" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="372" y1="60" x2="392" y2="60"/><polyline points="387,55 393,60 387,65"/></g><g transform="translate(398,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#F8FAFC" stroke="#14213D" stroke-width="2" stroke-dasharray="5,4"/><text x="40" y="49" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#14213D">?</text></g></svg>',
    options: [
      {
        key: 'A',
        text: 'Pola A',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="64,18 34,18 34,32 50,32 50,62 64,62" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><polygon points="22,42 32,52 22,62 12,52" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/></svg>'
      },
      {
        key: 'B',
        text: 'Pola B',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="64,18 34,18 34,32 50,32 50,62 64,62" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/><polygon points="22,42 32,52 22,62 12,52" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/></svg>'
      },
      {
        key: 'C',
        text: 'Pola C',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="16,18 46,18 46,32 30,32 30,62 16,62" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/><polygon points="58,42 68,52 58,62 48,52" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/></svg>'
      },
      {
        key: 'D',
        text: 'Pola D',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="16,62 46,62 46,48 30,48 30,18 16,18" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/><polygon points="58,38 68,28 58,18 48,28" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/></svg>'
      },
      {
        key: 'E',
        text: 'Pola E',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="64,62 34,62 34,48 50,48 50,18 64,18" fill="#FFFFFF" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><polygon points="22,38 32,28 22,18 12,28" fill="#14213D" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/></svg>'
      }
    ],
    answer: 'B',
    explanation: 'Langkah analisis analogi figural:\n1. Dari gambar pertama ke gambar kedua pada pasangan kiri berlaku dua transformasi simultan:\n   a) Pencerminan horizontal (refleksi kiri-kanan terhadap sumbu tegak tengah): objek di kiri pindah menghadap terbalik ke kanan, dan objek di kanan pindah ke kiri.\n   b) Inversi warna (hitam ↔ putih): segitiga hitam berubah menjadi putih, sedangkan lingkaran putih berubah menjadi hitam.\n2. Terapkan aturan yang sama pada gambar ketiga:\n   a) Bangun siku huruf Γ putih di sisi kiri dicerminkan horizontal sehingga berada di sisi kanan dengan lengan atas menonjol ke kiri, serta warnanya berbalik menjadi hitam penuh.\n   b) Belah ketupat hitam di kanan-bawah dicerminkan horizontal ke sisi kiri-bawah, serta warnanya berbalik menjadi putih.\nHasil transformasi yang tepat adalah Pola B (Opsi B).'
  },
  {
    id: 'tiu-38',
    category: 'TIU',
    subtopic: 'Figural - Analogi & Serial',
    question: 'Tentukan gambar selanjutnya yang tepat untuk melengkapi deret pola bangun datar pada kotak (?) berikut!',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 120" width="100%" height="120" role="img" aria-label="Serial penambahan sisi poligon dan alternasi titik"><g transform="translate(38,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="40,16 62,56 18,56" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="43" r="5" fill="#14213D"/><circle cx="13" cy="13" r="3.5" fill="#14213D"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="124" y1="60" x2="144" y2="60"/><polyline points="139,55 145,60 139,65"/></g><g transform="translate(152,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><rect x="20" y="20" width="40" height="40" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/><circle cx="67" cy="13" r="3.5" fill="#14213D"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="238" y1="60" x2="258" y2="60"/><polyline points="253,55 259,60 253,65"/></g><g transform="translate(266,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="40,17 62,33 54,60 26,60 18,33" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="41" r="5" fill="#14213D"/><circle cx="67" cy="67" r="3.5" fill="#14213D"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="352" y1="60" x2="372" y2="60"/><polyline points="367,55 373,60 367,65"/></g><g transform="translate(380,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#F8FAFC" stroke="#14213D" stroke-width="2" stroke-dasharray="5,4"/><text x="40" y="49" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#14213D">?</text></g></svg>',
    options: [
      {
        key: 'A',
        text: 'Pola A',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="40,16 61,28 61,52 40,64 19,52 19,28" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="5" fill="#14213D"/><circle cx="13" cy="67" r="3.5" fill="#14213D"/></svg>'
      },
      {
        key: 'B',
        text: 'Pola B',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="40,16 61,28 61,52 40,64 19,52 19,28" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/><circle cx="13" cy="13" r="3.5" fill="#14213D"/></svg>'
      },
      {
        key: 'C',
        text: 'Pola C',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="40,16 61,28 61,52 40,64 19,52 19,28" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/><circle cx="13" cy="67" r="3.5" fill="#14213D"/></svg>'
      },
      {
        key: 'D',
        text: 'Pola D',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="40,17 62,33 54,60 26,60 18,33" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="41" r="5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/><circle cx="13" cy="67" r="3.5" fill="#14213D"/></svg>'
      },
      {
        key: 'E',
        text: 'Pola E',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><polygon points="31,16 49,16 62,29 62,49 49,62 31,62 18,49 18,29" fill="none" stroke="#14213D" stroke-width="2.5" stroke-linejoin="round"/><circle cx="40" cy="40" r="5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/><circle cx="13" cy="67" r="3.5" fill="#14213D"/></svg>'
      }
    ],
    answer: 'C',
    explanation: 'Langkah analisis tiga komponen pola serial:\n1. Jumlah sisi poligon utama bertambah 1 pada setiap langkah: Segitiga (3 sisi) → Persegi (4 sisi) → Segilima (5 sisi) → maka berikutnya adalah Segienam / Heksagon (6 sisi).\n2. Lingkaran di pusat poligon berganti warna secara selang-seling: Hitam → Putih → Hitam → maka berikutnya adalah Putih.\n3. Titik hitam kecil di sudut luar bergerak 1 sudut searah jarum jam: Kiri-Atas → Kanan-Atas → Kanan-Bawah → maka berikutnya berada di sudut Kiri-Bawah.\nGambar yang memenuhi ketiga kriteria tersebut adalah Pola C (Opsi C).'
  },
  {
    id: 'tiu-39',
    category: 'TIU',
    subtopic: 'Figural - Analogi & Serial',
    question: 'Amati pola perpindahan titik hitam dan titik putih pada lintasan petak tepi kisi 3×3 berikut dari kiri ke kanan. Gambar manakah yang tepat untuk mengisi kotak (?)?',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 120" width="100%" height="120" role="img" aria-label="Serial perpindahan titik hitam dan putih pada kisi 3x3"><g transform="translate(38,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="20" cy="20" r="5.5" fill="#14213D"/><circle cx="60" cy="60" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="124" y1="60" x2="144" y2="60"/><polyline points="139,55 145,60 139,65"/></g><g transform="translate(152,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="40" cy="20" r="5.5" fill="#14213D"/><circle cx="60" cy="20" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="238" y1="60" x2="258" y2="60"/><polyline points="253,55 259,60 253,65"/></g><g transform="translate(266,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="60" cy="20" r="5.5" fill="#14213D"/><circle cx="20" cy="20" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="352" y1="60" x2="372" y2="60"/><polyline points="367,55 373,60 367,65"/></g><g transform="translate(380,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#F8FAFC" stroke="#14213D" stroke-width="2" stroke-dasharray="5,4"/><text x="40" y="49" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#14213D">?</text></g></svg>',
    options: [
      {
        key: 'A',
        text: 'Pola A',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="60" cy="60" r="5.5" fill="#14213D"/><circle cx="20" cy="60" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></svg>'
      },
      {
        key: 'B',
        text: 'Pola B',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="60" cy="40" r="5.5" fill="#14213D"/><circle cx="20" cy="40" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></svg>'
      },
      {
        key: 'C',
        text: 'Pola C',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="60" cy="40" r="5.5" fill="#14213D"/><circle cx="40" cy="60" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></svg>'
      },
      {
        key: 'D',
        text: 'Pola D',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="40" cy="20" r="5.5" fill="#14213D"/><circle cx="20" cy="60" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></svg>'
      },
      {
        key: 'E',
        text: 'Pola E',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><g stroke="#14213D" stroke-width="1.4" fill="none"><rect x="10" y="10" width="60" height="60"/><line x1="30" y1="10" x2="30" y2="70"/><line x1="50" y1="10" x2="50" y2="70"/><line x1="10" y1="30" x2="70" y2="30"/><line x1="10" y1="50" x2="70" y2="50"/></g><circle cx="60" cy="40" r="5.5" fill="#14213D"/><circle cx="20" cy="60" r="5.5" fill="#FFFFFF" stroke="#14213D" stroke-width="2.2"/></svg>'
      }
    ],
    answer: 'E',
    explanation: 'Langkah penelusuran lintasan 8 petak tepi kisi 3×3:\n1. Titik Hitam bergerak 1 petak searah jarum jam pada setiap langkah: Kiri-Atas (kotak 1) → Tengah-Atas (kotak 2) → Kanan-Atas (kotak 3). Maka pada kotak ke-4, titik hitam berpindah 1 petak searah jarum jam ke petak Tengah-Kanan.\n2. Titik Putih bergerak 2 petak berlawanan arah jarum jam menyusuri tepi kisi pada setiap langkah: Kanan-Bawah (kotak 1) → melewati Tengah-Kanan menuju Kanan-Atas (kotak 2) → melewati Tengah-Atas menuju Kiri-Atas (kotak 3). Maka pada kotak ke-4, dari Kiri-Atas ia melompat 2 petak berlawanan arah jarum jam (melewati Tengah-Kiri) menuju petak Kiri-Bawah.\nGambar dengan titik hitam di Tengah-Kanan dan titik putih di Kiri-Bawah adalah Pola E (Opsi E).'
  },
  {
    id: 'tiu-40',
    category: 'TIU',
    subtopic: 'Figural - Analogi & Serial',
    question: 'Perhatikan pola perubahan bentuk dari gambar pertama ke gambar kedua pada pasangan kiri. Tentukan gambar yang tepat pada kotak (?) agar pasangan kanan memiliki hubungan analogi yang sama!',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 120" width="100%" height="120" role="img" aria-label="Analogi figural rotasi 90 derajat searah jarum jam dan penambahan garis silang"><g transform="translate(22,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="40" y1="64" x2="40" y2="16" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polygon points="40,16 58,24 40,32" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="33" y1="50" x2="47" y2="50" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="108" y1="60" x2="128" y2="60"/><polyline points="123,55 129,60 123,65"/></g><g transform="translate(134,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="16" y1="40" x2="64" y2="40" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><polygon points="64,40 56,58 48,40" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="24" y1="33" x2="24" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="35" y1="33" x2="35" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></g><g fill="#14213D"><circle cx="245" cy="53" r="3"/><circle cx="245" cy="67" r="3"/><circle cx="255" cy="53" r="3"/><circle cx="255" cy="67" r="3"/></g><g transform="translate(286,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="40" y1="16" x2="40" y2="64" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><rect x="24" y="50" width="16" height="14" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="33" y1="24" x2="47" y2="24" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="33" y1="35" x2="47" y2="35" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></g><g stroke="#14213D" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="372" y1="60" x2="392" y2="60"/><polyline points="387,55 393,60 387,65"/></g><g transform="translate(398,20)"><rect x="4" y="4" width="72" height="72" rx="6" fill="#F8FAFC" stroke="#14213D" stroke-width="2" stroke-dasharray="5,4"/><text x="40" y="49" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="700" fill="#14213D">?</text></g></svg>',
    options: [
      {
        key: 'A',
        text: 'Pola A',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="64" y1="40" x2="16" y2="40" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><rect x="16" y="24" width="14" height="16" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="38" y1="33" x2="38" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="48" y1="33" x2="48" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="58" y1="33" x2="58" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></svg>'
      },
      {
        key: 'B',
        text: 'Pola B',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="64" y1="40" x2="16" y2="40" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><rect x="16" y="40" width="14" height="16" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="38" y1="33" x2="38" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="48" y1="33" x2="48" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="58" y1="33" x2="58" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></svg>'
      },
      {
        key: 'C',
        text: 'Pola C',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="64" y1="40" x2="16" y2="40" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><rect x="16" y="24" width="14" height="16" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="42" y1="33" x2="42" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="54" y1="33" x2="54" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></svg>'
      },
      {
        key: 'D',
        text: 'Pola D',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="16" y1="40" x2="64" y2="40" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><rect x="50" y="40" width="14" height="16" fill="#14213D" stroke="#14213D" stroke-width="1.5" stroke-linejoin="round"/><line x1="22" y1="33" x2="22" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="32" y1="33" x2="32" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="42" y1="33" x2="42" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></svg>'
      },
      {
        key: 'E',
        text: 'Pola E',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="6" fill="#FFFFFF" stroke="#14213D" stroke-width="2"/><line x1="64" y1="40" x2="16" y2="40" stroke="#14213D" stroke-width="3" stroke-linecap="round"/><rect x="16" y="24" width="14" height="16" fill="#FFFFFF" stroke="#14213D" stroke-width="2" stroke-linejoin="round"/><line x1="38" y1="33" x2="38" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="48" y1="33" x2="48" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/><line x1="58" y1="33" x2="58" y2="47" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/></svg>'
      }
    ],
    answer: 'A',
    explanation: 'Langkah analisis analogi figural:\n1. Pada pasangan kiri, tiang berbendera segitiga hitam yang mengarah ke Atas dengan bendera di sisi Kanan-Atas diputar 90° searah jarum jam sehingga mengarah ke Kanan dengan bendera menghadap ke Bawah, disertai penambahan 1 garis silang pendek pada batang (dari 1 garis menjadi 2 garis).\n2. Terapkan aturan yang sama (rotasi 90° searah jarum jam + tambah 1 garis silang) pada gambar ketiga:\n   - Tiang mengarah ke Bawah (arah jam 6) dengan bendera persegi hitam di sisi Kiri diputar 90° searah jarum jam menjadi mengarah ke Kiri (arah jam 9) dengan bendera persegi hitam menghadap ke Atas (di atas batang bagian ujung kiri).\n   - Jumlah garis silang pendek pada batang bertambah 1, dari 2 garis menjadi 3 garis.\nGambar yang sesuai secara presisi adalah Pola A (Opsi A).'
  },

  // =========================================================================
  // 9. NUMERIK - PERBANDINGAN RASIO BERTINGKAT (tiu-41 s.d. tiu-45)
  // =========================================================================
  {
    id: 'tiu-41',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Perbandingan nilai p dan q adalah 3 : 4, sedangkan perbandingan nilai r dan q adalah 7 : 8. Maka perbandingan nilai r dan p adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '7 : 8', svg: null },
      { key: 'B', text: '7 : 6', svg: null },
      { key: 'C', text: '6 : 7', svg: null },
      { key: 'D', text: '3 : 7', svg: null },
      { key: 'E', text: '8 : 7', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah cepat menyamakan variabel penghubung (q):\n1. Diketahui p : q = 3 : 4 dan r : q = 7 : 8. Variabel penghubung q belum setara (4 dan 8).\n2. Samakan q menjadi 8 dengan mengalikan perbandingan pertama dengan 2: p : q = (3 × 2) : (4 × 2) = 6 : 8.\n3. Kini q sudah setara (sama-sama 8): p = 6, q = 8, dan r = 7.\n4. Hati-hati urutan yang ditanya: r : p = 7 : 6 (Opsi B).'
  },
  {
    id: 'tiu-42',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Diketahui perbandingan bilangan a : b = 2 : 3 dan b : c = 4 : 5. Apabila jumlah ketiganya a + b + c = 105, maka nilai dari c − a adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '15', svg: null },
      { key: 'B', text: '18', svg: null },
      { key: 'C', text: '24', svg: null },
      { key: 'D', text: '21', svg: null },
      { key: 'E', text: '27', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah cepat KPK variabel penghubung (b):\n1. Samakan nilai rasio b pada kedua perbandingan ke KPK(3, 4) = 12:\n   - a : b = 2 : 3 → dikali 4 menjadi 8 : 12.\n   - b : c = 4 : 5 → dikali 3 menjadi 12 : 15.\n2. Gabungkan rasio: a : b : c = 8 : 12 : 15 (total bagian = 8 + 12 + 15 = 35).\n3. Nilai 1 bagian = 105 / 35 = 3.\n4. Selisih c − a = (15 − 8) × 3 = 7 × 3 = 21 (Opsi D).'
  },
  {
    id: 'tiu-43',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Perbandingan tabungan Ani dan Budi adalah 5 : 6, sedangkan perbandingan tabungan Ani dan Citra adalah 2 : 3. Jika selisih tabungan Citra dan Budi adalah Rp180.000,00, berapakah jumlah tabungan Ani?',
    svg: null,
    options: [
      { key: 'A', text: 'Rp600.000,00', svg: null },
      { key: 'B', text: 'Rp540.000,00', svg: null },
      { key: 'C', text: 'Rp480.000,00', svg: null },
      { key: 'D', text: 'Rp720.000,00', svg: null },
      { key: 'E', text: 'Rp900.000,00', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah menyamakan variabel penghubung (Ani):\n1. Samakan rasio Ani ke KPK(5, 2) = 10:\n   - Ani : Budi = 5 : 6 → dikali 2 menjadi 10 : 12.\n   - Ani : Citra = 2 : 3 → dikali 5 menjadi 10 : 15.\n2. Diperoleh Ani : Budi : Citra = 10 : 12 : 15.\n3. Selisih rasio Citra − Budi = 15 − 12 = 3 bagian = Rp180.000,00 → 1 bagian = Rp60.000,00.\n4. Tabungan Ani = 10 × Rp60.000,00 = Rp600.000,00 (Opsi A).'
  },
  {
    id: 'tiu-44',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Diketahui perbandingan berat tiga paket logistik memenuhi P : Q = 5 : 4 dan Q : R = 6 : 5.\nApabila ditentukan kuantitas:\nX = Nilai perbandingan P / R\nY = 1,5\nManakah hubungan yang benar antara kuantitas X dan Y?',
    svg: null,
    options: [
      { key: 'A', text: 'X > Y', svg: null },
      { key: 'B', text: 'X < Y', svg: null },
      { key: 'C', text: 'X = Y', svg: null },
      { key: 'D', text: '2X = Y', svg: null },
      { key: 'E', text: 'Hubungan antara X dan Y tidak dapat ditentukan', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah cepat rantai perkalian rasio:\n1. Karena Q muncul sebagai penyebut dan pembilang berantai, kalikan langsung: P / R = (P / Q) × (Q / R) = (5 / 4) × (6 / 5).\n2. Coret faktor 5 pada pembilang dan penyebut → sisa 6 / 4 = 3 / 2 = 1,5.\n3. Diperoleh X = 1,5 dan Y = 1,5, sehingga X = Y (Opsi C).'
  },
  {
    id: 'tiu-45',
    category: 'TIU',
    subtopic: 'Numerik - Perbandingan Kuantitatif',
    question: 'Diketahui perbandingan empat bilangan positif memenuhi A : B = 2 : 3, B : C = 9 : 10, dan C : D = 5 : 4. Perbandingan paling sederhana dari A : D adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '1 : 2', svg: null },
      { key: 'B', text: '2 : 3', svg: null },
      { key: 'C', text: '4 : 5', svg: null },
      { key: 'D', text: '3 : 5', svg: null },
      { key: 'E', text: '3 : 4', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah kilat rantai coret silang 4 variabel:\n1. Tulis A/D = (A/B) × (B/C) × (C/D) = (2/3) × (9/10) × (5/4).\n2. Lakukan coret silang sebelum mengalikan: 9 ÷ 3 = 3; lalu 2 × 5 = 10 saling habis dengan penyebut 10.\n3. Tersisa 3 / 4, sehingga perbandingan paling sederhana A : D = 3 : 4 (Opsi E).'
  },

  // =========================================================================
  // 10. NUMERIK - DERET HURUF & CAMPURAN (tiu-46 s.d. tiu-50)
  // =========================================================================
  {
    id: 'tiu-46',
    category: 'TIU',
    subtopic: 'Numerik - Deret Huruf & Campuran',
    question: 'Tentukan suku berikutnya yang tepat untuk melanjutkan pola deret campuran angka dan huruf berikut:\n2G, 4J, 6M, ...',
    svg: null,
    options: [
      { key: 'A', text: '8O', svg: null },
      { key: 'B', text: '8P', svg: null },
      { key: 'C', text: '8Q', svg: null },
      { key: 'D', text: '10P', svg: null },
      { key: 'E', text: '7P', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah cepat menggunakan patokan posisi alfabet EJOTY (E=5, J=10, O=15, T=20, Y=25):\n1. Pisahkan deret angka: 2, 4, 6 → pola +2, sehingga angka berikutnya = 8.\n2. Konversikan deret huruf ke nomor urut alfabet: G(7), J(10), M(13) → pola +3.\n3. Suku huruf berikutnya bernomor 13 + 3 = 16. Karena O = 15, maka huruf ke-16 adalah P.\n4. Gabungkan keduanya menjadi 8P (Opsi B).'
  },
  {
    id: 'tiu-47',
    category: 'TIU',
    subtopic: 'Numerik - Deret Huruf & Campuran',
    question: 'Tentukan dua huruf berikutnya yang tepat dari deret huruf berikut:\nD, Q, G, O, J, M, ..., ...',
    svg: null,
    options: [
      { key: 'A', text: 'M, K', svg: null },
      { key: 'B', text: 'N, K', svg: null },
      { key: 'C', text: 'M, L', svg: null },
      { key: 'D', text: 'L, K', svg: null },
      { key: 'E', text: 'M, J', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah analisis deret huruf larik ganda dengan konversi EJOTY (E=5, J=10, O=15, T=20):\n- Larik ganjil (suku 1, 3, 5, 7): D(4), G(7), J(10) memiliki pola +3 → suku ke-7 bernomor 10 + 3 = 13, yaitu huruf M.\n- Larik genap (suku 2, 4, 6, 8): Q(17), O(15), M(13) memiliki pola −2 → suku ke-8 bernomor 13 − 2 = 11, yaitu huruf K (setelah J=10).\nJadi dua huruf berikutnya adalah M, K (Opsi A).'
  },
  {
    id: 'tiu-48',
    category: 'TIU',
    subtopic: 'Numerik - Deret Huruf & Campuran',
    question: 'Tentukan huruf yang tepat untuk melanjutkan deret alfabet bertingkat berikut:\nB, C, E, H, L, Q, ...',
    svg: null,
    options: [
      { key: 'A', text: 'U', svg: null },
      { key: 'B', text: 'V', svg: null },
      { key: 'C', text: 'X', svg: null },
      { key: 'D', text: 'W', svg: null },
      { key: 'E', text: 'Y', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah konversi alfabet ke angka menggunakan patokan EJOTY:\n- Urutan angka: B(2), C(3), E(5), H(8), L(12), Q(17).\n- Selisih antar suku: +1, +2, +3, +4, +5.\n- Selisih berikutnya adalah +6, sehingga posisi huruf berikutnya = 17 + 6 = 23.\n- Dari patokan T = 20 (U=21, V=22, W=23), huruf ke-23 adalah W (Opsi D).'
  },
  {
    id: 'tiu-49',
    category: 'TIU',
    subtopic: 'Numerik - Deret Huruf & Campuran',
    question: 'Lanjutkan pola deret campuran angka dan huruf berikut:\n3Z, 6X, 12V, 24T, ...',
    svg: null,
    options: [
      { key: 'A', text: '36R', svg: null },
      { key: 'B', text: '48S', svg: null },
      { key: 'C', text: '48R', svg: null },
      { key: 'D', text: '48Q', svg: null },
      { key: 'E', text: '42R', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah analisis dua komponen secara terpisah:\n1. Pola angka: 3 → 6 → 12 → 24 (dikali 2 tiap langkah), maka angka berikutnya = 24 × 2 = 48.\n2. Pola huruf (konversi angka): Z(26) → X(24) → V(22) → T(20) (berkurang 2 tiap langkah), maka huruf berikutnya = 20 − 2 = 18.\n3. Dari patokan O = 15 (P=16, Q=17, R=18), huruf ke-18 adalah R.\nHasil lengkapnya adalah 48R (Opsi C).'
  },
  {
    id: 'tiu-50',
    category: 'TIU',
    subtopic: 'Numerik - Deret Huruf & Campuran',
    question: 'Tentukan pasangan huruf berikutnya dari deret berikut:\nAZ, CX, FU, JQ, ...',
    svg: null,
    options: [
      { key: 'A', text: 'NM', svg: null },
      { key: 'B', text: 'OM', svg: null },
      { key: 'C', text: 'PK', svg: null },
      { key: 'D', text: 'NL', svg: null },
      { key: 'E', text: 'OL', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah cepat menggunakan posisi alfabet & pasangan cermin (jumlah = 27):\n1. Huruf pertama: A(1) → C(3) [+2] → F(6) [+3] → J(10) [+4]. Maka langkah berikutnya +5 → 10 + 5 = 15 = O.\n2. Huruf kedua merupakan pasangan cermin (A+Z = 1+26 = 27; C+X = 3+24 = 27; F+U = 6+21 = 27; J+Q = 10+17 = 27). Maka pasangan O(15) adalah 27 − 15 = 12 = L (setelah J=10, K=11, L=12).\nJadi suku berikutnya adalah OL (Opsi E).'
  },

  // =========================================================================
  // 11. NUMERIK - BERHITUNG: DISTRIBUTIF & PERSENTASE BALIK (tiu-51 s.d. tiu-55)
  // =========================================================================
  {
    id: 'tiu-51',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Hasil dari 76,4 × 9 + 23,6 × 9 adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '810', svg: null },
      { key: 'B', text: '890', svg: null },
      { key: 'C', text: '900', svg: null },
      { key: 'D', text: '909', svg: null },
      { key: 'E', text: '990', svg: null }
    ],
    answer: 'C',
    explanation: 'Langkah cepat menggunakan sifat distributif (keluarkan faktor kembar 9):\n1. Jangan mengalikan desimal satu per satu! Keluarkan pengali kembar 9: (76,4 + 23,6) × 9.\n2. Jumlahkan di dalam kurung: 76,4 + 23,6 = 100.\n3. Kalikan hasil bulatnya: 100 × 9 = 900 (Opsi C).'
  },
  {
    id: 'tiu-52',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Apabila 580 adalah x% dari 1.450, maka nilai x adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '35', svg: null },
      { key: 'B', text: '38', svg: null },
      { key: 'C', text: '42', svg: null },
      { key: 'D', text: '40', svg: null },
      { key: 'E', text: '45', svg: null }
    ],
    answer: 'D',
    explanation: 'Langkah cepat mencari persentase balik (A adalah x% dari B → x = (A × 100) / B):\n1. Susun persamaan: 580 = (x / 100) × 1.450 → x = (580 × 100) / 1.450.\n2. Coret satu angka nol pada 100 dan 1.450: x = (580 × 10) / 145.\n3. Perhatikan bahwa 145 × 4 = 580 (karena 145 × 2 = 290, dan 290 × 2 = 580), sehingga 580 / 145 = 4.\n4. Diperoleh x = 4 × 10 = 40 (Opsi D).'
  },
  {
    id: 'tiu-53',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Nilai dari 47,3 × 18 + 64,7 × 18 − 12 × 18 adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '1.800', svg: null },
      { key: 'B', text: '1.620', svg: null },
      { key: 'C', text: '1.780', svg: null },
      { key: 'D', text: '1.880', svg: null },
      { key: 'E', text: '1.980', svg: null }
    ],
    answer: 'A',
    explanation: 'Langkah cepat sifat distributif 3 suku:\n1. Keluarkan faktor kembar 18 dari ketiga suku: (47,3 + 64,7 − 12) × 18.\n2. Hitung di dalam kurung: 47,3 + 64,7 = 112; lalu 112 − 12 = 100.\n3. Kalikan langsung: 100 × 18 = 1.800 (Opsi A).'
  },
  {
    id: 'tiu-54',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Hasil dari 37,5 × 14 + 25 × 7 adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '625', svg: null },
      { key: 'B', text: '650', svg: null },
      { key: 'C', text: '675', svg: null },
      { key: 'D', text: '725', svg: null },
      { key: 'E', text: '700', svg: null }
    ],
    answer: 'E',
    explanation: 'Langkah cepat menyamakan faktor distributif tersembunyi:\n1. Perhatikan 14 = 2 × 7, sehingga 37,5 × 14 = (37,5 × 2) × 7 = 75 × 7.\n2. Keluarkan faktor kembar 7: (75 + 25) × 7 = 100 × 7 = 700 (Opsi E).\n(Alternatif: ubah 25 × 7 = 12,5 × 14 → (37,5 + 12,5) × 14 = 50 × 14 = 700.)'
  },
  {
    id: 'tiu-55',
    category: 'TIU',
    subtopic: 'Numerik - Berhitung',
    question: 'Jika 270 adalah x% dari 720, maka nilai x adalah ...',
    svg: null,
    options: [
      { key: 'A', text: '32,5', svg: null },
      { key: 'B', text: '37,5', svg: null },
      { key: 'C', text: '35', svg: null },
      { key: 'D', text: '42,5', svg: null },
      { key: 'E', text: '45', svg: null }
    ],
    answer: 'B',
    explanation: 'Langkah cepat menggabungkan persentase balik & pecahan istimewa:\n1. Persentase x% = (270 / 720) × 100%.\n2. Coret angka nol menjadi 27 / 72, lalu bagi pembilang dan penyebut dengan 9 → diperoleh pecahan istimewa 3 / 8.\n3. Ingat tabel pecahan istimewa per-8: 3/8 = 0,375 = 37,5%, sehingga x = 37,5 (Opsi B).'
  }
];
