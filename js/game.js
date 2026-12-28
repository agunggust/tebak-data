{
  const $ = (id) => document.getElementById(id);
  const P = DATA.provinsi;
  const indikator = (id) => DATA.indikator.find((d) => d.id === id);
  const aman = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const angka = (v, des = 0) => v.toLocaleString("id-ID", { minimumFractionDigits: des, maximumFractionDigits: des });
  const nilai = (ind, i) => angka(ind.nilai[i], ind.desimal);

  // Rekor disimpan di browser pemain saja. Kalau penyimpanan diblokir, game tetap jalan.
  const baca = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch { /* abaikan */ } };

  let ronde, ke, jawaban;

  const bandingkan = (s) => {
    const kalah = s.pilihan.find((p) => p !== s.benar);
    const [a, b] = [s.ind.nilai[s.benar], s.ind.nilai[kalah]];
    if (s.ind.id === "ipm") return `selisih ${angka(a - b, 2)} poin dari ${P[kalah]}`;
    const kali = a / b;
    if (kali >= 2) return `${angka(kali, kali < 10 ? 1 : 0)} kali ${P[kalah]}`;
    return `${angka((kali - 1) * 100)}% di atas ${P[kalah]}`;
  };

  const rambu = (el, p) => {
    el.className = "rambu";
    el.disabled = false;
    el.innerHTML = `<span class="nama">${aman(P[p])}</span><span class="pulau">${aman(DATA.pulau[p])}</span>`;
  };

  const gambarPatok = () => {
    $("patok").innerHTML = ronde.map((_, i) => {
      const j = jawaban[i];
      const ket = j === undefined ? "belum dijawab" : j ? "benar" : "salah";
      return `<li class="${j === undefined ? "" : j ? "ya" : "tidak"}" aria-label="Soal ${i + 1}, ${ket}">${i + 1}</li>`;
    }).join("");
    $("motor").style.setProperty("--km", Math.min(ke, ronde.length - 1));
    $("skor").textContent = jawaban.filter(Boolean).length;
  };

  const tampilRekor = () => {
    const r = baca(`tebakdata.rekor.${$("topik").value}`);
    $("rekor").textContent = r === null ? "" : `rekor ${r}`;
  };

  const tampilSoal = () => {
    const s = ronde[ke];
    $("tanya").textContent = s.ind.tanya;
    $("ket-tanya").textContent = `Data ${s.ind.tahun}, dalam ${s.ind.satuan}`;
    rambu($("kiri"), s.pilihan[0]);
    rambu($("kanan"), s.pilihan[1]);
    $("hasil").textContent = "";
    $("lanjut").hidden = true;
    gambarPatok();
  };

  const jawab = (sisi) => {
    if (jawaban[ke] !== undefined || ke >= ronde.length) return;
    const s = ronde[ke];
    const betul = s.pilihan[sisi] === s.benar;
    jawaban[ke] = betul;
    [$("kiri"), $("kanan")].forEach((el, i) => {
      const p = s.pilihan[i];
      el.disabled = true;
      el.classList.add(p === s.benar ? "menang" : "kalah");
      el.innerHTML = `<span class="nama">${aman(P[p])}</span><span class="angka">${nilai(s.ind, p)}</span>` +
        `<span class="rinci">peringkat ${Soal.peringkat(s.ind, p)} dari 38</span>`;
    });
    $("hasil").innerHTML = `<b>${betul ? "Benar!" : "Belum tepat."}</b> ${aman(P[s.benar])} lebih tinggi, ${aman(bandingkan(s))}.`;
    $("lanjut").textContent = ke === ronde.length - 1 ? "Lihat hasil" : "Lanjut";
    $("lanjut").hidden = false;
    gambarPatok();
    $("lanjut").focus({ preventScroll: true });
  };

  const selesai = () => {
    const benar = jawaban.filter(Boolean).length;
    const kunci = `tebakdata.rekor.${$("topik").value}`;
    const lama = baca(kunci);
    const rekorBaru = benar > Number(lama ?? -1);
    if (rekorBaru) simpan(kunci, benar);
    tampilRekor();
    $("ronde").hidden = true;
    $("akhir").hidden = false;
    $("akhir-judul").textContent = `${benar} dari ${ronde.length} benar`;
    const julukan = benar >= 9 ? "Kamu hafal Indonesia luar dalam." : benar >= 7 ? "Instingmu soal data sudah tajam."
      : benar >= 5 ? "Lumayan, lebih baik dari lempar koin." : "Angka Indonesia memang sering di luar dugaan.";
    $("akhir-ket").textContent = julukan + (rekorBaru && lama !== null ? " Ini rekor barumu." : "");
    $("salin").textContent = "Salin hasil";
    $("rekap").innerHTML = ronde.map((s, i) => {
      const kalah = s.pilihan.find((p) => p !== s.benar);
      return `<li><b class="${jawaban[i] ? "" : "tidak"}">${jawaban[i] ? "Benar" : "Salah"}</b><span>${aman(s.ind.nama)} ${s.ind.tahun}: ` +
        `<b>${aman(P[s.benar])} ${nilai(s.ind, s.benar)}</b>, ${aman(P[kalah])} ${nilai(s.ind, kalah)}</span></li>`;
    }).join("");
    $("akhir-judul").focus({ preventScroll: true });
  };

  const mulai = () => {
    ronde = Soal.buat(DATA, $("topik").value);
    ke = 0;
    jawaban = [];
    $("akhir").hidden = true;
    $("ronde").hidden = false;
    tampilRekor();
    tampilSoal();
  };

  const lanjut = () => {
    if (jawaban[ke] === undefined) return;
    ke++;
    if (ke >= ronde.length) return selesai();
    tampilSoal();
    $("tanya").focus({ preventScroll: true });
  };

  $("topik").innerHTML = `<option value="campur">Campur semua</option>` +
    DATA.indikator.map((d) => `<option value="${d.id}">${aman(d.nama)}</option>`).join("");
  $("topik").onchange = mulai;
  $("kiri").onclick = () => jawab(0);
  $("kanan").onclick = () => jawab(1);
  $("lanjut").onclick = lanjut;
  $("ulang").onclick = () => { mulai(); $("tanya").focus({ preventScroll: true }); };
  $("salin").onclick = async () => {
    const teks = `Aku dapat ${jawaban.filter(Boolean).length} dari ${ronde.length} di Tebak Data, game tebak angka provinsi pakai data BPS.`;
    try {
      await navigator.clipboard.writeText(teks);
      $("salin").textContent = "Tersalin";
    } catch {
      $("salin").textContent = "Gagal menyalin";
    }
  };
  addEventListener("keydown", (e) => {
    if (e.target.closest?.("select") || $("ronde").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowLeft") jawab(0);
    if (e.key === "ArrowRight") jawab(1);
  });

  // Penjelajah data
  const gambarBatang = () => {
    const ind = indikator($("pilih-data").value);
    const urut = P.map((_, i) => i).sort((a, b) => ind.nilai[b] - ind.nilai[a]);
    const maks = ind.nilai[urut[0]];
    $("batang").innerHTML = urut.map((p) =>
      `<li><span class="no">${Soal.peringkat(ind, p)}</span><span>${aman(P[p])}</span><span class="nilai">${nilai(ind, p)}</span>` +
      `<span class="jalur"><i style="width:${(ind.nilai[p] / maks * 100).toFixed(2)}%"></i></span></li>`).join("");
    $("sumber-data").textContent = `Dalam ${ind.satuan}, tahun ${ind.tahun}. Angka nasional ${angka(ind.nasional, ind.desimal)}. ` +
      `Sumber: BPS${ind.sementara ? ", angka sementara" : ""}${ind.id === "motor_per_1000" ? ", diolah sendiri" : ""}.`;
  };
  $("pilih-data").innerHTML = DATA.indikator.map((d) => `<option value="${d.id}">${aman(d.nama)}</option>`).join("");
  $("pilih-data").value = "motor_per_1000";
  $("pilih-data").onchange = gambarBatang;
  gambarBatang();

  const rasio = indikator("motor_per_1000");
  const bali = P.indexOf("Bali");
  const pegunungan = P.indexOf("Papua Pegunungan");
  $("pembuka").textContent = `Tahun 2025 tercatat ${nilai(indikator("motor"), bali)} motor untuk ${nilai(indikator("penduduk"), bali)} penduduk Bali, ` +
    `atau ${nilai(rasio, bali)} motor per 1.000 orang. Angka nasionalnya ${angka(rasio.nasional)}, dan Papua Pegunungan cuma ${nilai(rasio, pegunungan)}.`;

  $("daftar-sumber").innerHTML = Object.values(DATA.sumber).map((s) =>
    `<li><a href="${aman(s.url)}" rel="noopener">${aman(s.judul)}</a>${s.asli && s.asli !== "Badan Pusat Statistik" ? `. Sumber asli: ${aman(s.asli)}` : ""}</li>`).join("") +
    `<li>Diakses 28 Desember 2026.</li>`;

  mulai();
}
