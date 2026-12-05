/**
 * Kurikulum Materi Pembelajaran & Trik Cepat Matematika ala Tim Olimpiade
 * Fokus: TIU Numerik SKD CPNS (siap diperluas ke kategori lain di masa mendatang)
 */

/**
 * Helper pembuat markup matematika murni HTML/CSS (tanpa library eksternal)
 */
export function frac(num, den) {
  return `<span class="math-frac"><span class="math-frac__num">${num}</span><span class="math-frac__den">${den}</span></span>`;
}

export function mixed(whole, num, den) {
  return `<span class="math-mixed"><span class="math-mixed__whole">${whole}</span>${frac(num, den)}</span>`;
}

/**
 * Coret silang bergaya papan tulis: menampilkan angka lama dicoret miring
 * dan angka hasil penyederhanaan (opsional) di kanan atas.
 */
export function cancel(oldVal, newVal = '', tone = 'a') {
  const rep =
    newVal !== '' && newVal !== null && newVal !== undefined
      ? `<sup class="math-cancel__rep math-cancel__rep--${tone}">${newVal}</sup>`
      : '';
  return `<span class="math-cancel math-cancel--${tone}"><span class="math-cancel__old">${oldVal}</span>${rep}</span>`;
}

export const MATH_TRICK_MODULES = [
  // =========================================================================
  // 1. PECAHAN ISTIMEWA & TRIK CORET (IMG_0336 & IMG_0337)
  // =========================================================================
  {
    id: 'pecahan-istimewa',
    category: 'TIU Numerik',
    badge: 'Wajib Hafal',
    badgeVariant: 'primary',
    title: 'Pecahan Istimewa & Trik Coret',
    estMinutes: 6,
    timeSaved: 'Hemat ~60 dtk/soal',
    summary:
      'Ubah desimal & persen rumit (0,125; 0,375; 0,625; 0,875; 16,67%) menjadi pecahan biasa sederhana, lalu coret silang tanpa hitung bersusun.',
    relatedSubtopics: ['Numerik - Berhitung', 'Numerik - Perbandingan Kuantitatif'],
    relatedQuestionIds: ['tiu-16', 'tiu-17', 'tiu-19', 'tiu-29'],
    keywords: ['pecahan', 'istimewa', '0,125', '0,375', '0,625', '0,875', '1/8', '3/8', '5/8', '7/8', 'desimal', 'coret'],
    rules: [
      {
        title: '1. Kunci Per-8 (Sering Keluar di CAT BKN!)',
        text: 'Hafalkan pola kelipatan 0,125: 1/8 = 0,125 (12,5%), 3/8 = 0,375 (37,5%), 5/8 = 0,625 (62,5%), dan 7/8 = 0,875 (87,5%). Selisih tiap bilangan ganjilnya selalu +0,25!'
      },
      {
        title: '2. Jangan Pernah Kalikan Desimal 3 Digit Secara Manual',
        text: 'Begitu melihat 0,875 atau 37,5% bertemu pecahan campuran/bilangan kelipatan 8, langsung ubah ke per-8 dan ubah pecahan campuran menjadi pecahan biasa.'
      },
      {
        title: '3. Balik Pembagian → Coret Silang Sebelum Mengalikan',
        text: 'Ubah operasi bagi (:) menjadi kali (×) dengan membalik pecahan kedua, lalu coret pembilang dan penyebut yang sefaktor. Angka besar langsung mengecil jadi 1 digit.'
      },
      {
        title: '4. Bonus Olimpiade: Per-9, Per-11, & Siklus Per-7',
        text: 'Angka berulang 0,aaaa… = a/9 (contoh 0,666… = 6/9 = 2/3). Untuk per-11: n/11 = 0,09 × n berulang (3/11 = 0,2727…). Untuk per-7: urutan digit selalu siklus 142857!'
      }
    ],
    cheatTables: [
      {
        title: 'Keluarga Per-8 & Per-4 (Prioritas Utama)',
        maskable: true,
        rows: [
          { exprHtml: frac(1, 8), decimal: '0,125', percent: '12,5%', note: 'Setengah dari 1/4' },
          { exprHtml: frac(3, 8), decimal: '0,375', percent: '37,5%', note: '0,125 + 0,25' },
          { exprHtml: frac(5, 8), decimal: '0,625', percent: '62,5%', note: '0,5 + 0,125' },
          { exprHtml: frac(7, 8), decimal: '0,875', percent: '87,5%', note: '1 − 0,125' },
          { exprHtml: frac(1, 4), decimal: '0,25', percent: '25%', note: '2/8' },
          { exprHtml: frac(3, 4), decimal: '0,75', percent: '75%', note: '6/8' }
        ]
      },
      {
        title: 'Keluarga Per-3, Per-6, Per-5, Per-9, & Per-16',
        maskable: true,
        rows: [
          { exprHtml: frac(1, 3), decimal: '0,333…', percent: '33,33%', note: 'Berulang 3' },
          { exprHtml: frac(2, 3), decimal: '0,666…', percent: '66,67%', note: 'Berulang 6' },
          { exprHtml: frac(1, 6), decimal: '0,166…', percent: '16,67%', note: 'Setengah dari 1/3' },
          { exprHtml: frac(5, 6), decimal: '0,833…', percent: '83,33%', note: '1 − 1/6' },
          { exprHtml: frac(1, 5), decimal: '0,2', percent: '20%', note: '2/5=0,4 • 3/5=0,6 • 4/5=0,8' },
          { exprHtml: frac(1, 9), decimal: '0,111…', percent: '11,11%', note: 'n/9 = 0,nnn…' },
          { exprHtml: frac(1, 11), decimal: '0,0909…', percent: '9,09%', note: 'n/11 = kelipatan 9 berulang' },
          { exprHtml: frac(1, 16), decimal: '0,0625', percent: '6,25%', note: 'Setengah dari 1/8' },
          { exprHtml: frac(1, 7), decimal: '0,142857…', percent: '14,28%', note: 'Siklus 142857 (2/7 = 0,285714…)' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Operasi Campuran Pecahan Istimewa & Coret Silang',
        problemHtml: `0,875 &times; ${mixed(2, 2, 7)} &minus; 0,375 : ${mixed(1, 7, 8)}`,
        ordinaryTime: '~90 detik (hitung desimal & bagi bersusun)',
        olympiadTime: '~15 detik (ubah ke per-8 + coret silang)',
        steps: [
          {
            label: 'Langkah 1 — Ubah Desimal Istimewa & Pecahan Campuran',
            exprHtml: `${frac(7, 8)} &times; ${frac(16, 7)} &minus; ${frac(3, 8)} : ${frac(15, 8)}`,
            note: 'Ingat: 0,875 = 7/8 dan 0,375 = 3/8. Pecahan campuran: 2 2/7 = (2×7+2)/7 = 16/7 dan 1 7/8 = (1×8+7)/8 = 15/8.'
          },
          {
            label: 'Langkah 2 — Balik Pembagian & Lakukan Coret Silang',
            exprHtml: `${frac(cancel(7, '', 'a'), cancel(8, '', 'b'))} &times; ${frac(cancel(16, 2, 'b'), cancel(7, '', 'a'))} &minus; ${frac(3, cancel(8, '', 'c'))} &times; ${frac(cancel(8, '', 'c'), 15)}`,
            note: 'Suku kiri: 7 saling habis dengan 7, lalu 16 ÷ 8 = 2. Suku kanan: balik 15/8 menjadi × 8/15, lalu 8 saling habis dengan 8.'
          },
          {
            label: 'Langkah 3 — Sederhanakan & Ubah ke Desimal',
            exprHtml: `2 &minus; ${frac(cancel(3, 1, 'a'), cancel(15, 5, 'a'))} = 2 &minus; ${frac(1, 5)} = 2 &minus; 0,2 = <strong>1,8</strong>`,
            note: 'Sederhanakan 3/15 menjadi 1/5 = 0,2, sehingga 2 − 0,2 = 1,8 tanpa coret-coretan panjang!'
          }
        ],
        finalAnswer: '1,8'
      },
      {
        title: 'Contoh 2 — Persentase Pecahan Istimewa (Pola Soal CAT)',
        problemHtml: '37,5% &times; 640 + 12,5% &times; 480 &minus; 62,5% &times; 160',
        ordinaryTime: '~75 detik (perkalian desimal satu per satu)',
        olympiadTime: '~12 detik (konversi per-8 lalu bagi 8)',
        steps: [
          {
            label: 'Langkah 1 — Konversi Persen ke Keluarga Per-8',
            exprHtml: `${frac(3, 8)} &times; 640 + ${frac(1, 8)} &times; 480 &minus; ${frac(5, 8)} &times; 160`,
            note: 'Kenali langsung: 37,5% = 3/8, 12,5% = 1/8, dan 62,5% = 5/8.'
          },
          {
            label: 'Langkah 2 — Bagi Masing-Masing Bilangan dengan 8',
            exprHtml: `3 &times; 80 + 1 &times; 60 &minus; 5 &times; 20 = 240 + 60 &minus; 100 = <strong>200</strong>`,
            note: '640 ÷ 8 = 80, 480 ÷ 8 = 60, dan 160 ÷ 8 = 20. Selesai di kepala!'
          }
        ],
        finalAnswer: '200'
      }
    ]
  },

  // =========================================================================
  // 2. IDENTITAS ALJABAR & PEMFAKTORAN KILAT
  // =========================================================================
  {
    id: 'identitas-aljabar',
    category: 'TIU Numerik',
    badge: 'Trik Olimpiade',
    badgeVariant: 'primary',
    title: 'Identitas Aljabar & Pemfaktoran Kilat',
    estMinutes: 5,
    timeSaved: 'Hemat ~55 dtk/soal',
    summary:
      'Taklukkan bilangan kuadrat besar (seperti 368² − 132² atau 2026² − 2025×2027) tanpa pernah mengkuadratkan angkanya secara manual.',
    relatedSubtopics: ['Numerik - Berhitung'],
    relatedQuestionIds: ['tiu-18', 'tiu-20'],
    keywords: ['aljabar', 'kuadrat', 'selisih', 'pemfaktoran', 'a2-b2', 'akhiran 5', 'identitas'],
    rules: [
      {
        title: '1. Senjata Wajib #1: Selisih Dua Kuadrat',
        text: 'a² − b² = (a + b)(a − b). Setiap melihat dua bilangan besar dikuadratkan lalu dikurangkan, jumlah dan selisihnya hampir pasti menghasilkan angka bulat cantik (10, 100, 500, atau faktor penyebut).'
      },
      {
        title: '2. Pemisalan Variabel Cerdas (Trik Olimpiade)',
        text: 'Bertemu angka tahun/besar yang berdekatan (mis. 2026² − 2025×2027)? Misalkan angka tengah = n! Ekspresi langsung berubah jadi n² − (n−1)(n+1) = n² − (n²−1) = 1.'
      },
      {
        title: '3. Manipulasi (x + y)² tanpa Cari x dan y',
        text: 'Jika diketahui x + y dan xy, ingat x² + y² = (x + y)² − 2xy dan (x − y)² = (x + y)² − 4xy. Tidak perlu memfaktorkan persamaan kuadrat.'
      },
      {
        title: '4. Kuadrat Bilangan Berakhiran 5 dalam 2 Detik',
        text: 'Untuk (N5)²: kalikan N dengan (N + 1), lalu tempel 25 di belakang! Contoh: 75² → 7×8 = 56 → 5.625; 105² → 10×11 = 110 → 11.025.'
      }
    ],
    cheatTables: [
      {
        title: 'Rumus Identitas Aljabar Cepat',
        maskable: true,
        rows: [
          { exprHtml: 'a&sup2; &minus; b&sup2;', decimal: '(a + b)(a &minus; b)', percent: 'Selisih kuadrat', note: 'Paling sering di TIU' },
          { exprHtml: '(a + b)&sup2;', decimal: 'a&sup2; + 2ab + b&sup2;', percent: 'Kuadrat jumlah', note: 'a²+b² = (a+b)² − 2ab' },
          { exprHtml: '(a &minus; b)&sup2;', decimal: 'a&sup2; &minus; 2ab + b&sup2;', percent: 'Kuadrat selisih', note: 'a²+b² = (a−b)² + 2ab' },
          { exprHtml: '(a+b)&sup2; &minus; (a&minus;b)&sup2;', decimal: '4ab', percent: 'Langsung 4ab!', note: 'Hapus kuadrat seketika' },
          { exprHtml: '(N5)&sup2;', decimal: 'N(N+1) | 25', percent: 'Kuadrat akhir 5', note: 'Mis. 65² = 4225' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Selisih Kuadrat & Coret Penyebut (Pola TIU-18)',
        problemHtml: frac('368&sup2; &minus; 132&sup2;', '236 &times; 25'),
        ordinaryTime: '~110 detik (hitung 368² dan 132²)',
        olympiadTime: '~10 detik (faktorkan a+b dan a−b)',
        steps: [
          {
            label: 'Langkah 1 — Terapkan a² − b² = (a + b)(a − b)',
            exprHtml: frac('(368 + 132) &times; (368 &minus; 132)', '236 &times; 25'),
            note: 'Hitung jumlah dan selisihnya: 368 + 132 = 500 dan 368 − 132 = 236.'
          },
          {
            label: 'Langkah 2 — Coret Faktor Kembar 236',
            exprHtml: `${frac(`500 &times; ${cancel(236, '', 'a')}`, `${cancel(236, '', 'a')} &times; 25`)} = ${frac(500, 25)} = <strong>20</strong>`,
            note: 'Faktor 236 habis dicoret! Sisa 500 ÷ 25 = 20.'
          }
        ],
        finalAnswer: '20'
      },
      {
        title: 'Contoh 2 — Pemisalan Variabel Angka Tahun',
        problemHtml: '2026&sup2; &minus; 2025 &times; 2027',
        ordinaryTime: '~120 detik (kali 4 digit)',
        olympiadTime: '~5 detik (misalkan n = 2026)',
        steps: [
          {
            label: 'Langkah 1 — Misalkan Angka Tengah n = 2026',
            exprHtml: 'n&sup2; &minus; (n &minus; 1)(n + 1)',
            note: 'Perhatikan 2025 = n − 1 dan 2027 = n + 1.'
          },
          {
            label: 'Langkah 2 — Gunakan (n − 1)(n + 1) = n² − 1',
            exprHtml: 'n&sup2; &minus; (n&sup2; &minus; 1) = n&sup2; &minus; n&sup2; + 1 = <strong>1</strong>',
            note: 'Berapa pun angkanya (2026, 9999, 100000), hasilnya selalu tepat 1!'
          }
        ],
        finalAnswer: '1'
      }
    ]
  },

  // =========================================================================
  // 3. PERKALIAN KILAT, ANGKA SATUAN & CIRI BAGI
  // =========================================================================
  {
    id: 'hitung-cepat-satuan',
    category: 'TIU Numerik',
    badge: 'Eliminasi 5 Dtk',
    badgeVariant: 'neutral',
    title: 'Perkalian Kilat, Angka Satuan & Ciri Bagi',
    estMinutes: 5,
    timeSaved: 'Hemat ~45 dtk/soal',
    summary:
      'Ganti perkalian berat dengan trik ×5/×25/×125, ×11, ×99, dan gunakan Trik Angka Satuan (Last Digit) untuk menebak opsi pilihan ganda dalam hitungan detik.',
    relatedSubtopics: ['Numerik - Berhitung'],
    relatedQuestionIds: ['tiu-16', 'tiu-18', 'tiu-51', 'tiu-53', 'tiu-54'],
    keywords: ['perkalian', 'satuan', 'last digit', '125', '25', '11', '99', 'ciri bagi', 'estimasi', 'distributif', 'faktor'],
    rules: [
      {
        title: '1. Trik Sifat Distributif (Keluarkan Faktor Kembar)',
        text: 'a×k + b×k = (a + b) × k! Melihat 76,4 × 9 + 23,6 × 9? Jangan kalikan desimalnya — keluarkan 9, jumlahkan 76,4 + 23,6 = 100, lalu 100 × 9 = 900 dalam 3 detik!'
      },
      {
        title: '2. Trik Kali/Bagi 5, 25, dan 125',
        text: '×5 = bagi 2 lalu ×10; ×25 = bagi 4 lalu ×100; ×125 = bagi 8 lalu ×1000. Sebaliknya, ÷25 = ×4 lalu geser koma 2 langkah ke kiri!'
      },
      {
        title: '3. Trik Angka Satuan (Last Digit) Pilihan Ganda',
        text: 'Jika opsi A–E memiliki angka terakhir berbeda, cukup hitung digit satuan dari setiap suku! Contoh: 197×203 + 18×24 → satuan (7×3) + (8×4) = 1 + 2 = 3 → langsung pilih opsi berakhiran 3.'
      },
      {
        title: '4. Trik ×99, ×11, & Ciri Habis Dibagi',
        text: 'a × 99 = 100a − a; ab × 11 = a|(a+b)|b. Habis dibagi 3/9 jika jumlah digit habis dibagi 3/9; habis dibagi 4 jika 2 digit terakhir habis dibagi 4.'
      }
    ],
    cheatTables: [
      {
        title: 'Konversi Operasi Hitung Cepat & Distributif',
        maskable: true,
        rows: [
          { exprHtml: 'a&times;k + b&times;k', decimal: '(a + b) &times; k', percent: '76,4&times;9 + 23,6&times;9 = 900', note: 'Keluarkan faktor kembar' },
          { exprHtml: '&times; 5', decimal: '&divide; 2 lalu &times; 10', percent: '48 &times; 5 = 240', note: 'Lebih cepat dibagi 2' },
          { exprHtml: '&times; 25', decimal: '&divide; 4 lalu &times; 100', percent: '36 &times; 25 = 900', note: '36÷4 = 9 → 900' },
          { exprHtml: '&times; 125', decimal: '&divide; 8 lalu &times; 1000', percent: '64 &times; 125 = 8.000', note: '64÷8 = 8 → 8.000' },
          { exprHtml: '&divide; 25', decimal: '&times; 4 lalu &divide; 100', percent: '350 &divide; 25 = 14', note: '350×4 = 1400 → 14' },
          { exprHtml: '&times; 99', decimal: '&times; 100 &minus; bilangan', percent: '47 &times; 99 = 4.653', note: '4700 − 47' },
          { exprHtml: 'ab &times; 11', decimal: 'a | (a+b) | b', percent: '35 &times; 11 = 385', note: 'Jika a+b ≥ 10, simpan 1 ke kiri' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Sifat Distributif Faktor Kembar (Pola TIU-51)',
        problemHtml: '76,4 &times; 9 + 23,6 &times; 9',
        ordinaryTime: '~45 detik (dua perkalian desimal manual)',
        olympiadTime: '~4 detik (keluarkan 9 → 100 × 9)',
        steps: [
          {
            label: 'Langkah 1 — Keluarkan Pengali Kembar (9)',
            exprHtml: '(76,4 + 23,6) &times; 9',
            note: 'Perhatikan kedua suku sama-sama dikali 9, sedangkan ekor desimal ,4 dan ,6 saling melengkapi jadi bilangan bulat.'
          },
          {
            label: 'Langkah 2 — Jumlahkan Menjadi 100 Lalu Kalikan',
            exprHtml: '100 &times; 9 = <strong>900</strong>',
            note: 'Selesai di kepala tanpa kertas coretan!'
          }
        ],
        finalAnswer: '900'
      },
      {
        title: 'Contoh 2 — Kombinasi ×125 dan ×25 Tanpa Kertas',
        problemHtml: '64 &times; 125 + 48 &times; 25',
        ordinaryTime: '~60 detik (perkalian bersusun)',
        olympiadTime: '~8 detik (bagi 8 & bagi 4)',
        steps: [
          {
            label: 'Langkah 1 — Ganti 125 = 1000/8 dan 25 = 100/4',
            exprHtml: `${cancel(64, 8, 'a')} &times; ${frac(1000, cancel(8, '', 'a'))} + ${cancel(48, 12, 'b')} &times; ${frac(100, cancel(4, '', 'b'))}`,
            note: '64 ÷ 8 = 8 dan 48 ÷ 4 = 12.'
          },
          {
            label: 'Langkah 2 — Jumlahkan Ribuan dan Ratusan',
            exprHtml: '8.000 + 1.200 = <strong>9.200</strong>',
            note: 'Nol perkalian bersusun, akurasi 100%.'
          }
        ],
        finalAnswer: '9.200'
      },
      {
        title: 'Contoh 3 — Cek Angka Satuan + Selisih Kuadrat',
        problemHtml: '197 &times; 203 + 18 &times; 24',
        ordinaryTime: '~80 detik (hitung manual)',
        olympiadTime: '~10 detik (last digit & 200² − 3²)',
        steps: [
          {
            label: 'Langkah 1 — Cek Digit Satuan Dulu (Eliminasi Opsi)',
            exprHtml: '(…7 &times; …3) + (…8 &times; …4) &rarr; …1 + …2 = <strong>…3</strong>',
            note: 'Jawaban PASTI berakhiran angka 3. Jika hanya satu opsi berakhiran 3, langsung pilih!'
          },
          {
            label: 'Langkah 2 — Verifikasi Eksak Jika Perlu',
            exprHtml: '(200 &minus; 3)(200 + 3) + (21 &minus; 3)(21 + 3) = (40.000 &minus; 9) + (441 &minus; 9) = 39.991 + 432 = <strong>40.423</strong>',
            note: 'Kedua suku ternyata pasangan simetris selisih kuadrat!'
          }
        ],
        finalAnswer: '40.423'
      }
    ]
  },

  // =========================================================================
  // 4. AKAR KUADRAT, PANGKAT & DESIMAL CEPAT
  // =========================================================================
  {
    id: 'akar-pangkat-desimal',
    category: 'TIU Numerik',
    badge: 'Trik 5 Detik',
    badgeVariant: 'neutral',
    title: 'Akar Kuadrat, Pangkat & Desimal Cepat',
    estMinutes: 5,
    timeSaved: 'Hemat ~40 dtk/soal',
    summary:
      'Tebak akar kuadrat bilangan 4 digit dalam 5 detik, kuasai aturan geser koma akar desimal, dan sederhanakan pangkat besar tanpa kalkulator.',
    relatedSubtopics: ['Numerik - Berhitung'],
    relatedQuestionIds: ['tiu-19'],
    keywords: ['akar', 'kuadrat', 'pangkat', 'eksponen', 'desimal', '0,0625', '√'],
    rules: [
      {
        title: '1. Aturan Geser Koma Akar Desimal (Jangan Terjebak!)',
        text: 'Banyak angka di belakang koma setelah diakarkan = SETENGAHNYA. Maka √0,0625 (4 angka desimal) = 0,25 (2 angka desimal), sedangkan √0,0009 (4 angka) = 0,03.'
      },
      {
        title: '2. Menebak Akar Kuadrat 3–4 Digit dalam 5 Detik',
        text: '(a) Pisahkan 2 digit terakhir → apit sisanya dengan kuadrat 1–10 untuk dapat puluhan. (b) Lihat digit satuan (1→1/9, 4→2/8, 5→5, 6→4/6, 9→3/7). (c) Bandingkan dengan kuadrat akhiran 5 di tengahnya!'
      },
      {
        title: '3. Faktor Keluarkan Pangkat Terkecil',
        text: 'Melihat penjumlahan pangkat seperti 2¹⁰ + 2¹⁰ + 2¹⁰ + 2¹⁰? Jangan hitung 1024! Langsung faktorkan: 4 × 2¹⁰ = 2² × 2¹⁰ = 2¹².'
      }
    ],
    cheatTables: [
      {
        title: 'Tabel Kuadrat 11–25 & Pasangan Digit Akar',
        maskable: true,
        rows: [
          { exprHtml: '11&sup2; / 12&sup2; / 13&sup2;', decimal: '121 / 144 / 169', percent: 'Akhiran 1 → 1 atau 9', note: 'Wajib refleks' },
          { exprHtml: '14&sup2; / 15&sup2; / 16&sup2;', decimal: '196 / 225 / 256', percent: 'Akhiran 4 → 2 atau 8', note: '16² = 2⁸ = 256' },
          { exprHtml: '17&sup2; / 18&sup2; / 19&sup2;', decimal: '289 / 324 / 361', percent: 'Akhiran 6 → 4 atau 6', note: '19² = 361' },
          { exprHtml: '21&sup2; / 22&sup2; / 23&sup2;', decimal: '441 / 484 / 529', percent: 'Akhiran 9 → 3 atau 7', note: '23² = 529' },
          { exprHtml: '24&sup2; / 25&sup2;', decimal: '576 / 625', percent: 'Akhiran 5 → pasti 5', note: '√0,0625 = 0,25' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Tebak √4.761 dalam 5 Detik',
        problemHtml: '&radic;4.761',
        ordinaryTime: '~70 detik (coba-coba perkalian)',
        olympiadTime: '~5 detik (apit puluhan + cek tengah 65²)',
        steps: [
          {
            label: 'Langkah 1 — Pisahkan 2 Digit Terakhir: [47 | 61]',
            exprHtml: '6&sup2; = 36 &lt; <strong>47</strong> &lt; 49 = 7&sup2; &rArr; puluhan = <strong>6</strong>',
            note: 'Nilai √4.761 pasti berada di antara 60 dan 70.'
          },
          {
            label: 'Langkah 2 — Lihat Digit Satuan 1 → Kandidat 61 atau 69',
            exprHtml: 'Tengah: 65&sup2; = 4.225 &lt; 4.761 &rArr; pilih yang lebih besar = <strong>69</strong>',
            note: 'Karena 4.761 lebih besar dari 65² (4.225), jawabannya pasti 69!'
          }
        ],
        finalAnswer: '69'
      },
      {
        title: 'Contoh 2 — Akar Desimal & Pecahan Istimewa (Pola TIU-19)',
        problemHtml: '&radic;0,0625 + &radic;2,25 &minus; (0,375 : 0,75)',
        ordinaryTime: '~65 detik',
        olympiadTime: '~12 detik',
        steps: [
          {
            label: 'Langkah 1 — Hitung Akar Desimal dengan Aturan Setengah Koma',
            exprHtml: '&radic;0,0625 = 0,25 &nbsp;|&nbsp; &radic;2,25 = 1,5',
            note: '√625 = 25 (4 desimal → 2 desimal: 0,25); √225 = 15 (2 desimal → 1 desimal: 1,5).'
          },
          {
            label: 'Langkah 2 — Pakai Pecahan Per-8 untuk 0,375 : 0,75',
            exprHtml: `0,25 + 1,5 &minus; (${frac(3, 8)} : ${frac(6, 8)}) = 1,75 &minus; ${frac(3, 6)} = 1,75 &minus; 0,5 = <strong>1,25</strong>`,
            note: 'Karena penyebutnya sama-sama 8, 3/8 : 6/8 langsung menjadi 3/6 = 0,5.'
          }
        ],
        finalAnswer: '1,25'
      }
    ]
  },

  // =========================================================================
  // 5. PERSENTASE & ARITMETIKA SOSIAL KILAT
  // =========================================================================
  {
    id: 'persentase-aritmetika-sosial',
    category: 'TIU Numerik',
    badge: 'Sering Muncul',
    badgeVariant: 'primary',
    title: 'Persentase & Aritmetika Sosial Kilat',
    estMinutes: 5,
    timeSaved: 'Hemat ~45 dtk/soal',
    summary:
      'Balikkan persen dengan sifat komutatif (x% dari y = y% dari x), hitung diskon bertingkat dalam 1 rumus, dan cari harga label tanpa aljabar bertahap.',
    relatedSubtopics: ['Numerik - Berhitung', 'Numerik - Perbandingan Kuantitatif', 'Numerik - Soal Cerita'],
    relatedQuestionIds: ['tiu-26', 'tiu-34', 'tiu-52', 'tiu-55'],
    keywords: ['persen', 'x%', 'diskon', 'untung', 'rugi', 'harga label', 'komutatif', 'aritmetika sosial'],
    rules: [
      {
        title: '1. Sifat Komutatif Persen (Trik Rahasia Olimpiade!)',
        text: 'x% dari y SELALU sama dengan y% dari x! Sulit hitung 16% dari 25? Balik saja jadi 25% dari 16 = 1/4 × 16 = 4!'
      },
      {
        title: '2. Persentase Balik: "A adalah x% dari B"',
        text: 'Langsung tulis x = (A × 100) / B, lalu coret angka nol dan sederhanakan pecahannya! Jika A/B menyederhana jadi pecahan istimewa (mis. 3/8), langsung baca 37,5!'
      },
      {
        title: '3. Rumus Kilat Diskon Bertingkat (a% + b%)',
        text: 'Diskon bertingkat a% lalu b% BUKAN (a + b)%, melainkan D_total = a + b − (a×b)/100. Contoh: diskon 20% + 10% = 30 − 2 = 28% (selalu lebih kecil dari diskon tunggal 30%).'
      },
      {
        title: '4. Rumus 1 Baris Harga Label (Diskon & Tetap Untung)',
        text: 'Harga Label = Harga Beli × (100 + %Untung) / (100 − %Diskon). Cukup 1 pecahan lalu coret silang!'
      }
    ],
    cheatTables: [
      {
        title: 'Formula Cepat Persentase & Aritmetika Sosial',
        maskable: true,
        rows: [
          { exprHtml: 'x% &times; y', decimal: 'y% &times; x', percent: 'Komutatif Persen', note: '16%×25 = 25%×16 = 4' },
          { exprHtml: 'A = x% dari B', decimal: `x = ${frac('A &times; 100', 'B')}`, percent: '580 dari 1450 → 40%', note: 'Coret nol lalu bagi langsung' },
          { exprHtml: 'Diskon a% + b%', decimal: 'a + b &minus; (ab / 100)%', percent: '20% + 10% = 28%', note: 'Selalu < a + b' },
          { exprHtml: 'Naik a%, Turun a%', decimal: 'Pasti TURUN (a&sup2;/100)%', percent: '+20% lalu −20% = −4%', note: 'Tidak kembali ke semula!' },
          { exprHtml: 'Harga Label (HL)', decimal: `HB &times; ${frac('100 + U', '100 &minus; D')}`, percent: 'Untung U% pasca diskon D%', note: '1 baris langsung selesai' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Mencari x% dengan Coret Nol (Pola TIU-52)',
        problemHtml: '580 adalah <strong>x%</strong> dari 1.450. Tentukan nilai x!',
        ordinaryTime: '~45 detik (bagi bersusun 580 ÷ 1450)',
        olympiadTime: '~8 detik (coret nol lalu lihat 145 × 4 = 580)',
        steps: [
          {
            label: 'Langkah 1 — Susun Pecahan x = (580 × 100) / 1.450',
            exprHtml: `580 = ${frac('x', 100)} &times; 1.450 &rArr; x = ${frac(`580 &times; ${cancel(100, 10, 'a')}`, cancel('1.450', 145, 'a'))}`,
            note: 'Coret 1 angka nol dari 100 dan 1.450 terlebih dahulu.'
          },
          {
            label: 'Langkah 2 — Coret 580 ÷ 145 = 4',
            exprHtml: `x = ${frac(`${cancel(580, 4, 'b')} &times; 10`, cancel(145, '', 'b'))} = 4 &times; 10 = <strong>40</strong>`,
            note: 'Cek cepat kelipatan 145: 145 × 2 = 290, maka 145 × 4 = 580. Hasil eksak x = 40!'
          }
        ],
        finalAnswer: '40'
      },
      {
        title: 'Contoh 2 — Membalik Persen dengan Sifat Komutatif',
        problemHtml: '16% dari 25 + 32% dari 12,5',
        ordinaryTime: '~50 detik (hitung perseratus manual)',
        olympiadTime: '~6 detik (balikkan persen → pecahan istimewa)',
        steps: [
          {
            label: 'Langkah 1 — Tukar Posisi Persennya',
            exprHtml: '25% dari 16 + 12,5% dari 32',
            note: 'Karena x% × y = (xy)/100 = y% × x, kita bebas memindahkan tanda % ke bilangan yang istimewa!'
          },
          {
            label: 'Langkah 2 — Gunakan 25% = 1/4 dan 12,5% = 1/8',
            exprHtml: `${frac(1, 4)} &times; 16 + ${frac(1, 8)} &times; 32 = 4 + 4 = <strong>8</strong>`,
            note: 'Langsung ketemu 8 di kepala tanpa coret kertas.'
          }
        ],
        finalAnswer: '8'
      },
      {
        title: 'Contoh 3 — Harga Label Agar Untung 20% Setelah Diskon 20% (Pola TIU-34)',
        problemHtml: 'HB = Rp360.000, Diskon = 20%, Target Untung = 20%. Cari Harga Label!',
        ordinaryTime: '~65 detik (cari HJ lalu bagi 0,8)',
        olympiadTime: '~10 detik (1 baris perbandingan)',
        steps: [
          {
            label: 'Langkah 1 — Masukkan ke Rumus HL = HB × (100+U)/(100−D)',
            exprHtml: `HL = 360.000 &times; ${frac('100 + 20', '100 &minus; 20')} = 360.000 &times; ${frac(120, 80)}`,
            note: 'Sederhanakan 120/80 menjadi 3/2.'
          },
          {
            label: 'Langkah 2 — Coret 360.000 dengan 2',
            exprHtml: `${cancel('360.000', '180.000', 'a')} &times; ${frac(3, cancel(2, '', 'a'))} = <strong>Rp540.000</strong>`,
            note: '180.000 × 3 = Rp540.000.'
          }
        ],
        finalAnswer: 'Rp540.000'
      }
    ]
  },

  // =========================================================================
  // 6. PERBANDINGAN & KERJA BERSAMA (METODE O-W-T)
  // =========================================================================
  {
    id: 'perbandingan-kerja',
    category: 'TIU Numerik',
    badge: 'Rumus 1 Baris',
    badgeVariant: 'neutral',
    title: 'Perbandingan Rasio Bertingkat & Kerja Bersama',
    estMinutes: 6,
    timeSaved: 'Hemat ~50 dtk/soal',
    summary:
      'Setarakan perbandingan 3–4 variabel (p:q dan r:q) dengan menyamakan variabel penghubung, serta tuntaskan soal proyek terhenti & kerja bersama dalam 1 baris.',
    relatedSubtopics: ['Numerik - Perbandingan Kuantitatif', 'Numerik - Soal Cerita'],
    relatedQuestionIds: ['tiu-31', 'tiu-32', 'tiu-41', 'tiu-42', 'tiu-43', 'tiu-44', 'tiu-45'],
    keywords: ['perbandingan', 'rasio', 'bertingkat', 'setara', 'senilai', 'berbalik nilai', 'proyek', 'pekerja', 'kerja bersama', 'owt'],
    rules: [
      {
        title: '1. Rasio Bertingkat: Samakan Variabel Penghubung (KPK)',
        text: 'Bertemu p : q = 3 : 4 dan r : q = 7 : 8? Lingkari huruf kembar (q), lalu setarakan angkanya (4 → 8 dengan ×2), sehingga p : q = 6 : 8 dan r : q = 7 : 8. Hati-hati urutan akhir: r : p = 7 : 6!'
      },
      {
        title: '2. Metode O-W-T (Objek / [Waktu × Tenaga])',
        text: 'Taruh HASIL/OBJEK (baju, tembok, proyek) di atas, dan taruh WAKTU × TENAGA (hari × mesin/pekerja) di bawah: O₁ / (W₁ × T₁) = O₂ / (W₂ × T₂). Otomatis benar untuk senilai & berbalik nilai!'
      },
      {
        title: '3. Rumus Kilat Proyek Terhenti (Langganan CAT BKN)',
        text: 'Tambahan Pekerja = (Pekerja Awal × Lama Berhenti) / Sisa Hari Efektif. Ingat: Sisa Hari Efektif = Target Awal − Sudah Bekerja − Lama Berhenti.'
      },
      {
        title: '4. Kerja Bersama 2 Orang & Rantai Perkalian Rasio',
        text: 'Kerja bersama: t = (a × b) / (a + b). Untuk rasio 4 variabel berantai (A:B, B:C, C:D → A:D), langsung kalikan pecahannya lalu coret silang: (A/B) × (B/C) × (C/D)!'
      }
    ],
    cheatTables: [
      {
        title: 'Rumus Cepat Perbandingan Rasio & Pekerjaan',
        maskable: true,
        rows: [
          { exprHtml: 'p:q &amp; r:q', decimal: 'Samakan q ke KPK', percent: '3:4 &amp; 7:8 → 6:8 &amp; 7:8', note: 'Cek urutan yang ditanya (r:p = 7:6)' },
          { exprHtml: 'A:B, B:C, C:D', decimal: `${frac('A', 'B')} &times; ${frac('B', 'C')} &times; ${frac('C', 'D')}`, percent: 'Rantai Coret Silang', note: 'Langsung dapat A : D' },
          { exprHtml: 'Perbandingan Majemuk', decimal: `${frac('O₁', 'W₁ &times; T₁')} = ${frac('O₂', 'W₂ &times; T₂')}`, percent: 'Metode O-W-T', note: 'Objek di atas, Waktu×Tenaga di bawah' },
          { exprHtml: 'Proyek Terhenti', decimal: frac('P &times; H_henti', 'H_sisa efektif'), percent: 'Tambahan pekerja', note: 'H_sisa = Target − Kerja − Henti' },
          { exprHtml: 'Kerja Bersama (2 Org)', decimal: frac('a &times; b', 'a + b'), percent: 'Kali per Jumlah', note: 'Contoh 12 & 20 → 240/32 = 7,5' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Menyetarakan Perbandingan 3 Variabel (Pola TIU-41)',
        problemHtml: 'Diketahui p : q = 3 : 4 dan r : q = 7 : 8. Tentukan perbandingan r : p!',
        ordinaryTime: '~45 detik (substitusi pecahan p = 3q/4)',
        olympiadTime: '~8 detik (setarakan q menjadi 8)',
        steps: [
          {
            label: 'Langkah 1 — Identifikasi Variabel Penghubung (q) Belum Setara',
            exprHtml: 'p : <strong>q</strong> = 3 : <strong>4</strong> &nbsp;|&nbsp; r : <strong>q</strong> = 7 : <strong>8</strong>',
            note: 'Nilai q masih berbeda (4 dan 8). Karena 8 adalah kelipatan 4, cukup kalikan rasio pertama dengan 2!'
          },
          {
            label: 'Langkah 2 — Setarakan q = 8 & Baca Urutan r : p',
            exprHtml: 'p : q = (3 : 4) &times; 2 = <strong>6 : 8</strong> &nbsp;|&nbsp; r : q = <strong>7 : 8</strong> &rArr; r : p = <strong>7 : 6</strong>',
            note: 'Teliti membaca soal: yang ditanya adalah r : p (yaitu 7 : 6), bukan r : q (7 : 8) dan bukan p : r (6 : 7)!'
          }
        ],
        finalAnswer: '7 : 6'
      },
      {
        title: 'Contoh 2 — Proyek Terhenti (Pola TIU-31)',
        problemHtml: 'Target 40 hari oleh 21 pekerja. Setelah 12 hari, berhenti 7 hari. Berapa pekerja tambahan?',
        ordinaryTime: '~85 detik (hitung total hari-orang)',
        olympiadTime: '~10 detik (1 pecahan langsung coret)',
        steps: [
          {
            label: 'Langkah 1 — Hitung Sisa Hari Efektif',
            exprHtml: 'H<sub>sisa</sub> = 40 &minus; 12 &minus; 7 = <strong>21 hari</strong>',
            note: 'Hati-hati: kurangkan hari yang sudah berjalan DAN hari terhenti.'
          },
          {
            label: 'Langkah 2 — Masukkan ke Rumus Tambahan Pekerja & Coret',
            exprHtml: `Tambahan = ${frac(`${cancel(21, '', 'a')} &times; 7`, cancel(21, '', 'a'))} = <strong>7 orang</strong>`,
            note: 'Angka 21 langsung dicoret — hasil tepat 7 orang tambahan (bukan 28 total pekerja!).'
          }
        ],
        finalAnswer: '7 orang'
      },
      {
        title: 'Contoh 3 — Kerja Bersama 2 Tim',
        problemHtml: 'Tim A merampungkan arsip dalam 12 jam, Tim B dalam 20 jam. Berapa jam jika bersama?',
        ordinaryTime: '~50 detik (samakan penyebut 1/12 + 1/20)',
        olympiadTime: '~8 detik (kali per jumlah)',
        steps: [
          {
            label: 'Langkah 1 — Terapkan t = (a × b) / (a + b)',
            exprHtml: `t = ${frac('12 &times; 20', '12 + 20')} = ${frac('12 &times; 20', 32)}`,
            note: 'Jangan dikalikan dulu! Coret faktor 4 dari 12 dan 32, lalu faktor 4 dari 20 dan 8.'
          },
          {
            label: 'Langkah 2 — Coret Silang',
            exprHtml: `${frac(`${cancel(12, 3, 'a')} &times; ${cancel(20, 5, 'b')}`, cancel(32, '8 → 2', 'a'))} = ${frac(15, 2)} = <strong>7,5 jam</strong>`,
            note: '7,5 jam = 7 jam 30 menit.'
          }
        ],
        finalAnswer: '7,5 jam'
      }
    ]
  },

  // =========================================================================
  // 7. KECEPATAN, JARAK, WAKTU & GERAK RELATIF
  // =========================================================================
  {
    id: 'kecepatan-gerak-relatif',
    category: 'TIU Numerik',
    badge: 'Anti Jebakan',
    badgeVariant: 'neutral',
    title: 'Kecepatan, Jarak, Waktu & Gerak Relatif',
    estMinutes: 5,
    timeSaved: 'Hemat ~40 dtk/soal',
    summary:
      'Kuasai rumus berpapasan vs menyusul, hindari jebakan kecepatan rata-rata pulang-pergi, dan konversi satuan menit/jam secara refleks.',
    relatedSubtopics: ['Numerik - Perbandingan Kuantitatif', 'Numerik - Soal Cerita'],
    relatedQuestionIds: ['tiu-27', 'tiu-33'],
    keywords: ['kecepatan', 'jarak', 'waktu', 'berpapasan', 'menyusul', 'harmonik', 'km/jam', 'jkw'],
    rules: [
      {
        title: '1. Berpapasan = Jumlahkan, Menyusul = Kurangkan',
        text: 'Dua kendaraan saling mendekat (berpapasan): t = Jarak Sisa / (v₁ + v₂). Satu mengejar yang lain (menyusul): t = Selisih Jarak / (v_cepat − v_lambat).'
      },
      {
        title: '2. Beda Jam Berangkat? Kurangi Dulu Jarak Awalnya!',
        text: 'Jika A berangkat lebih awal Δt jam, hitung jarak yang sudah ditempuh A (v_A × Δt), lalu mulai stopwatch bersama tepat saat B berangkat.'
      },
      {
        title: '3. Jebakan Klasik: Rata-Rata Pulang-Pergi BUKAN (v₁+v₂)/2!',
        text: 'Untuk jarak pergi = jarak pulang dengan kecepatan v₁ dan v₂, gunakan rata-rata harmonik: v_rata = (2 × v₁ × v₂) / (v₁ + v₂).'
      },
      {
        title: '4. Konversi Menit ke Pecahan Jam & m/s',
        text: '15 mnt = 1/4 jam, 20 mnt = 1/3 jam, 30 mnt = 1/2 jam, 45 mnt = 3/4 jam. Ubah km/jam → m/s cukup kalikan 5/18 (contoh: 72 km/j × 5/18 = 20 m/s).'
      }
    ],
    cheatTables: [
      {
        title: 'Ringkasan Rumus Gerak & Konversi',
        maskable: true,
        rows: [
          { exprHtml: 'Berpapasan', decimal: frac('S_sisa', 'v₁ + v₂'), percent: 'Saling mendekat', note: 'Kecepatan dijumlah' },
          { exprHtml: 'Menyusul', decimal: frac('S_selisih', 'v_cepat &minus; v_lambat'), percent: 'Searah mengejar', note: 'Kecepatan dikurang' },
          { exprHtml: 'Rata-rata Pulang-Pergi', decimal: frac('2 &times; v₁ &times; v₂', 'v₁ + v₂'), percent: 'Rata-rata harmonik', note: '60 & 40 km/j → 48 km/j!' },
          { exprHtml: 'km/jam &rarr; m/s', decimal: '&times; 5/18', percent: '36 km/j = 10 m/s', note: '72 km/j = 20 m/s' },
          { exprHtml: '2 jam 15 menit', decimal: `${mixed(2, 1, 4)} = ${frac(9, 4)} jam`, percent: '2,25 jam', note: 'Bukan 2,15 jam!' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Berpapasan Beda Jam Berangkat (Pola TIU-33)',
        problemHtml: 'Jarak A–B = 280 km. Roni 07.00 (60 km/j), Sinta 07.30 (65 km/j). Kapan berpapasan?',
        ordinaryTime: '~75 detik (persamaan x dan 280−x)',
        olympiadTime: '~15 detik (potong jarak awal lalu bagi jumlah v)',
        steps: [
          {
            label: 'Langkah 1 — Hitung Sisa Jarak pada Pukul 07.30',
            exprHtml: 'S<sub>awal</sub> = 60 &times; 0,5 = 30 km &rArr; S<sub>sisa</sub> = 280 &minus; 30 = <strong>250 km</strong>',
            note: 'Roni sudah melaju 30 menit (0,5 jam) sebelum Sinta berangkat.'
          },
          {
            label: 'Langkah 2 — Bagi Sisa Jarak dengan Jumlah Kecepatan',
            exprHtml: `t = ${frac(250, '60 + 65')} = ${frac(250, 125)} = 2 jam &rArr; 07.30 + 2 jam = <strong>09.30</strong>`,
            note: 'Tambahkan waktu t ke jam berangkat orang KEDUA (07.30).'
          }
        ],
        finalAnswer: '09.30'
      },
      {
        title: 'Contoh 2 — Kecepatan Rata-Rata Pulang Pergi',
        problemHtml: 'Pergi 60 km/jam, pulang melalui rute sama 40 km/jam. Berapa kecepatan rata-rata?',
        ordinaryTime: '~60 detik (misalkan jarak s)',
        olympiadTime: '~8 detik (rata-rata harmonik)',
        steps: [
          {
            label: 'Langkah 1 — Terapkan 2v₁v₂ / (v₁ + v₂)',
            exprHtml: `v<sub>rata</sub> = ${frac('2 &times; 60 &times; 40', '60 + 40')} = ${frac(4800, 100)} = <strong>48 km/jam</strong>`,
            note: 'Perhatikan: hasilnya 48 km/jam, BUKAN (60+40)/2 = 50 km/jam! Kecepatan rata-rata selalu condong ke kecepatan yang lebih lambat.'
          }
        ],
        finalAnswer: '48 km/jam'
      }
    ]
  },

  // =========================================================================
  // 8. POLA DERET ANGKA & RATA-RATA METODE GAUSS
  // =========================================================================
  {
    id: 'deret-rata-rata-gauss',
    category: 'TIU Numerik',
    badge: 'Skor Cepat',
    badgeVariant: 'neutral',
    title: 'Pola Deret Angka & Rata-Rata Metode Gauss',
    estMinutes: 6,
    timeSaved: 'Hemat ~45 dtk/soal',
    summary:
      'Pindai 5 pola deret CAT BKN secara sistematis, hitung rata-rata deret dalam 3 detik lewat pasangan simetris Gauss, dan selesaikan rata-rata gabungan dengan trik jungkat-jungkit (aligasi).',
    relatedSubtopics: ['Numerik - Deret Angka', 'Numerik - Perbandingan Kuantitatif'],
    relatedQuestionIds: ['tiu-21', 'tiu-22', 'tiu-23', 'tiu-24', 'tiu-25', 'tiu-29'],
    keywords: ['deret', 'pola', 'fibonacci', 'larik', 'rata-rata', 'gauss', 'aligasi', 'statistika'],
    rules: [
      {
        title: '1. Radar 5 Detik Pemindaian Deret Angka',
        text: 'Cek berurutan: (1) Angka naik-turun berselang? → pasti Larik Ganda (loncat 1 atau 2). (2) Melonjak drastis? → perkalian bertingkat (×1, ×2, ×3…). (3) Suku = jumlah 2 suku sebelumnya? → Fibonacci. (4) Naik halus? → cek selisih tingkat 1 & 2.'
      },
      {
        title: '2. Pasangan Simetris Gauss untuk Rata-Rata & Jumlah',
        text: 'Jika sekumpulan bilangan simetris (mis. 42, 52, 60, 68, 78), rata-ratanya langsung = nilai tengah (60) atau (ujung awal + ujung akhir) / 2! Tidak perlu menjumlahkan semuanya.'
      },
      {
        title: '3. Trik Jungkat-Jungkit (Aligasi) Rata-Rata Gabungan',
        text: 'Diketahui rata-rata kelompok A, kelompok B, dan rata-rata gabungan G? Perbandingan jumlah anggotanya adalah KEBALIKAN selisihnya ke G: n_A : n_B = |B − G| : |A − G|!'
      }
    ],
    cheatTables: [
      {
        title: 'Kamus Cepat Pola Deret & Statistika',
        maskable: true,
        rows: [
          { exprHtml: 'Naik-turun selang', decimal: 'Larik Ganda (loncat 1)', percent: '3, 45, 6, 40, 12, 35…', note: 'Pisahkan ganjil & genap' },
          { exprHtml: 'Selisih berubah teratur', decimal: 'Bertingkat Dua', percent: '+3, +6, +10, +15…', note: 'Selisih tingkat-2: +3, +4, +5' },
          { exprHtml: 'Uₙ = Uₙ₋₂ + Uₙ₋₁', decimal: 'Pola Fibonacci', percent: '2, 5, 7, 12, 19, 31…', note: 'Jumlah 2 suku sebelumnya' },
          { exprHtml: 'Rata-rata Aritmetika', decimal: frac('U_awal + U_akhir', 2), percent: 'Trik Gauss', note: 'Berlaku utk jarak simetris' },
          { exprHtml: 'Rata-rata Gabungan', decimal: 'n_A : n_B = |B−G| : |A−G|', percent: 'Trik Aligasi', note: 'Tukar silang selisih!' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Rata-Rata Pasangan Simetris (Pola TIU-29)',
        problemHtml: 'Rata-rata dari: 42, 52, 60, 68, 78',
        ordinaryTime: '~35 detik (jumlahkan 5 angka lalu bagi 5)',
        olympiadTime: '~3 detik (pasangkan ujung-ujung)',
        steps: [
          {
            label: 'Langkah 1 — Pasangkan Ujung Kiri & Ujung Kanan',
            exprHtml: '(42 + 78) = 120 &nbsp;|&nbsp; (52 + 68) = 120 &nbsp;|&nbsp; Tengah = 60',
            note: 'Setiap pasangan rata-ratanya 120 ÷ 2 = 60, dan angka tengahnya juga 60!'
          },
          {
            label: 'Langkah 2 — Simpulkan Seketika',
            exprHtml: 'Rata-rata = <strong>60</strong>',
            note: 'Sangat cepat untuk soal Perbandingan Kuantitatif X vs Y.'
          }
        ],
        finalAnswer: '60'
      },
      {
        title: 'Contoh 2 — Aligasi Rata-Rata Gabungan Tanpa Aljabar',
        problemHtml: 'Rata-rata nilai pria = 72, wanita = 82, gabungan = 76. Berapa rasio Pria : Wanita?',
        ordinaryTime: '~60 detik (persamaan 72P + 82W = 76(P+W))',
        olympiadTime: '~6 detik (selisih lalu tukar silang)',
        steps: [
          {
            label: 'Langkah 1 — Hitung Jarak Tiap Kelompok ke Gabungan (76)',
            exprHtml: 'Jarak Pria = |72 &minus; 76| = <strong>4</strong> &nbsp;|&nbsp; Jarak Wanita = |82 &minus; 76| = <strong>6</strong>',
            note: 'Semakin dekat ke rata-rata gabungan (76), semakin BANYAK anggotanya (seperti jungkat-jungkit).'
          },
          {
            label: 'Langkah 2 — Tukar Silang & Sederhanakan',
            exprHtml: `Pria : Wanita = 6 : 4 = <strong>3 : 2</strong>`,
            note: 'Verifikasi cepat: (3×72 + 2×82) ÷ 5 = 380 ÷ 5 = 76. Tepat!'
          }
        ],
        finalAnswer: '3 : 2'
      }
    ]
  },

  // =========================================================================
  // 9. DERET POLA HURUF & TRIK PATOKAN EJOTY (IMG_0340)
  // =========================================================================
  {
    id: 'deret-huruf-ejoty',
    category: 'TIU Numerik',
    badge: 'Wajib Hafal',
    badgeVariant: 'primary',
    title: 'Deret Pola Huruf & Trik Patokan EJOTY',
    estMinutes: 5,
    timeSaved: 'Hemat ~40 dtk/soal',
    summary:
      'Ubah deret huruf dan deret campuran angka-huruf (seperti 2G, 4J, 6M atau D, Q, G, O, J, M) menjadi angka seketika dengan 5 huruf jangkar EJOTY tanpa menghitung A-B-C dari awal.',
    relatedSubtopics: ['Numerik - Deret Huruf & Campuran'],
    relatedQuestionIds: ['tiu-46', 'tiu-47', 'tiu-48', 'tiu-49', 'tiu-50'],
    keywords: ['huruf', 'alfabet', 'ejoty', 'pola huruf', 'campuran', '2g', '4j', '6m', 'cermin', 'deret'],
    rules: [
      {
        title: '1. Hafal 5 Huruf Jangkar Kelipatan 5: E-J-O-T-Y',
        text: 'Cukup hafal 5 patokan ini + A = 1: E = 5, J = 10, O = 15, T = 20, Y = 25 (dan Z = 26). Untuk mencari posisi huruf apa pun, cukup geser 1–2 langkah dari jangkar terdekat (mis. M = O − 2 = 13, G = E + 2 = 7)!'
      },
      {
        title: '2. Deret Campuran Angka-Huruf: Pisahkan Kedua Jalurnya',
        text: 'Bertemu 2G, 4J, 6M, …? Baca jalurnya terpisah: angka (2, 4, 6 → +2 → 8) dan huruf (G=7, J=10, M=13 → +3 → 16 = P). Gabungkan kembali jadi 8P!'
      },
      {
        title: '3. Huruf Naik-Turun? Langsung Cek Larik Ganjil & Genap',
        text: 'Jika huruf terlihat melompat maju-mundur (D, Q, G, O, J, M, …), hampir pasti terdiri dari 2 larik selang-seling. Pisahkan suku 1-3-5 dan suku 2-4-6!'
      },
      {
        title: '4. Bonus Olimpiade: Pasangan Cermin Alfabet (Jumlah = 27)',
        text: 'Pasangan huruf berlawanan dari ujung A dan Z selalu berjumlah 27: A(1)+Z(26)=27, C(3)+X(24)=27, O(15)+L(12)=27. Sangat cepat untuk deret pasangan seperti AZ, CX, FU, JQ, OL!'
      }
    ],
    cheatTables: [
      {
        title: 'Patokan Jangkar Alfabet EJOTY (Wajib Refleks!)',
        maskable: true,
        rows: [
          { exprHtml: 'A / B / C / D', decimal: '1 / 2 / 3 / 4', percent: 'Awal alfabet', note: 'A = 1, D = 4' },
          { exprHtml: '<strong>E</strong> (Jangkar 5)', decimal: '<strong>5</strong>', percent: 'F=6 • G=7 • H=8 • I=9', note: 'G = E + 2 = 7' },
          { exprHtml: '<strong>J</strong> (Jangkar 10)', decimal: '<strong>10</strong>', percent: 'K=11 • L=12 • M=13 • N=14', note: 'M = 13 (tengah alfabet!)' },
          { exprHtml: '<strong>O</strong> (Jangkar 15)', decimal: '<strong>15</strong>', percent: 'P=16 • Q=17 • R=18 • S=19', note: 'P = O + 1 = 16' },
          { exprHtml: '<strong>T</strong> (Jangkar 20)', decimal: '<strong>20</strong>', percent: 'U=21 • V=22 • W=23 • X=24', note: 'W = T + 3 = 23' },
          { exprHtml: '<strong>Y</strong> (Jangkar 25) &amp; Z', decimal: '<strong>25</strong> &amp; 26', percent: 'Pasangan cermin: jumlah = 27', note: 'Mis. O(15) ↔ L(12)' }
        ]
      }
    ],
    workedExamples: [
      {
        title: 'Contoh 1 — Deret Campuran Angka-Huruf (Pola TIU-46)',
        problemHtml: '2G, &nbsp; 4J, &nbsp; 6M, &nbsp; <strong>…</strong>',
        ordinaryTime: '~35 detik (hitung jari A-B-C berulang)',
        olympiadTime: '~6 detik (konversi EJOTY langsung)',
        steps: [
          {
            label: 'Langkah 1 — Pisahkan Jalur Angka & Konversi Huruf via EJOTY',
            exprHtml: 'Angka: 2 &rarr; 4 &rarr; 6 (+2) &nbsp;|&nbsp; Huruf: G(7) &rarr; J(10) &rarr; M(13) (+3)',
            note: 'G = E+2 = 7; J = 10; M = O−2 = 13. Polanya langsung terbaca jelas: angka +2, huruf +3.'
          },
          {
            label: 'Langkah 2 — Hitung Suku Berikutnya & Ubah Balik ke Huruf',
            exprHtml: 'Angka: 6 + 2 = <strong>8</strong> &nbsp;|&nbsp; Huruf: 13 + 3 = 16 = O+1 = <strong>P</strong> &rArr; <strong>8P</strong>',
            note: 'Dari jangkar O = 15, huruf ke-16 pasti P. Gabungkan menjadi 8P!'
          }
        ],
        finalAnswer: '8P'
      },
      {
        title: 'Contoh 2 — Deret Huruf Larik Ganda (Pola TIU-47)',
        problemHtml: 'D, &nbsp; Q, &nbsp; G, &nbsp; O, &nbsp; J, &nbsp; M, &nbsp; <strong>…, &nbsp; …</strong>',
        ordinaryTime: '~50 detik (bingung karena huruf naik-turun)',
        olympiadTime: '~10 detik (pisahkan larik ganjil & genap)',
        steps: [
          {
            label: 'Langkah 1 — Larik Ganjil (Suku 1, 3, 5, 7)',
            exprHtml: 'D(4) &rarr; G(7) &rarr; J(10) &rarr; 10 + 3 = <strong>13 (M)</strong>',
            note: 'Larik ganjil selalu bertambah +3: 4, 7, 10, 13 → huruf M.'
          },
          {
            label: 'Langkah 2 — Larik Genap (Suku 2, 4, 6, 8)',
            exprHtml: 'Q(17) &rarr; O(15) &rarr; M(13) &rarr; 13 &minus; 2 = <strong>11 (K)</strong>',
            note: 'Larik genap selalu berkurang −2: 17, 15, 13, 11 → setelah J(10) adalah huruf K.'
          }
        ],
        finalAnswer: 'M, K'
      }
    ]
  }
];

export function getTrickModuleById(moduleId) {
  return MATH_TRICK_MODULES.find((m) => m.id === moduleId) || MATH_TRICK_MODULES[0];
}

export function getTrickModulesForSubtopic(subtopic) {
  if (!subtopic) return [];
  return MATH_TRICK_MODULES.filter((m) => m.relatedSubtopics.includes(subtopic));
}

export function getRecommendedTrickForQuestion(question) {
  if (!question || question.category !== 'TIU') return null;
  const direct = MATH_TRICK_MODULES.find((m) => (m.relatedQuestionIds || []).includes(question.id));
  if (direct) return direct;
  const bySubtopic = getTrickModulesForSubtopic(question.subtopic);
  return bySubtopic.length > 0 ? bySubtopic[0] : null;
}
