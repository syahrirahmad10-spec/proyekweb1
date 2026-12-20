// ==================== STATE & PENYIMPANAN DATA ====================
const STORAGE_KEY = "proyek_kelompok_1_statistika_b_2025_v2";

let appState = {
  voting: {
    judul: "Pemilihan Ketua Kelas",
    ditutup: false,
    kandidat: [],       // [{ nama: "Budi", suara: 0 }]
    pemilih: [],        // ["Andi"]
    pilihanTerpilih: null
  },
  undian: {
    daftarNama: [],     // [{ nama: "Andi", terpilih: false }]
    riwayat: []         // [{ waktu: "08:30", pemenang: ["Andi"] }]
  },
  kelompok: {
    daftarNama: [],     // ["Andi", "Budi", "Siti", "Rina"]
    hasil: []           // [["Andi", "Budi"], ["Siti", "Rina"]]
  }
};

function amanHTML(teks) {
  return String(teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function acakArray(arr) {
  const salinan = [...arr];
  for (let i = salinan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return salinan;
}

function simpanState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.error("Gagal menyimpan state:", err);
  }
}

function muatState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);

    if (parsed.voting && typeof parsed.voting === "object") {
      appState.voting = {
        judul: parsed.voting.judul || "Pemilihan Ketua Kelas",
        ditutup: Boolean(parsed.voting.ditutup),
        kandidat: Array.isArray(parsed.voting.kandidat) ? parsed.voting.kandidat : [],
        pemilih: Array.isArray(parsed.voting.pemilih) ? parsed.voting.pemilih : [],
        pilihanTerpilih: null
      };
    }

    if (parsed.undian && typeof parsed.undian === "object") {
      appState.undian = {
        daftarNama: Array.isArray(parsed.undian.daftarNama) ? parsed.undian.daftarNama : [],
        riwayat: Array.isArray(parsed.undian.riwayat) ? parsed.undian.riwayat : []
      };
    }

    if (parsed.kelompok && typeof parsed.kelompok === "object") {
      appState.kelompok = {
        daftarNama: Array.isArray(parsed.kelompok.daftarNama) ? parsed.kelompok.daftarNama : [],
        hasil: Array.isArray(parsed.kelompok.hasil) ? parsed.kelompok.hasil : []
      };
    }
  } catch (err) {
    console.error("Gagal membaca state:", err);
  }
}
