/* =========================================================
   script.js - Website SDN 19 Rambah Lanai
   Memasang foto asli ke menggantikan emoji di index.html.
   - Jika file foto ADA     -> foto tampil.
   - Jika file foto BELUM ada -> emoji lama tetap tampil (web tidak rusak).
   Cara pakai: taruh foto di folder "images", lalu edit daftar di bawah.
   ========================================================= */

// ---------------------------------------------------------
// 1. DAFTAR FOTO  -->  EDIT BAGIAN INI SAJA
// ---------------------------------------------------------
const FOTO = {

  // Logo sekolah (navbar, kartu hero, footer). Kosongkan "" jika belum ada.
  logo: "images/logo.png",

  // Foto Kepala Sekolah (bagian Sambutan + kartu Pimpinan Sekolah)
  kepsek: "images/kepala-sekolah.jpg",

  // GALERI KEGIATAN
  // 5 foto pertama menggantikan 5 kotak berwarna yang sudah ada (urut dari atas).
  // Foto ke-6 dan seterusnya akan ditambahkan sebagai kotak baru.
  // "caption" boleh dihapus untuk 5 foto pertama (akan memakai tulisan yang sudah ada).
  galeri: [
    { src: "images/Sholat-Dhuha-Berjamaah.jpg" },                  // 1 (kotak besar) : Sholat Dhuha Berjamaah
    { src: "images/Pramuka.jpg", pos: "35% center" },              // 2               : Latihan Pramuka
    { src: "images/Kegiatan-Kultum.jpg" },                         // 3               : Kegiatan Kultum
    { src: "images/Tahfiz-setiap-Jumat.jpg" },                    // 4               : Tahfiz Setiap Juma'at
    { src: "images/galeri-upacara-bendera.jpg", pos: "center 75%" } // 5              : Upacara Bendera
    // Urutan di sini HARUS sama dengan urutan kotak di index.html.
    // "pos" (boleh dihapus) = bagian foto yang diutamakan saat dipotong, mis. "center top".
    // Foto tambahan: tambah baris baru, contoh:
    // { src: "images/foto-baru.jpg", caption: "Perpisahan Kelas VI" },
  ],

  // EKSTRAKURIKULER
  // posisi potongan foto di kartu (opsional): "center 65%" = agak ke bawah
  ekskulPos: { drumband: "center 68%" },

  ekskul: {
    pramuka:  "images/Pramuka.jpg",
    drumband: "images/Drumband.jpg",
    english: "images/English-Club.jpg"
  },

  // BERITA
  berita: {
    utama:  "images/Tahfiz-setiap-Jumat.jpg",
    samping: [
      "images/berita-2.jpg",
      "images/berita-3.jpg",
      "images/berita-4.jpg"
    ]
  },

  // GURU & STAF  (kata kunci nama : lokasi foto)
  guru: {
    "Helmi Hotnida":      "images/guru/helmi-hotnida.jpg",
    "Oten Saputra":       "images/guru/oten-saputra.jpg",
    "Ali Umar":           "images/guru/ali-umar.jpg",
    "Siti Suharni":       "images/guru/siti-suharni.jpg",
    "Latifah Hannum":     "images/guru/latifah-hannum.jpg",
    "Halimatus Saddiah":  "images/guru/halimatus-saddiah.jpg",
    "Rohana Siregar":     "images/guru/rohana-siregar.jpg",
    "Erri Sumita":        "images/guru/erri-sumita.jpg",
    "Resmita":            "images/guru/resmita.jpg",
    "Paisal Ikhlas":      "images/guru/paisal-ikhlas.jpg",
    "Ade Zaini":          "images/guru/ade-zaini.jpg",
    "Muhammad Darwis":    "images/guru/darwis-setiawan.jpg"
  }
};

// ---------------------------------------------------------
// TESTIMONI WALI MURID
// Isi HANYA dengan testimoni ASLI dari wali murid yang sudah mengizinkan
// kalimatnya ditampilkan. Selama daftar ini kosong, bagian "Kata Wali Murid"
// tidak muncul di website.
// Format (hapus tanda // di depan, lalu ganti dengan data asli):
//   { nama: "NAMA DEPAN / INISIAL", peran: "Wali Murid Kelas ...", isi: "KALIMAT ASLI WALI MURID" },
// Saran: cukup nama depan/inisial, jangan cantumkan nama anak, alamat, atau nomor HP.
// ---------------------------------------------------------
const TESTIMONI = [
  // { nama: "", peran: "Wali Murid Kelas ...", isi: "" },
];

// ---------------------------------------------------------
// 2. FUNGSI BANTU
// ---------------------------------------------------------

// Cek apakah file foto bisa dimuat
function cekFoto(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = encodeURI(src);
  });
}

// Hapus teks emoji langsung di dalam elemen (elemen anak seperti label tetap aman)
function hapusEmoji(el) {
  Array.from(el.childNodes).forEach((n) => {
    if (n.nodeType === 3 && n.textContent.trim() !== "") n.remove();
  });
}

// Pasang foto sebagai latar elemen. Return true jika berhasil.
async function pasangFoto(el, src, mode, pos) {
  if (!el || !src) return false;
  const ada = await cekFoto(src);
  if (!ada) return false; // foto belum ada -> biarkan emoji
  hapusEmoji(el);
  el.style.backgroundImage = 'url("' + encodeURI(src) + '")';
  el.style.backgroundSize = mode || "cover";
  el.style.backgroundPosition = pos || "center";
  el.style.backgroundRepeat = "no-repeat";
  return true;
}

// ---------------------------------------------------------
// 3. LIGHTBOX (foto galeri diperbesar saat diklik)
// ---------------------------------------------------------
let lbList = [];
let lbIndex = 0;
let lbEl, lbImg, lbCap;

function buatLightbox() {
  const style = document.createElement("style");
  style.textContent = `
    .sdn-lb { position: fixed; inset: 0; background: rgba(10,20,50,.92);
      display: none; align-items: center; justify-content: center;
      flex-direction: column; z-index: 9999; padding: 20px; }
    .sdn-lb.aktif { display: flex; }
    .sdn-lb img { max-width: 94%; max-height: 78vh; border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0,0,0,.5); }
    .sdn-lb-cap { color: #fff; margin-top: 14px; font-size: 15px;
      font-weight: 700; text-align: center; font-family: 'Nunito', sans-serif; }
    .sdn-lb button { position: absolute; background: rgba(255,255,255,.15);
      color: #fff; border: none; font-size: 26px; cursor: pointer;
      border-radius: 50%; width: 46px; height: 46px; line-height: 1;
      transition: background .2s; }
    .sdn-lb button:hover { background: rgba(250,204,21,.6); }
    .sdn-lb-x { top: 20px; right: 20px; }
    .sdn-lb-p { left: 16px; top: 50%; transform: translateY(-50%); }
    .sdn-lb-n { right: 16px; top: 50%; transform: translateY(-50%); }
  `;
  document.head.appendChild(style);

  lbEl = document.createElement("div");
  lbEl.className = "sdn-lb";
  lbEl.innerHTML =
    '<button class="sdn-lb-x" aria-label="Tutup">&times;</button>' +
    '<button class="sdn-lb-p" aria-label="Sebelumnya">&#10094;</button>' +
    '<img src="" alt="">' +
    '<div class="sdn-lb-cap"></div>' +
    '<button class="sdn-lb-n" aria-label="Berikutnya">&#10095;</button>';
  document.body.appendChild(lbEl);

  lbImg = lbEl.querySelector("img");
  lbCap = lbEl.querySelector(".sdn-lb-cap");

  lbEl.querySelector(".sdn-lb-x").onclick = tutupLightbox;
  lbEl.querySelector(".sdn-lb-p").onclick = (e) => { e.stopPropagation(); geser(-1); };
  lbEl.querySelector(".sdn-lb-n").onclick = (e) => { e.stopPropagation(); geser(1); };
  lbEl.addEventListener("click", (e) => { if (e.target === lbEl) tutupLightbox(); });

  document.addEventListener("keydown", (e) => {
    if (!lbEl.classList.contains("aktif")) return;
    if (e.key === "Escape") tutupLightbox();
    if (e.key === "ArrowLeft") geser(-1);
    if (e.key === "ArrowRight") geser(1);
  });
}

function bukaLightbox(i) {
  lbIndex = i;
  tampilLightbox();
  lbEl.classList.add("aktif");
  document.body.style.overflow = "hidden";
}
function tutupLightbox() {
  lbEl.classList.remove("aktif");
  document.body.style.overflow = "";
}
function geser(arah) {
  lbIndex = (lbIndex + arah + lbList.length) % lbList.length;
  tampilLightbox();
}
function tampilLightbox() {
  const f = lbList[lbIndex];
  lbImg.src = encodeURI(f.src);
  lbImg.alt = f.caption;
  lbCap.textContent = f.caption + "  (" + (lbIndex + 1) + "/" + lbList.length + ")";
}

// ---------------------------------------------------------
// 4. PASANG FOTO KE SETIAP BAGIAN
// ---------------------------------------------------------

// Logo
async function pasangLogo() {
  if (!FOTO.logo) return;
  const targets = document.querySelectorAll(".nav-logo-icon, .footer-logo-icon, .school-emblem");
  for (const el of targets) {
    const ok = await pasangFoto(el, FOTO.logo, "contain");
    if (ok) {
      el.style.backgroundColor = "#fff";
      el.style.boxShadow = "0 4px 14px rgba(0,0,0,.2)";
    }
  }
}

// Kepala sekolah (bagian sambutan)
async function pasangKepsek() {
  await pasangFoto(document.querySelector(".sambutan-avatar"), FOTO.kepsek);
}

// Guru & staf
async function pasangGuru() {
  const kartu = document.querySelectorAll(".guru-card");
  for (const k of kartu) {
    const namaEl = k.querySelector(".guru-name");
    if (!namaEl) continue;
    const nama = namaEl.textContent;
    for (const kunci in FOTO.guru) {
      if (nama.includes(kunci)) {
        await pasangFoto(k.querySelector(".guru-avatar"), FOTO.guru[kunci]);
        break;
      }
    }
  }
}

// Ekstrakurikuler
async function pasangEkskul() {
  for (const jenis in FOTO.ekskul) {
    const box = document.querySelector(".ekskul-img." + jenis);
    const ok = await pasangFoto(box, FOTO.ekskul[jenis], "cover", (FOTO.ekskulPos || {})[jenis]);
    if (ok) {
      const emoji = box.querySelector(".ekskul-emoji");
      if (emoji) emoji.style.display = "none";
    }
  }
}

// Berita
async function pasangBerita() {
  await pasangFoto(document.querySelector(".berita-img-main"), FOTO.berita.utama);
  const kecil = document.querySelectorAll(".berita-small-img");
  for (let i = 0; i < kecil.length; i++) {
    await pasangFoto(kecil[i], FOTO.berita.samping[i]);
  }
}

// Galeri
async function pasangGaleri() {
  const grid = document.querySelector(".galeri-grid");
  if (!grid) return;
  const itemAda = Array.from(grid.querySelectorAll(".galeri-item"));

  for (let i = 0; i < FOTO.galeri.length; i++) {
    const cfg = FOTO.galeri[i];
    let item = itemAda[i];

    if (item) {
      // kotak yang sudah ada di index.html
      const frame = item.querySelector(".galeri-frame");
      const labelEl = item.querySelector(".galeri-label");
      const ok = await pasangFoto(frame, cfg.src, "cover", cfg.pos);
      if (ok) {
        item.dataset.foto = cfg.src;
        item.dataset.caption = cfg.caption || (labelEl ? labelEl.textContent : "Foto kegiatan");
      }
    } else {
      // kotak baru (foto tambahan) - hanya dibuat jika file fotonya ada
      const ada = await cekFoto(cfg.src);
      if (!ada) continue;
      item = document.createElement("div");
      item.className = "galeri-item reveal visible";
      item.innerHTML =
        '<div class="galeri-frame g' + ((i % 6) + 1) + '">' +
        '<div class="galeri-label"></div></div>';
      item.querySelector(".galeri-label").textContent = cfg.caption || "Kegiatan sekolah";
      await pasangFoto(item.querySelector(".galeri-frame"), cfg.src, "cover", cfg.pos);
      item.dataset.foto = cfg.src;
      item.dataset.caption = cfg.caption || "Kegiatan sekolah";
      grid.appendChild(item);
    }
  }

  // Daftar foto untuk lightbox (urut sesuai tampilan)
  const semua = Array.from(grid.querySelectorAll(".galeri-item[data-foto]"));
  lbList = semua.map((el) => ({ src: el.dataset.foto, caption: el.dataset.caption }));
  semua.forEach((el, idx) => {
    el.addEventListener("click", () => bukaLightbox(idx));
  });
}

// Testimoni wali murid (tampil otomatis jika daftar TESTIMONI ada isinya)
function tampilkanTestimoni() {
  const sec = document.getElementById("testimoni");
  const grid = document.getElementById("testimoniGrid");
  if (!sec || !grid) return;

  const data = TESTIMONI.filter((t) => t && t.nama && t.isi && t.isi.trim() !== "");
  if (data.length === 0) return; // belum ada data asli -> bagian tetap tersembunyi

  grid.innerHTML = "";
  data.forEach((t) => {
    const kartu = document.createElement("div");
    kartu.className = "testimoni-card reveal visible";

    const kutip = document.createElement("div");
    kutip.className = "testimoni-quote";
    kutip.textContent = "\u201C";

    const isi = document.createElement("p");
    isi.className = "testimoni-isi";
    isi.textContent = t.isi.trim();

    const penulis = document.createElement("div");
    penulis.className = "testimoni-penulis";

    const avatar = document.createElement("div");
    avatar.className = "testimoni-avatar";
    avatar.textContent = t.nama.replace(/^(bapak|ibu|pak|bu)\s+/i, "").trim().charAt(0).toUpperCase();

    const info = document.createElement("div");
    const nama = document.createElement("div");
    nama.className = "testimoni-nama";
    nama.textContent = t.nama.trim();
    const peran = document.createElement("div");
    peran.className = "testimoni-peran";
    peran.textContent = (t.peran || "Wali Murid").trim();
    info.appendChild(nama);
    info.appendChild(peran);

    penulis.appendChild(avatar);
    penulis.appendChild(info);
    kartu.appendChild(kutip);
    kartu.appendChild(isi);
    kartu.appendChild(penulis);
    grid.appendChild(kartu);
  });
  sec.style.display = "";
}


// ---------------------------------------------------------
// 4b. KALENDER AKADEMIK OTOMATIS
//     - memilih tahun ajaran & semester sesuai tanggal hari ini
//     - menandai kegiatan yang SEDANG BERLANGSUNG
//     Catatan: mulai Juli 2027 perlu data Tahun Pelajaran 2027/2028.
// ---------------------------------------------------------
const BULAN = {
  januari:0, jan:0, februari:1, feb:1, maret:2, mar:2, april:3, apr:3, mei:4,
  juni:5, jun:5, juli:6, jul:6, agustus:7, agu:7, agt:7, september:8, sep:8,
  oktober:9, okt:9, november:10, nov:10, desember:11, des:11
};

// Ubah teks tanggal ("14 – 18 Desember 2026", "22 Des 2025 – 3 Jan 2026")
// menjadi [mulai, selesai]. Teks yang hanya bulan (tanpa tanggal) -> null.
function bacaRentang(teks) {
  const bagian = teks.replace(/\u2013|\u2014/g, "-").split("-").map(x => x.trim());
  const baca = (t, bulanCad, tahunCad) => {
    const m = t.toLowerCase().match(/^(\d{1,2})(?:\s+([a-z]+))?(?:\s+(\d{4}))?$/);
    if (!m) return null;
    const bln = m[2] ? BULAN[m[2]] : bulanCad;
    const thn = m[3] ? +m[3] : tahunCad;
    if (bln === undefined || !thn) return null;
    return { d: +m[1], b: bln, y: thn };
  };
  const tahunAkhir = (teks.match(/(\d{4})\s*$/) || [])[1];
  if (!tahunAkhir) return null;
  const akhirTeks = bagian[bagian.length - 1];
  const akhir = baca(akhirTeks, undefined, +tahunAkhir);
  if (!akhir) return null;
  let awal = akhir;
  if (bagian.length > 1) {
    awal = baca(bagian[0], akhir.b, akhir.y) || akhir;
    if (new Date(awal.y, awal.b, awal.d) > new Date(akhir.y, akhir.b, akhir.d)) {
      awal = { d: awal.d, b: awal.b, y: awal.y - 1 };
    }
  }
  return [new Date(awal.y, awal.b, awal.d), new Date(akhir.y, akhir.b, akhir.d, 23, 59, 59)];
}

function kalenderOtomatis() {
  if (!document.getElementById("tp1") || typeof showTP !== "function") return;
  const now = new Date();
  const ganjil = now.getMonth() >= 6;            // Juli–Desember = ganjil
  const tp2 = now >= new Date(2026, 6, 1);       // mulai Juli 2026 = TP 2026/2027
  showTP(tp2 ? 2 : 1);
  if (tp2) showSem27(ganjil ? 1 : 2); else showSem(ganjil ? 1 : 2);

  document.querySelectorAll(".kaldik-card").forEach(card => {
    const el = card.querySelector(".kaldik-date");
    if (!el) return;
    const r = bacaRentang(el.textContent.trim());
    if (r && now >= r[0] && now <= r[1] && !el.querySelector(".kaldik-now")) {
      const b = document.createElement("span");
      b.className = "kaldik-now";
      b.textContent = "Sedang berlangsung";
      el.appendChild(b);
      card.classList.add("kaldik-aktif");
    }
  });
}

// ---------------------------------------------------------
// 4c. EFEK SCROLL HALUS
//     progress bar, navbar mengecil, tombol ke atas,
//     parallax ringan di hero, angka statistik menghitung naik
// ---------------------------------------------------------
function efekHalus() {
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  const atas = document.createElement("button");
  atas.className = "to-top";
  atas.type = "button";
  atas.setAttribute("aria-label", "Kembali ke atas");
  atas.textContent = "\u2191";
  atas.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(atas);

  const nav = document.getElementById("navbar");
  const dots = document.querySelector(".hero-dots");
  const kartu = document.querySelector(".hero-card");
  let tunggu = false;

  function perbarui() {
    tunggu = false;
    const y = window.scrollY;
    const maks = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (maks > 0 ? Math.min(y / maks, 1) : 0) + ")";
    if (nav) nav.classList.toggle("scrolled", y > 40);
    atas.classList.toggle("show", y > 600);
    if (!kurangiGerak && y < window.innerHeight * 1.2) {
      if (dots) dots.style.transform = "translateY(" + (y * 0.15) + "px)";
      if (kartu && window.innerWidth > 768) kartu.style.transform = "translateY(" + (y * -0.05) + "px)";
    }
  }
  window.addEventListener("scroll", () => {
    if (!tunggu) { tunggu = true; requestAnimationFrame(perbarui); }
  }, { passive: true });
  perbarui();

  // Angka statistik: hitung naik saat terlihat
  if (kurangiGerak) return;
  document.querySelectorAll(".hero-stat-num").forEach(el => {
    const m = el.textContent.trim().match(/^(\d+)(\D*)$/);
    if (!m) return;
    const target = +m[1], akhiran = m[2];
    let jalan = false;
    const mulai = () => {
      if (jalan) return; jalan = true;
      const t0 = performance.now(), dur = 1400;
      (function langkah(t) {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + (k < 1 ? "" : akhiran);
        if (k < 1) requestAnimationFrame(langkah);
      })(t0);
    };
    el.textContent = "0";
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { mulai(); io.disconnect(); } }, { threshold: .6 });
      io.observe(el);
    } else { el.textContent = m[0]; }
    setTimeout(() => { if (!jalan) mulai(); }, 4000); // cadangan
  });
}

// ---------------------------------------------------------
// 5. JALANKAN
// ---------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  buatLightbox();
  pasangLogo();
  pasangKepsek();
  pasangGuru();
  pasangEkskul();
  pasangBerita();
  pasangGaleri();
  tampilkanTestimoni();
  kalenderOtomatis();
  efekHalus();
});
