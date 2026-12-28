# Tebak Data

**Main langsung: [agunggust.github.io/tebak-data](https://agunggust.github.io/tebak-data/)**

Game web ringan: dua provinsi muncul di papan penunjuk jalan, kamu tebak mana yang angkanya lebih tinggi. Semua angkanya data resmi Badan Pusat Statistik (BPS) untuk 38 provinsi, dan proses olah datanya bisa ditelusuri dari tabel mentah sampai layar game.

**In English:** a small browser game where you guess which of two Indonesian provinces has the higher figure. It runs on official BPS (Statistics Indonesia) tables for all 38 provinces. The repo includes the raw tables, a cleaning script with reconciliation checks, a tidy dataset and automated tests. No server and no dependencies.

## Cara main

Buka [link mainnya](https://agunggust.github.io/tebak-data/), atau unduh repo ini lalu buka `index.html` di browser. Tidak perlu instalasi atau server.

1. Pilih topik, atau biarkan **Campur semua**.
2. Pilih provinsi yang menurutmu angkanya lebih tinggi. Bisa diklik, bisa juga pakai panah kiri dan kanan.
3. Satu ronde berisi 10 soal, dari yang selisih peringkatnya jauh sampai yang mepet.

Di bawah game ada peringkat 38 provinsi untuk tiap indikator.

## Temuan dari datanya

- **Bali punya lebih banyak motor daripada penduduk.** Ada 4.756.197 motor untuk 4.461.300 orang, atau 1.066 motor per 1.000 penduduk. Angka nasionalnya 511.
- **Provinsi dengan motor terbanyak bukan yang paling padat motor.** Jawa Barat nomor 1 dalam jumlah (24,3 juta), tapi nomor 18 kalau dihitung per penduduk (478).
- **Jawa Timur panen padi paling banyak pada 2025**, 10,44 juta ton GKG, tipis di atas Jawa Barat dengan 10,23 juta ton.

## Data

| Indikator | Tahun | Satuan | Tabel BPS |
|---|---|---|---|
| Jumlah sepeda motor | 2025, angka sementara | unit | [Kendaraan bermotor](https://www.bps.go.id/id/statistics-table/3/VjJ3NGRGa3dkRk5MTlU1bVNFOTVVbmQyVURSTVFUMDkjMyMwMDAw/jumlah-kendaraan-bermotor-menurut-provinsi-dan-jenis-kendaraan--unit-.html?year=2025) |
| Motor per 1.000 penduduk | 2025, diolah sendiri | unit per 1.000 orang | Kendaraan bermotor dan Penduduk |
| Jumlah penduduk | 2025, hasil proyeksi | orang | [Penduduk](https://www.bps.go.id/id/statistics-table/3/V1ZSbFRUY3lTbFpEYTNsVWNGcDZjek53YkhsNFFUMDkjMyMwMDAw/jumlah-penduduk--laju-pertumbuhan-penduduk--distribusi-persentase-penduduk--kepadatan-penduduk--rasio-jenis-kelamin-penduduk-menurut-provinsi.html?year=2025) |
| Kepadatan penduduk | 2025 | orang per km² | Penduduk |
| Produksi padi | 2025 | ton gabah kering giling | [Luas panen dan produksi padi](https://www.bps.go.id/id/statistics-table/3/WmpaNk1YbGFjR0pOUjBKYWFIQlBSU3MwVHpOVWR6MDkjMyMwMDAw/luas-panen--produktivitas--dan-produksi-padi-menurut-provinsi.html?year=2025) |
| Indeks Pembangunan Manusia | 2026 | poin | [IPM metode baru](https://www.bps.go.id/id/statistics-table/2/MjIwNyMy/ipm--uhh-lf-sp2020---2026.html) |

Semua tabel diakses 28 Desember 2026. Judul lengkap, sumber asli dan tanggal pembaruan tiap tabel ada di [`data/sumber.json`](data/sumber.json). Data kendaraan di BPS berasal dari Kepolisian Negara Republik Indonesia.

## Cara olah datanya

1. **Ambil.** Tabel disalin apa adanya dari halaman BPS ke `data/mentah/`, termasuk format angka Indonesia (`2.590.309*`) dan tanda angka sementara.
2. **Bersihkan.** `skrip/bersihkan_data.py` mengubah format angka, menyimpan tanda sementara di kolom sendiri, dan menyamakan nama provinsi (`KEP. RIAU` jadi `Kepulauan Riau`). Kalau ada nama asing atau provinsi yang kurang, skrip berhenti.
3. **Cocokkan.** Ada 18 pengecekan otomatis, misalnya jumlah 38 provinsi harus sama dengan angka Indonesia yang dicetak BPS, dan produksi padi dibagi luas panen harus sama dengan produktivitasnya. Hasilnya di [`data/bersih/laporan_cek.md`](data/bersih/laporan_cek.md). Kalau satu saja gagal, data game tidak dibuat.
4. **Simpan.** Hasilnya [`data/bersih/provinsi.csv`](data/bersih/provinsi.csv) dalam format panjang (228 baris, satu baris per provinsi per indikator) dan `js/data.js` yang dibaca game.

### Keputusan soal data

- **Pemekaran Papua.** Di tabel kendaraan 2024, Papua Barat Daya masih digabung dengan Papua Barat, sedangkan Papua Selatan, Papua Tengah dan Papua Pegunungan masih digabung dengan Papua. Selnya bertanda `–`, yang gampang disangka nol. Karena itu game memakai data 2025 yang sudah terpisah untuk 38 provinsi. Untuk membandingkan 2024 dengan 2025, provinsi baru digabung lagi ke induknya.
- **Mobil penumpang dan bus tidak dipakai.** Mobil penumpang di Jawa Timur tercatat 5,59 juta, hampir dua kali Jawa Barat (2,98 juta). Bus di Jambi tercatat 33.720, dekat dengan Jawa Barat (36.679). Polanya sama di data 2024 dan belum ada penjelasannya di tabel, jadi lebih aman tidak dijadikan soal.
- **Kalimantan Utara perlu dibaca hati-hati.** Motornya naik 36,5% dari 2024 ke 2025, sementara wilayah lain paling tinggi naik 7,9%. Angka 2025 masih sementara, jadi bisa berubah.
- **Selisih tipis dibuang.** Pasangan soal harus berbeda minimal 3% (untuk IPM minimal 0,2 poin) supaya jawabannya tidak ditentukan pembulatan.

## Batasan

- Data kendaraan 2025 masih angka sementara dan bisa direvisi BPS.
- Data penduduk 2025 adalah proyeksi dari Sensus Penduduk 2020, bukan hitungan langsung.
- Jumlah motor di satu provinsi belum tentu sama dengan motor yang sehari-hari jalan di sana.
- IPM memakai data 2026, sedangkan indikator lain 2025. Dua provinsi dalam satu soal selalu dibandingkan pada indikator dan tahun yang sama.
- Tabel disalin sekali, jadi tidak ikut berubah kalau BPS memperbarui angkanya.

## Jalankan ulang

```bash
python skrip/bersihkan_data.py     # Python 3.10+, tanpa library tambahan
node --test "tes/*.test.js"        # Node 22+
```

Tesnya memastikan jawaban benar selalu provinsi yang nilainya lebih tinggi, tidak ada pasangan yang berulang dalam satu ronde, dan semua provinsi kebagian muncul.

## Isi folder

```
index.html              halaman game
css/gaya.css            tampilan, termasuk mode gelap
js/soal.js              pembuat soal
js/game.js              alur game dan grafik peringkat
js/data.js              data game, dibuat otomatis oleh skrip
data/mentah/            tabel BPS apa adanya
data/bersih/            data rapi dan laporan pengecekan
data/sumber.json        judul, tautan dan tanggal tiap tabel
skrip/bersihkan_data.py pembersihan dan pengecekan
tes/soal.test.js        tes pembuat soal
```

Sumber data: Badan Pusat Statistik. Proyek ini tidak berafiliasi dengan BPS.
