// ==================== MODUL UNDIAN NAMA ACAK ====================
let sedangMengundi = false;

function tambahNamaUndian() {
  const input = document.getElementById("inputNamaUndian");
  const pesan = document.getElementById("pesanUndian");
  const nama = input.value.trim();

  if (!nama) {
    pesan.textContent = "Nama tidak boleh kosong.";
    return;
  }
  const ada = appState.undian.daftarNama.some(
    (item) => item.nama.toLowerCase() === nama.toLowerCase()
  );
  if (ada) {
    pesan.textContent = `Nama "${nama}" sudah ada di daftar undian.`;
    return;
  }

  appState.undian.daftarNama.push({ nama, terpilih: false });
  simpanState();
  input.value = "";
  pesan.textContent = `Nama "${nama}" ditambahkan ke undian.`;
  renderSemua();
}

function tambahMassalUndian() {
  const area = document.getElementById("areaMassalUndian");
  const pesan = document.getElementById("pesanUndian");
  const baris = area.value
    .split(/
?
/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (baris.length === 0) {
    pesan.textContent = "Belum ada nama yang ditempel.";
    return;
  }

  let masuk = 0;
  let lewat = 0;
  baris.forEach((nama) => {
    const ada = appState.undian.daftarNama.some(
      (item) => item.nama.toLowerCase() === nama.toLowerCase()
    );
    if (!ada) {
      appState.undian.daftarNama.push({ nama, terpilih: false });
      masuk++;
    } else {
      lewat++;
    }
  });

  simpanState();
  area.value = "";
  pesan.textContent = `${masuk} nama ditambahkan${lewat > 0 ? `, ${lewat} duplikat dilewati` : ""}.`;
  renderSemua();
}

function hapusNamaUndian(index) {
  if (index < 0 || index >= appState.undian.daftarNama.length) return;
  appState.undian.daftarNama.splice(index, 1);
  simpanState();
  renderSemua();
}

function kosongkanDaftarUndian() {
  appState.undian.daftarNama = [];
  simpanState();
  document.getElementById("pesanUndian").textContent = "Daftar nama undian dikosongkan.";
  renderSemua();
}

function resetStatusTerpilihUndian() {
  appState.undian.daftarNama.forEach((item) => (item.terpilih = false));
  simpanState();
  document.getElementById("pesanUndian").textContent = "Status terpilih undian telah direset.";
  renderSemua();
}

function mulaiUndianAcak() {
  if (sedangMengundi) return;
  const kecualikan = document.getElementById("cekKecualikanTerpilih").checked;
  const jumlahAmbil = Number(document.getElementById("jumlahAmbilUndian").value) || 1;
  const pesan = document.getElementById("pesanUndian");

  const kandidatPool = appState.undian.daftarNama.filter((p) => (kecualikan ? !p.terpilih : true));
  if (kandidatPool.length === 0) {
    pesan.textContent = "Tidak ada nama tersedia untuk diundi. Tambahkan nama atau reset status terlebih dahulu.";
    return;
  }

  sedangMengundi = true;
  pesan.textContent = "";
  const teksHasil = document.getElementById("hasilUndianTeks");
  const subHasil = document.getElementById("hasilUndianSub");
  subHasil.textContent = "Mengacak nama secara adil...";

  let putaran = 0;
  const timer = setInterval(() => {
    const acak = kandidatPool[Math.floor(Math.random() * kandidatPool.length)];
    teksHasil.textContent = acak.nama;
    putaran++;

    if (putaran >= 18) {
      clearInterval(timer);
      const pemenangList = acakArray(kandidatPool).slice(0, Math.min(jumlahAmbil, kandidatPool.length));
      const namaPemenang = pemenangList.map((p) => p.nama);

      namaPemenang.forEach((nama) => {
        const target = appState.undian.daftarNama.find((p) => p.nama === nama);
        if (target) target.terpilih = true;
      });

      const jam = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      appState.undian.riwayat.unshift({ waktu: jam, pemenang: namaPemenang });
      simpanState();

      teksHasil.textContent = namaPemenang.join(" • ");
      subHasil.textContent = `🎉 Terpilih pada pukul ${jam}`;
      sedangMengundi = false;
      luncurkanKonfeti();
      renderSemua();
    }
  }, 65);
}

function hapusRiwayatUndian() {
  appState.undian.riwayat = [];
  simpanState();
  renderSemua();
}

function renderUndian() {
  const daftar = appState.undian.daftarNama;
  const kecualikan = document.getElementById("cekKecualikanTerpilih").checked;
  const tersedia = daftar.filter((p) => (kecualikan ? !p.terpilih : true)).length;

  document.getElementById("tagKandidatUndian").textContent = `${tersedia} Tersedia`;
  document.getElementById("totalNamaUndianHeader").textContent = daftar.length;

  const wadahChip = document.getElementById("chipPesertaUndian");
  if (daftar.length === 0) {
    wadahChip.innerHTML = `<div class="empty-state">Belum ada nama untuk diundi. Tambahkan nama di atas.</div>`;
  } else {
    wadahChip.innerHTML = daftar
      .map(
        (p, idx) => `
        <span class="chip ${p.terpilih ? "picked" : ""}">
          <span>${p.terpilih ? "⭐" : "👤"} ${amanHTML(p.nama)}</span>
          <button class="chip-del" onclick="hapusNamaUndian(${idx})" title="Hapus">×</button>
        </span>`
      )
      .join("");
  }

  const wadahRiwayat = document.getElementById("listRiwayatUndian");
  if (appState.undian.riwayat.length === 0) {
    wadahRiwayat.innerHTML = `<div class="empty-state">Belum ada riwayat undian.</div>`;
  } else {
    wadahRiwayat.innerHTML = appState.undian.riwayat
      .map(
        (item, idx) => `
        <div class="history-item">
          <span><strong>#${appState.undian.riwayat.length - idx}</strong> ${amanHTML(item.pemenang.join(", "))}</span>
          <span style="color:var(--muted)">${item.waktu}</span>
        </div>`
      )
      .join("");
  }
}
