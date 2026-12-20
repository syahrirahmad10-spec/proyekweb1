// ==================== MODUL VOTING & KETUA (1 ORANG 1 SUARA) ====================
function gantiSubTabVoting(tab) {
  document.getElementById("subBtnBilik").classList.toggle("active", tab === "bilik");
  document.getElementById("subBtnAdmin").classList.toggle("active", tab === "admin");
  document.getElementById("subVotingBilik").classList.toggle("active", tab === "bilik");
  document.getElementById("subVotingAdmin").classList.toggle("active", tab === "admin");
}

function simpanJudulVoting() {
  const judul = document.getElementById("inputJudulVoting").value.trim();
  if (!judul) {
    document.getElementById("pesanAdminVoting").textContent = "Judul pemilihan tidak boleh kosong.";
    return;
  }
  appState.voting.judul = judul;
  simpanState();
  document.getElementById("pesanAdminVoting").textContent = "Judul pemilihan diperbarui.";
  renderSemua();
}

function tambahKandidat() {
  const input = document.getElementById("inputTambahKandidat");
  const nama = input.value.trim();
  const pesan = document.getElementById("pesanAdminVoting");

  if (appState.voting.ditutup) {
    pesan.textContent = "Pemungutan suara sudah ditutup.";
    return;
  }
  if (!nama) {
    pesan.textContent = "Nama kandidat belum diisi.";
    return;
  }
  const ada = appState.voting.kandidat.some(
    (k) => k.nama.toLowerCase() === nama.toLowerCase()
  );
  if (ada) {
    pesan.textContent = `Kandidat "${nama}" sudah ada.`;
    return;
  }

  appState.voting.kandidat.push({ nama, suara: 0 });
  simpanState();
  input.value = "";
  pesan.textContent = `Kandidat "${nama}" ditambahkan.`;
  renderSemua();
}

function editKandidat(index) {
  if (appState.voting.ditutup) {
    document.getElementById("pesanAdminVoting").textContent = "Tidak bisa mengedit saat voting ditutup.";
    return;
  }
  const lama = appState.voting.kandidat[index].nama;
  const baru = prompt("Ubah nama kandidat:", lama);
  if (baru === null) return;
  const bersih = baru.trim();
  if (!bersih) return;

  const duplikat = appState.voting.kandidat.some(
    (k, idx) => idx !== index && k.nama.toLowerCase() === bersih.toLowerCase()
  );
  if (duplikat) {
    document.getElementById("pesanAdminVoting").textContent = "Nama kandidat sudah digunakan.";
    return;
  }

  appState.voting.kandidat[index].nama = bersih;
  simpanState();
  renderSemua();
}

function hapusKandidat(index) {
  const k = appState.voting.kandidat[index];
  const pesan = document.getElementById("pesanAdminVoting");

  if (appState.voting.ditutup) {
    pesan.textContent = "Pemungutan suara ditutup, kandidat tidak bisa dihapus.";
    return;
  }
  if (k.suara > 0) {
    pesan.textContent = `"${k.nama}" sudah punya suara. Reset suara terlebih dahulu.`;
    return;
  }

  appState.voting.kandidat.splice(index, 1);
  if (appState.voting.pilihanTerpilih === index) {
    appState.voting.pilihanTerpilih = null;
  }
  simpanState();
  pesan.textContent = `Kandidat "${k.nama}" dihapus.`;
  renderSemua();
}

function toggleStatusVoting() {
  appState.voting.ditutup = !appState.voting.ditutup;
  simpanState();
  document.getElementById("pesanAdminVoting").textContent = appState.voting.ditutup
    ? "Pemungutan suara ditutup. Hasil akhir ditampilkan di Bilik Suara."
    : "Pemungutan suara dibuka kembali.";
  renderSemua();
}

function resetSemuaSuara() {
  appState.voting.kandidat.forEach((k) => (k.suara = 0));
  appState.voting.pemilih = [];
  appState.voting.ditutup = false;
  appState.voting.pilihanTerpilih = null;
  simpanState();
  document.getElementById("pesanAdminVoting").textContent = "Semua suara dan daftar pemilih telah direset.";
  renderSemua();
}

function pilihKartuKandidat(index) {
  if (appState.voting.ditutup) return;
  appState.voting.pilihanTerpilih = index;
  renderVoting();
}

function kirimSuara() {
  const pesan = document.getElementById("pesanBilikSuara");
  const namaPemilih = document.getElementById("inputNamaPemilih").value.trim();
  const idx = appState.voting.pilihanTerpilih;

  if (appState.voting.ditutup) {
    pesan.textContent = "Pemungutan suara sudah ditutup.";
    return;
  }
  if (!namaPemilih) {
    pesan.textContent = "Nama pemilih wajib diisi terlebih dahulu.";
    return;
  }
  if (idx === null || idx < 0 || idx >= appState.voting.kandidat.length) {
    pesan.textContent = "Silakan pilih salah satu kandidat terlebih dahulu.";
    return;
  }

  const sudahMemilih = appState.voting.pemilih.some(
    (p) => p.toLowerCase() === namaPemilih.toLowerCase()
  );
  if (sudahMemilih) {
    pesan.textContent = `${namaPemilih} sudah pernah memilih! Sistem 1 orang 1 suara menolak suara ganda.`;
    return;
  }

  appState.voting.kandidat[idx].suara += 1;
  appState.voting.pemilih.push(namaPemilih);
  appState.voting.pilihanTerpilih = null;
  simpanState();

  document.getElementById("inputNamaPemilih").value = "";
  pesan.textContent = `Terima kasih ${namaPemilih}, suara Anda berhasil tercatat!`;
  renderSemua();
}

function buatGrafikBatangHTML(kandidatList) {
  if (kandidatList.length === 0) {
    return `<div class="empty-state">Belum ada kandidat untuk ditampilkan.</div>`;
  }
  const maks = Math.max(...kandidatList.map((k) => k.suara), 0);
  return kandidatList
    .map((k) => {
      const tinggi = maks > 0 ? Math.round((k.suara / maks) * 85) : 0;
      return `
        <div class="bar-item">
          <span class="bar-val">${k.suara}</span>
          <div class="bar-fill" style="height:${tinggi}%"></div>
          <span class="bar-lbl">${amanHTML(k.nama)}</span>
        </div>`;
    })
    .join("");
}

function renderVoting() {
  const { judul, ditutup, kandidat, pemilih, pilihanTerpilih } = appState.voting;
  const totalSuara = kandidat.reduce((acc, k) => acc + k.suara, 0);

  document.getElementById("judulSesiVotingTampil").textContent = judul;
  const inputJudul = document.getElementById("inputJudulVoting");
  if (document.activeElement !== inputJudul) {
    inputJudul.value = judul;
  }

  const badge = document.getElementById("badgeStatusVoting");
  badge.textContent = ditutup ? "Ditutup" : "Dibuka";
  badge.classList.toggle("closed", ditutup);

  const btnToggle = document.getElementById("btnToggleSesiVoting");
  btnToggle.textContent = ditutup ? "🔓 Buka Kembali Voting" : "🔒 Tutup Pemungutan Suara";

  // Kartu kandidat di bilik suara
  const wadahKartu = document.getElementById("daftarKartuKandidat");
  if (kandidat.length === 0) {
    wadahKartu.innerHTML = `<div class="empty-state">Belum ada kandidat. Tambahkan kandidat di tab Kelola Kandidat &amp; Rekap.</div>`;
  } else {
    wadahKartu.innerHTML = kandidat
      .map(
        (k, idx) => `
        <div class="candidate-option ${pilihanTerpilih === idx ? "selected" : ""}" onclick="pilihKartuKandidat(${idx})">
          <div class="candidate-avatar">🧑‍🎓</div>
          <div class="candidate-name">${amanHTML(k.nama)}</div>
        </div>`
      )
      .join("");
  }

  // Pengumuman & Hasil Akhir Pemilih
  const boxPengumuman = document.getElementById("boxPengumumanVoting");
  const areaHasil = document.getElementById("areaHasilAkhirPemilih");

  if (!ditutup) {
    boxPengumuman.innerHTML =
      "Pemungutan suara sedang berlangsung. Hasil perolehan suara akan diumumkan setelah admin menutup pemungutan suara.";
    areaHasil.style.display = "none";
  } else {
    areaHasil.style.display = "block";
    const maks = Math.max(...kandidat.map((k) => k.suara), 0);
    const pemenang = kandidat.filter((k) => k.suara === maks && maks > 0);

    if (totalSuara === 0) {
      boxPengumuman.innerHTML = "Pemungutan suara ditutup, namun belum ada suara yang masuk.";
    } else if (pemenang.length === 1) {
      const persen = Math.round((maks / totalSuara) * 10000) / 100;
      boxPengumuman.innerHTML = `Pemungutan suara ditutup. Pemenangnya adalah <strong style="color:var(--primary)">${amanHTML(
        pemenang[0].nama
      )}</strong> dengan <strong>${maks}</strong> suara (${persen}%).`;
    } else {
      const seriNama = pemenang.map((p) => amanHTML(p.nama)).join(", ");
      boxPengumuman.innerHTML = `Pemungutan suara ditutup dengan hasil <strong style="color:var(--primary)">SERI</strong> antara ${seriNama} (${maks} suara).`;
    }

    document.getElementById("tabelHasilPemilih").innerHTML = `
      <table>
        <tr><th>No</th><th>Kandidat</th><th>Suara</th><th>Persen</th></tr>
        ${kandidat
          .map((k, idx) => {
            const persen = totalSuara > 0 ? Math.round((k.suara / totalSuara) * 10000) / 100 : 0;
            return `<tr><td>${idx + 1}</td><td>${amanHTML(k.nama)}</td><td>${k.suara}</td><td>${persen}%</td></tr>`;
          })
          .join("")}
      </table>`;
    document.getElementById("grafikHasilPemilih").innerHTML = buatGrafikBatangHTML(kandidat);
  }

  // Tabel Admin Kandidat
  const tabelAdmin = document.getElementById("tabelAdminKandidat");
  if (kandidat.length === 0) {
    tabelAdmin.innerHTML = `<div class="empty-state">Belum ada kandidat terdaftar.</div>`;
  } else {
    tabelAdmin.innerHTML = `
      <table>
        <tr><th>No</th><th>Kandidat</th><th>Suara</th><th>Persen</th><th>Aksi</th></tr>
        ${kandidat
          .map((k, idx) => {
            const persen = totalSuara > 0 ? Math.round((k.suara / totalSuara) * 10000) / 100 : 0;
            return `
              <tr>
                <td>${idx + 1}</td>
                <td><strong>${amanHTML(k.nama)}</strong></td>
                <td>${k.suara}</td>
                <td>${persen}%</td>
                <td>
                  <button class="btn btn-sm btn-outline" onclick="editKandidat(${idx})">Edit</button>
                  <button class="btn btn-sm btn-danger-outline" onclick="hapusKandidat(${idx})">Hapus</button>
                </td>
              </tr>`;
          })
          .join("")}
      </table>`;
  }

  document.getElementById("grafikAdminVoting").innerHTML = buatGrafikBatangHTML(kandidat);

  // Daftar Pemilih Admin
  document.getElementById("jumlahPemilihAdmin").textContent = pemilih.length;
  const tabelPemilih = document.getElementById("tabelDaftarPemilih");
  if (pemilih.length === 0) {
    tabelPemilih.innerHTML = `<div class="empty-state">Belum ada pemilih yang memberikan suara.</div>`;
  } else {
    tabelPemilih.innerHTML = `
      <table>
        <tr><th>No</th><th>Nama Pemilih</th><th>Status</th></tr>
        ${pemilih
          .map((nama, idx) => `<tr><td>${idx + 1}</td><td>${amanHTML(nama)}</td><td>✅ Sudah memilih</td></tr>`)
          .join("")}
      </table>`;
  }
}
