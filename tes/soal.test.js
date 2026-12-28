// Jalankan: node --test "tes/*.test.js"
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Soal = require("../js/soal.js");
const DATA = new Function(fs.readFileSync(path.join(__dirname, "../js/data.js"), "utf8") + "; return DATA;")();

test("setiap indikator punya 38 nilai asli", () => {
  assert.equal(DATA.provinsi.length, 38);
  for (const ind of DATA.indikator) {
    assert.equal(ind.nilai.length, 38);
    assert.ok(ind.nilai.every((v) => Number.isFinite(v) && v > 0), ind.id);
    assert.ok(ind.sumber.every((s) => DATA.sumber[s]?.url.startsWith("https://www.bps.go.id/")));
  }
});

test("jawaban benar selalu provinsi yang nilainya lebih tinggi", () => {
  for (const topik of ["campur", ...DATA.indikator.map((d) => d.id)])
    for (let n = 0; n < 500; n++) {
      const ronde = Soal.buat(DATA, topik);
      assert.equal(ronde.length, 10);
      const pasang = new Set();
      ronde.forEach((s, i) => {
        const [a, b] = s.pilihan;
        assert.notEqual(a, b);
        const lawan = s.benar === a ? b : a;
        assert.ok(s.ind.nilai[s.benar] > s.ind.nilai[lawan]);
        assert.ok(Soal.cukupBeda(s.ind, a, b));
        if (topik !== "campur") assert.equal(s.ind.id, topik);
        else if (i) assert.notEqual(s.ind.id, ronde[i - 1].ind.id);
        pasang.add([a, b].sort().join());
      });
      assert.equal(pasang.size, 10, "pasangan tidak boleh berulang");
    }
});

test("posisi jawaban benar tidak berat sebelah", () => {
  let kiri = 0;
  for (let n = 0; n < 2000; n++) kiri += Soal.buat(DATA).filter((s) => s.pilihan[0] === s.benar).length;
  assert.ok(kiri > 9500 && kiri < 10500, String(kiri));
});

test("semua provinsi kebagian muncul", () => {
  const keluar = new Set();
  for (let n = 0; n < 500; n++) Soal.buat(DATA).forEach((s) => s.pilihan.forEach((p) => keluar.add(p)));
  assert.equal(keluar.size, 38);
});

test("nilai seri dapat peringkat sama", () => {
  assert.deepEqual([0, 1, 2].map((i) => Soal.peringkat({ nilai: [5, 9, 5] }, i)), [2, 1, 2]);
});
