# Laporan pengecekan data

Dibuat otomatis oleh `skrip/bersihkan_data.py`.

| Cek | Hasil | Keterangan |
|---|---|---|
| kendaraan_2025: empat jenis kendaraan = kolom jumlah | lolos | semua baris pas |
| kendaraan_2025: jumlah provinsi = Indonesia (mobil_penumpang) | lolos | selisih 0 |
| kendaraan_2025: jumlah provinsi = Indonesia (bus) | lolos | selisih 0 |
| kendaraan_2025: jumlah provinsi = Indonesia (truk) | lolos | selisih 0 |
| kendaraan_2025: jumlah provinsi = Indonesia (sepeda_motor) | lolos | selisih 0 |
| kendaraan_2025: jumlah provinsi = Indonesia (jumlah) | lolos | selisih 0 |
| kendaraan_2024: empat jenis kendaraan = kolom jumlah | lolos | semua baris pas |
| kendaraan_2024: jumlah provinsi = Indonesia (mobil_penumpang) | lolos | selisih 0 |
| kendaraan_2024: jumlah provinsi = Indonesia (bus) | lolos | selisih 0 |
| kendaraan_2024: jumlah provinsi = Indonesia (truk) | lolos | selisih 0 |
| kendaraan_2024: jumlah provinsi = Indonesia (sepeda_motor) | lolos | selisih 0 |
| kendaraan_2024: jumlah provinsi = Indonesia (jumlah) | lolos | selisih 0 |
| penduduk_2025: jumlah provinsi = Indonesia | lolos | selisih -0.2 ribu, wajar karena pembulatan 0,1 ribu |
| penduduk_2025: persentase cocok dengan jumlah penduduk | lolos | semua baris pas |
| padi_2025: jumlah provinsi = Indonesia (luas_panen_ha) | lolos | selisih 1 |
| padi_2025: jumlah provinsi = Indonesia (produksi_ton_gkg) | lolos | selisih -3 |
| padi_2025: produksi / luas panen = produktivitas | lolos | semua baris pas |
| ipm_2026: nilai di antara 0 dan 100, angka nasional di antara nilai terendah dan tertinggi | lolos | IPM tidak bisa dijumlah, jadi ceknya cuma rentang |

## Pertumbuhan sepeda motor 2024 ke 2025

Provinsi hasil pemekaran di Papua digabung dulu supaya cakupannya sama dengan tabel 2024.

| Wilayah | 2024 | 2025 | Naik |
|---|---:|---:|---:|
| Kalimantan Utara | 265242 | 362141 | 36.5% |
| Maluku | 366080 | 395008 | 7.9% |
| Sulawesi Barat | 414147 | 446477 | 7.8% |
| Sulawesi Tenggara | 995935 | 1073231 | 7.8% |
| Sulawesi Tengah | 1364744 | 1470064 | 7.7% |
| Papua Barat + Papua Barat Daya | 351274 | 376195 | 7.1% |
| Kalimantan Barat | 2978605 | 3181143 | 6.8% |
| Papua + Papua Selatan + Papua Tengah + Papua Pegunungan | 808783 | 862023 | 6.6% |
| Gorontalo | 490219 | 522293 | 6.5% |
| Kepulauan Riau | 1313271 | 1397762 | 6.4% |
| Nusa Tenggara Barat | 2108928 | 2244140 | 6.4% |
| Sulawesi Utara | 947982 | 1005472 | 6.1% |
| Nusa Tenggara Timur | 1004308 | 1061305 | 5.7% |
| Riau | 4061792 | 4288370 | 5.6% |
| Kalimantan Timur | 3043787 | 3209385 | 5.4% |
| Jambi | 2450780 | 2582655 | 5.4% |
| Kalimantan Tengah | 1560623 | 1644478 | 5.4% |
| Bengkulu | 1073059 | 1128153 | 5.1% |
| Bali | 4528746 | 4756197 | 5.0% |
| Sulawesi Selatan | 4507930 | 4719350 | 4.7% |
| Sumatera Selatan | 3597011 | 3763804 | 4.6% |
| Aceh | 2475524 | 2590309 | 4.6% |
| Kalimantan Selatan | 2770194 | 2896477 | 4.6% |
| Banten | 7180120 | 7499678 | 4.5% |
| Jawa Barat | 23348676 | 24260590 | 3.9% |
| Lampung | 3712419 | 3852887 | 3.8% |
| Jawa Tengah | 19154994 | 19838639 | 3.6% |
| Maluku Utara | 358309 | 370868 | 3.5% |
| Jawa Timur | 19571995 | 20246077 | 3.4% |
| Sumatera Utara | 6953827 | 7169777 | 3.1% |
| Kepulauan Bangka Belitung | 1090482 | 1123495 | 3.0% |
| DI Yogyakarta | 2868505 | 2948478 | 2.8% |
| DKI Jakarta | 9167512 | 9376276 | 2.3% |
| Sumatera Barat | 2564210 | 2584223 | 0.8% |
