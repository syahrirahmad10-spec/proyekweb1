// ==================== MODUL PEMBAGI KELOMPOK ACAK ====================
function tambahNamaKelompok() {
  const input = document.getElementById("inputNamaKelompok");
  const pesan = document.getElementById("pesanKelompok");
  const nama = input.value.trim();

  if (!nama) {
    pesan.textContent = "Nama tidak boleh kosong.";
    return;
  }
  const ada = appState.kelompok.daftarNama.some(
    (n) => n.toLowerCase() === nama.toLowerCase()
  );
  if (ada) {
    pesan.textContent = `Nama "${nama}" sudah ada di daftar kelompok.`;
    return;
  }

  appState.kelompok.daftarNama.push(nama);
  simpanState();
  input.value = "";
  pesan.textContent = `Nama "${nama}" ditambahkan.`;
  renderSemua();
}

function tambahMassalKelompok() {
  const area = document.getElementById("areaMassalKelompok");
  const pesan = document.getElementById("pesanKelompok");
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
    const ada = appState.kelompok.daftarNama.some((n) => n.toLowerCase() === nama.toLowerCase());
    if (!ada) {
      appState.kelompok.daftarNama.push(nama);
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

function hapusNamaKelompok(index) {
  if (index < 0 || index >= appState.kelompok.daftarNama.length) return;
  appState.kelompok.daftarNama.splice(index, 1);
  simpanState();
  renderSemua();
}

function kosongkanDaftarKelompok() {
  appState.kelompok.daftarNama = [];
  simpanState();
  document.getElementById("pesanKelompok").textContent = "Daftar nama kelompok dikosongkan.";
  renderSemua();
}

function bagiKelompokAcak() {
  const pesan = document.getElementById("pesanKelompok");
  const totalNama = appState.kelompok.daftarNama.length;

  if (totalNama < 2) {
    pesan.textContent = "Minimal dibutuhkan 2 nama untuk membagi kelompok.";
    return;
  }

  const mode = document.getElementById("modeBagiKelompok").value;
  const nilai = Math.max(1, Number(document.getElementById("nilaiBagiKelompok").value) || 2);
  const acak = acakArray(appState.kelompok.daftarNama);

  let jumlahKelompok = mode === "jumlah_kelompok"
    ? Math.min(nilai, totalNama)
    : Math.max(1, Math.ceil(totalNama / nilai));

  const hasil = Array.from({ length: jumlahKelompok }, () => []);
  acak.forEach((nama, idx) => {
    hasil[idx % jumlahKelompok].push(nama);
  });

  appState.kelompok.hasil = hasil;
  simpanState();
  pesan.textContent = `Berhasil membentuk ${hasil.length} kelompok secara acak.`;
  renderSemua();
}

function hapusHasilKelompok() {
  appState.kelompok.hasil = [];
  simpanState();
  renderSemua();
}

function salinKelompokWA() {
  const pesan = document.getElementById("pesanKelompok");
  if (appState.kelompok.hasil.length === 0) {
    pesan.textContent = "Belum ada hasil kelompok untuk disalin.";
    return;
  }

  const teks =
    "*PEMBAGIAN KELOMPOK — PROYEK KELOMPOK 1 (STATISTIKA B 2025)*

" +
    appState.kelompok.hasil
      .map(
        (anggota, idx) =>
          `*Kelompok ${idx + 1}* (${anggota.length} orang)
` +
          anggota.map((n, i) => `${i + 1}. ${n}`).join("
")
      )
      .join("

");

  navigator.clipboard.writeText(teks).then(
    () => (pesan.textContent = "Hasil kelompok berhasil disalin dalam format WhatsApp!"),
    () => (pesan.textContent = "Gagal menyalin teks ke clipboard.")
  );
}

function unduhKelompokCSV() {
  const pesan = document.getElementById("pesanKelompok");
  if (appState.kelompok.hasil.length === 0) {
    pesan.textContent = "Belum ada hasil kelompok untuk diunduh.";
    return;
  }

  const baris = ["Kelompok,No,Nama Anggota"];
  appState.kelompok.hasil.forEach((anggota, idx) => {
    anggota.forEach((nama, i) => {
      baris.push(`"Kelompok ${idx + 1}",${i + 1},"${nama.replace(/"/g, '""')}"`);
    });
  });

  const blob = new Blob([baris.join("
")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "pembagian_kelompok_statistika_b_2025.csv";
  a.click();
  URL.revokeObjectURL(url);
  pesan.textContent = "File CSV kelompok berhasil diunduh.";
}

function renderKelompok() {
  const daftar = appState.kelompok.daftarNama;
  document.getElementById("tagTotalKelompokPeserta").textContent = `${daftar.length} Nama`;
  document.getElementById("totalNamaKelompokHeader").textContent = daftar.length;

  const wadahChip = document.getElementById("chipPesertaKelompok");
  if (daftar.length === 0) {
    wadahChip.innerHTML = `<div class="empty-state">Belum ada nama. Tambahkan daftar nama di atas untuk dibagi menjadi kelompok.</div>`;
  } else {
    wadahChip.innerHTML = daftar
      .map(
        (nama, idx) => `
        <span class="chip">
          <span>👤 ${amanHTML(nama)}</span>
          <button class="chip-del" onclick="hapusNamaKelompok(${idx})" title="Hapus">×</button>
        </span>`
      )
      .join("");
  }

  const wadahHasil = document.getElementById("wadahHasilKelompok");
  if (appState.kelompok.hasil.length === 0) {
    wadahHasil.innerHTML = `<div class="empty-state">Belum ada kelompok terbentuk. Atur parameter lalu klik Acak &amp; Bagi Kelompok.</div>`;
    return;
  }

  wadahHasil.innerHTML = appState.kelompok.hasil
    .map(
      (anggota, idx) => `
      <div class="group-box">
        <h4>🧩 Kelompok ${idx + 1} (${anggota.length})</h4>
        <ol>${anggota.map((n) => `<li>${amanHTML(n)}</li>`).join("")}</ol>
      </div>`
    )
    .join("");
}
