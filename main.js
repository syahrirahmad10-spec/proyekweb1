// ==================== MODUL UTAMA, NAVIGASI & INISIALISASI ====================
const JUDUL_HALAMAN = {
  beranda: "Beranda — Proyek Kelompok 1",
  voting: "Voting & Pemilihan Ketua Kelas",
  undian: "Undian Nama Acak",
  kelompok: "Pembagi Kelompok Acak"
};

function pindahHalaman(namaHalaman) {
  document.querySelectorAll(".page").forEach((el) => el.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === namaHalaman);
  });

  const target = document.getElementById(`page-${namaHalaman}`);
  if (target) target.classList.add("active");
  document.getElementById("topbarTitle").textContent = JUDUL_HALAMAN[namaHalaman] || "Proyek Kelompok 1";
  tutupSidebar();
}

function bukaSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarOverlay").classList.add("open");
}

function tutupSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
}

function toggleMassalBox(idBox) {
  const box = document.getElementById(idBox);
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function renderBerandaDanRingkasan() {
  const totalKandidat = appState.voting.kandidat.length;
  const totalSuara = appState.voting.kandidat.reduce((acc, k) => acc + k.suara, 0);
  const totalUndian = appState.undian.riwayat.length;
  const totalKelompok = appState.kelompok.hasil.length;

  document.getElementById("badgeKandidat").textContent = totalKandidat;
  document.getElementById("badgeUndian").textContent = totalUndian;
  document.getElementById("badgeKelompok").textContent = totalKelompok;

  document.getElementById("statSuara").textContent = totalSuara;
  document.getElementById("statKandidat").textContent = totalKandidat;
  document.getElementById("statUndian").textContent = totalUndian;
  document.getElementById("statKelompok").textContent = totalKelompok;

  const statusTop = document.getElementById("topbarStatus");
  if (appState.voting.ditutup) {
    statusTop.textContent = "🔴 Voting Ditutup";
    statusTop.classList.add("closed");
  } else {
    statusTop.textContent = "🟢 Voting Dibuka";
    statusTop.classList.remove("closed");
  }
}

function renderSemua() {
  renderBerandaDanRingkasan();
  renderVoting();
  renderUndian();
  renderKelompok();
}

function luncurkanKonfeti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const warna = ["#ff6b35", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];
  const partikel = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 100,
    r: 5 + Math.random() * 5,
    vy: 3 + Math.random() * 4,
    vx: -2 + Math.random() * 4,
    c: warna[Math.floor(Math.random() * warna.length)]
  }));

  let frame = 0;
  function animasi() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    partikel.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.r, p.r);
    });
    frame++;
    if (frame < 75) requestAnimationFrame(animasi);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  animasi();
}

// Event Listener tombol Enter pada form input
document.addEventListener("DOMContentLoaded", () => {
  muatState();
  renderSemua();

  document.getElementById("inputTambahKandidat").addEventListener("keydown", (e) => {
    if (e.key === "Enter") tambahKandidat();
  });
  document.getElementById("inputNamaPemilih").addEventListener("keydown", (e) => {
    if (e.key === "Enter") kirimSuara();
  });
  document.getElementById("inputNamaUndian").addEventListener("keydown", (e) => {
    if (e.key === "Enter") tambahNamaUndian();
  });
  document.getElementById("inputNamaKelompok").addEventListener("keydown", (e) => {
    if (e.key === "Enter") tambahNamaKelompok();
  });
  document.getElementById("cekKecualikanTerpilih").addEventListener("change", renderUndian);
});
