// Pembuat soal. Dipisah dari tampilan supaya bisa dites tanpa browser.
const Soal = (() => {
  const JUMLAH = 10;
  // Jarak peringkat nasional dua provinsi: makin dekat makin susah.
  const TINGKAT = {
    mudah: [15, 37],
    sedang: [7, 14],
    susah: [2, 6],
  };
  const URUTAN = ["mudah", "mudah", "sedang", "sedang", "sedang", "susah", "sedang", "susah", "susah", "susah"];

  // Provinsi dengan nilai sama dapat peringkat sama.
  const peringkat = (ind, i) => 1 + ind.nilai.filter((v) => v > ind.nilai[i]).length;

  // Selisih terlalu tipis dibuang supaya jawaban tidak ditentukan pembulatan atau angka sementara.
  const cukupBeda = (ind, a, b) => {
    const [x, y] = [ind.nilai[a], ind.nilai[b]];
    if (ind.id === "ipm") return Math.abs(x - y) >= 0.2;
    return Math.max(x, y) / Math.min(x, y) >= 1.03;
  };

  const kocok = (daftar, acak) => {
    const d = [...daftar];
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.floor(acak() * (i + 1));
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  };

  const pasangan = (ind, tingkat) => {
    const [min, maks] = TINGKAT[tingkat];
    const urut = ind.nilai.map((_, i) => i).sort((a, b) => ind.nilai[b] - ind.nilai[a]);
    const hasil = [];
    for (let i = 0; i < urut.length; i++)
      for (let j = i + min; j <= Math.min(i + maks, urut.length - 1); j++)
        if (cukupBeda(ind, urut[i], urut[j])) hasil.push([urut[i], urut[j]]);
    return hasil;
  };

  // topik: id indikator, atau "campur"
  const buat = (data, topik = "campur", acak = Math.random) => {
    const semua = data.indikator;
    const antrean = [];
    while (antrean.length < JUMLAH) {
      if (topik !== "campur") {
        antrean.push(semua.find((d) => d.id === topik));
        continue;
      }
      let putaran = kocok(semua, acak);
      if (putaran[0] === antrean.at(-1)) putaran = [...putaran.slice(1), putaran[0]];
      antrean.push(...putaran);
    }
    const terpakai = new Set();
    const muncul = new Map();
    return URUTAN.map((tingkat, n) => {
      const ind = antrean[n];
      const calon = kocok(pasangan(ind, tingkat), acak).filter(([a, b]) => !terpakai.has([a, b].sort().join()));
      // Utamakan provinsi yang belum sering keluar di ronde ini.
      const beban = ([a, b]) => (muncul.get(a) || 0) + (muncul.get(b) || 0);
      const [tinggi, rendah] = calon.reduce((x, y) => (beban(y) < beban(x) ? y : x));
      terpakai.add([tinggi, rendah].sort().join());
      for (const p of [tinggi, rendah]) muncul.set(p, (muncul.get(p) || 0) + 1);
      return { ind, tingkat, pilihan: acak() < 0.5 ? [tinggi, rendah] : [rendah, tinggi], benar: tinggi };
    });
  };

  return { JUMLAH, TINGKAT, buat, peringkat, pasangan, cukupBeda };
})();

if (typeof module !== "undefined") module.exports = Soal;
