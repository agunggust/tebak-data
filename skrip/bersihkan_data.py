"""Bersihkan tabel provinsi BPS lalu bikin data untuk game Tebak Data.

Masukan : data/mentah/*.csv (disalin apa adanya dari halaman BPS), data/sumber.json
Keluaran: data/bersih/provinsi.csv  (format panjang, satu baris per provinsi per indikator)
          data/bersih/laporan_cek.md (hasil semua pengecekan)
          js/data.js               (data yang dibaca game)

Jalankan dari mana saja: python skrip/bersihkan_data.py
Cuma butuh Python 3.10 ke atas, tanpa library tambahan.
"""
import csv
import json
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
MENTAH = AKAR / "data" / "mentah"
BERSIH = AKAR / "data" / "bersih"

# 38 provinsi, urutan dan ejaan baku mengikuti tabel BPS
PULAU = {
    "Sumatera": ["Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Jambi", "Sumatera Selatan",
                 "Bengkulu", "Lampung", "Kepulauan Bangka Belitung", "Kepulauan Riau"],
    "Jawa": ["DKI Jakarta", "Jawa Barat", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Banten"],
    "Bali dan Nusa Tenggara": ["Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur"],
    "Kalimantan": ["Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan",
                   "Kalimantan Timur", "Kalimantan Utara"],
    "Sulawesi": ["Sulawesi Utara", "Sulawesi Tengah", "Sulawesi Selatan", "Sulawesi Tenggara",
                 "Gorontalo", "Sulawesi Barat"],
    "Maluku": ["Maluku", "Maluku Utara"],
    "Papua": ["Papua Barat", "Papua Barat Daya", "Papua", "Papua Selatan", "Papua Tengah",
              "Papua Pegunungan"],
}
PROVINSI = [p for daftar in PULAU.values() for p in daftar]
PULAU_DARI = {p: pulau for pulau, daftar in PULAU.items() for p in daftar}
BAKU = {p.upper(): p for p in PROVINSI} | {
    "KEP. BANGKA BELITUNG": "Kepulauan Bangka Belitung",
    "KEP. RIAU": "Kepulauan Riau",
    "INDONESIA": "Indonesia",
}

INDIKATOR = [
    dict(id="motor", nama="Jumlah sepeda motor", tanya="Mana yang sepeda motornya lebih banyak?",
         satuan="unit", tahun=2025, tabel="kendaraan_2025", kolom="sepeda_motor", desimal=0),
    dict(id="motor_per_1000", nama="Motor per 1.000 penduduk",
         tanya="Mana yang motornya lebih banyak per 1.000 penduduk?",
         satuan="unit per 1.000 orang", tahun=2025, tabel="kendaraan_2025", tabel2="penduduk_2025",
         kolom=None, desimal=0),
    dict(id="penduduk", nama="Jumlah penduduk", tanya="Mana yang penduduknya lebih banyak?",
         satuan="orang", tahun=2025, tabel="penduduk_2025", kolom="penduduk_ribu", kali=1000, desimal=0),
    dict(id="kepadatan", nama="Kepadatan penduduk", tanya="Mana yang penduduknya lebih padat?",
         satuan="orang per km²", tahun=2025, tabel="penduduk_2025", kolom="kepadatan_per_km2", desimal=0),
    dict(id="padi", nama="Produksi padi", tanya="Mana yang panen padinya lebih banyak?",
         satuan="ton GKG", tahun=2025, tabel="padi_2025", kolom="produksi_ton_gkg", desimal=0),
    dict(id="ipm", nama="Indeks Pembangunan Manusia", tanya="Mana yang IPM-nya lebih tinggi?",
         satuan="poin", tahun=2026, tabel="ipm_2026", kolom="ipm", desimal=2),
]


def ke_angka(teks):
    """'2.590.309*' -> (2590309.0, True). Tanda '–' -> (None, False), tidak pernah diisi tebakan."""
    teks = teks.strip()
    sementara = teks.endswith("*")
    teks = teks.rstrip("*")
    if teks in {"–", "-", "...", "NA", ""}:
        return None, False
    return float(teks.replace(".", "").replace(",", ".")), sementara


def baca(nama):
    tabel = {}
    with open(MENTAH / f"{nama}.csv", encoding="utf-8", newline="") as f:
        for baris in csv.DictReader(f, delimiter=";"):
            prov = BAKU[baris.pop("provinsi").strip().upper()]  # KeyError kalau ada nama asing
            assert prov not in tabel, f"{nama}: {prov} dobel"
            tabel[prov] = {k: ke_angka(v) for k, v in baris.items()}
    assert set(tabel) == set(PROVINSI) | {"Indonesia"}, f"{nama}: daftar provinsi tidak lengkap"
    return tabel


def cek(tabel):
    """Cocokkan angka dengan total yang dicetak BPS. Balikan: daftar (nama cek, lolos, keterangan)."""
    hasil = []

    def catat(nama, lolos, ket):
        hasil.append((nama, lolos, ket))

    for nama in ("kendaraan_2025", "kendaraan_2024"):
        t = tabel[nama]
        jenis = ["mobil_penumpang", "bus", "truk", "sepeda_motor"]
        salah = [p for p, b in t.items() if b["jumlah"][0] is not None
                 and sum(b[j][0] for j in jenis) != b["jumlah"][0]]
        catat(f"{nama}: empat jenis kendaraan = kolom jumlah", not salah, ", ".join(salah) or "semua baris pas")
        for kol in jenis + ["jumlah"]:
            total = sum(t[p][kol][0] or 0 for p in PROVINSI)
            selisih = total - t["Indonesia"][kol][0]
            catat(f"{nama}: jumlah provinsi = Indonesia ({kol})", selisih == 0, f"selisih {selisih:,.0f}")

    t = tabel["penduduk_2025"]
    selisih = sum(t[p]["penduduk_ribu"][0] for p in PROVINSI) - t["Indonesia"]["penduduk_ribu"][0]
    catat("penduduk_2025: jumlah provinsi = Indonesia", abs(selisih) <= 38 * 0.05,
          f"selisih {selisih:.1f} ribu, wajar karena pembulatan 0,1 ribu")
    salah = [p for p in PROVINSI if abs(t[p]["penduduk_ribu"][0] / t["Indonesia"]["penduduk_ribu"][0] * 100
                                        - t[p]["persentase"][0]) > 0.0051]
    catat("penduduk_2025: persentase cocok dengan jumlah penduduk", not salah, ", ".join(salah) or "semua baris pas")

    t = tabel["padi_2025"]
    for kol in ("luas_panen_ha", "produksi_ton_gkg"):
        selisih = sum(t[p][kol][0] for p in PROVINSI) - t["Indonesia"][kol][0]
        catat(f"padi_2025: jumlah provinsi = Indonesia ({kol})", abs(selisih) <= 19, f"selisih {selisih:,.0f}")
    # luas dibulatkan ke 1 ha dan produksi ke 1 ton, jadi provinsi kecil diberi batas lebih longgar
    salah = []
    for p, b in t.items():
        luas, prod, ton = (b[k][0] for k in ("luas_panen_ha", "produktivitas_ku_per_ha", "produksi_ton_gkg"))
        batas = 0.0051 + 10 * (0.5 / luas + ton * 0.5 / luas ** 2)
        if abs(ton / luas * 10 - prod) > batas:
            salah.append(p)
    catat("padi_2025: produksi / luas panen = produktivitas", not salah, ", ".join(salah) or "semua baris pas")

    ipm = [tabel["ipm_2026"][p]["ipm"][0] for p in PROVINSI]
    catat("ipm_2026: nilai di antara 0 dan 100, angka nasional di antara nilai terendah dan tertinggi",
          0 < min(ipm) < tabel["ipm_2026"]["Indonesia"]["ipm"][0] < max(ipm) < 100,
          "IPM tidak bisa dijumlah, jadi ceknya cuma rentang")
    return hasil


def pertumbuhan_motor(tabel):
    """Bandingkan motor 2024 ke 2025. Provinsi Papua digabung sesuai cakupan tabel 2024."""
    gabung = {"Papua Barat": ["Papua Barat", "Papua Barat Daya"],
              "Papua": ["Papua", "Papua Selatan", "Papua Tengah", "Papua Pegunungan"]}
    baru = {q for daftar in gabung.values() for q in daftar[1:]}
    baris = []
    for p in PROVINSI:
        if p in baru:
            continue
        lama = tabel["kendaraan_2024"][p]["sepeda_motor"][0]
        kini = sum(tabel["kendaraan_2025"][q]["sepeda_motor"][0] for q in gabung.get(p, [p]))
        baris.append((" + ".join(gabung.get(p, [p])), lama, kini, (kini / lama - 1) * 100))
    return sorted(baris, key=lambda b: -b[3])


def nilai(ind, tabel, p):
    if ind["id"] == "motor_per_1000":
        motor, sementara = tabel["kendaraan_2025"][p]["sepeda_motor"]
        return round(motor / tabel["penduduk_2025"][p]["penduduk_ribu"][0], 1), sementara
    angka, sementara = tabel[ind["tabel"]][p][ind["kolom"]]
    return round(angka * ind.get("kali", 1), 2), sementara


def rapi(x):
    return int(x) if float(x).is_integer() else x


def main():
    sumber = json.loads((AKAR / "data" / "sumber.json").read_text(encoding="utf-8"))
    tabel = {f.stem: baca(f.stem) for f in sorted(MENTAH.glob("*.csv"))}
    hasil_cek = cek(tabel)
    tumbuh = pertumbuhan_motor(tabel)

    BERSIH.mkdir(parents=True, exist_ok=True)
    lap = ["# Laporan pengecekan data", "",
           "Dibuat otomatis oleh `skrip/bersihkan_data.py`.", "",
           "| Cek | Hasil | Keterangan |", "|---|---|---|"]
    lap += [f"| {n} | {'lolos' if ok else 'GAGAL'} | {k} |" for n, ok, k in hasil_cek]
    lap += ["", "## Pertumbuhan sepeda motor 2024 ke 2025", "",
            "Provinsi hasil pemekaran di Papua digabung dulu supaya cakupannya sama dengan tabel 2024.", "",
            "| Wilayah | 2024 | 2025 | Naik |", "|---|---:|---:|---:|"]
    lap += [f"| {w} | {int(a)} | {int(b)} | {g:.1f}% |" for w, a, b, g in tumbuh]
    (BERSIH / "laporan_cek.md").write_text("\n".join(lap) + "\n", encoding="utf-8")

    gagal = [h for h in hasil_cek if not h[1]]
    for n, ok, k in hasil_cek:
        print("lolos" if ok else "GAGAL", "|", n, "|", k)
    if gagal:
        raise SystemExit("Ada cek yang gagal, data game tidak dibuat.")

    baris, game = [], []
    for ind in INDIKATOR:
        isi = {p: nilai(ind, tabel, p) for p in PROVINSI}
        for p in PROVINSI:
            v, sementara = isi[p]
            baris.append(dict(provinsi=p, pulau=PULAU_DARI[p], indikator=ind["id"], nilai=rapi(v),
                              satuan=ind["satuan"], tahun=ind["tahun"],
                              angka_sementara="ya" if sementara else "tidak",
                              turunan="ya" if ind["kolom"] is None else "tidak",
                              sumber=" + ".join(filter(None, [ind["tabel"], ind.get("tabel2")]))))
        game.append(dict(id=ind["id"], nama=ind["nama"], tanya=ind["tanya"], satuan=ind["satuan"],
                         tahun=ind["tahun"], desimal=ind["desimal"], sementara=any(s for _, s in isi.values()),
                         nasional=rapi(nilai(ind, tabel, "Indonesia")[0]),
                         sumber=[ind["tabel"]] + ([ind["tabel2"]] if "tabel2" in ind else []),
                         nilai=[rapi(isi[p][0]) for p in PROVINSI]))

    with open(BERSIH / "provinsi.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(baris[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(baris)

    data = dict(diakses=sumber["diakses"], provinsi=PROVINSI, pulau=[PULAU_DARI[p] for p in PROVINSI],
                indikator=game,
                sumber={k: dict(judul=v["judul"], url=v["url"], asli=v.get("sumber_asli", ""))
                        for k, v in sumber["tabel"].items() if k != "kendaraan_2024"})
    (AKAR / "js" / "data.js").write_text(
        "// Dibuat otomatis oleh skrip/bersihkan_data.py, jangan diedit manual.\n"
        "const DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"\n{len(baris)} baris ke data/bersih/provinsi.csv")
    for w_, a, b, g in tumbuh[:4] + tumbuh[-2:]:
        print(f"{w_}: {a:,.0f} -> {b:,.0f} ({g:+.1f}%)")


if __name__ == "__main__":
    main()
