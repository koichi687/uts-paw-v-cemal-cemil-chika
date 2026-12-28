/**
 * Fitur Interaktif Halaman Beranda (index.html)
 * 1. Status Buka / Tutup Dapur Real-Time (WIB)
 * 2. Animated Counter Statistik Singkat (IntersectionObserver)
 * 3. Kalkulator Estimasi Cepat Snack Box
 * 4. Carousel / Slider Testimoni + Form Tambah Ulasan (localStorage)
 */
document.addEventListener("DOMContentLoaded", () => {
  /* =====================================================================
     1. STATUS BUKA / TUTUP DAPUR REAL-TIME (WIB / UTC+7)
     Jadwal resmi: Senin–Sabtu 07.30–18.00 WIB, Minggu khusus Pre-Order
     ===================================================================== */
  const elStatusDapur = document.getElementById("statusDapur");

  function getWaktuWIB() {
    const sekarang = new Date();
    const utcMs = sekarang.getTime() + sekarang.getTimezoneOffset() * 60000;
    return new Date(utcMs + 7 * 60 * 60000);
  }

  function formatSisaWaktu(totalMenit) {
    const jam = Math.floor(totalMenit / 60);
    const menit = totalMenit % 60;
    if (jam > 0 && menit > 0) return `${jam} jam ${menit} menit`;
    if (jam > 0) return `${jam} jam`;
    return `${menit} menit`;
  }

  function perbaruiStatusDapur() {
    if (!elStatusDapur) return;
    const wib = getWaktuWIB();
    const hari = wib.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
    const menitSekarang = wib.getHours() * 60 + wib.getMinutes();
    const bukaMenit = 7 * 60 + 30; // 07.30
    const tutupMenit = 18 * 60; // 18.00

    const isHariKerja = hari >= 1 && hari <= 6;
    const sedangBuka = isHariKerja && menitSekarang >= bukaMenit && menitSekarang < tutupMenit;

    const teksEl = elStatusDapur.querySelector(".status-text");
    elStatusDapur.classList.toggle("is-open", sedangBuka);
    elStatusDapur.classList.toggle("is-closed", !sedangBuka);

    let pesan = "";
    if (sedangBuka) {
      const sisa = tutupMenit - menitSekarang;
      pesan = `Dapur Buka • Tutup dalam ${formatSisaWaktu(sisa)} (18.00 WIB)`;
    } else if (hari === 0) {
      pesan = "Tutup • Minggu khusus Pre-Order (Buka Senin 07.30 WIB)";
    } else if (menitSekarang < bukaMenit) {
      const sisa = bukaMenit - menitSekarang;
      pesan = `Belum Buka • Buka dalam ${formatSisaWaktu(sisa)} (07.30 WIB)`;
    } else {
      const infoBesok = hari === 6 ? "Senin 07.30 WIB" : "Besok 07.30 WIB";
      pesan = `Dapur Tutup • Buka lagi ${infoBesok}`;
    }

    if (teksEl) teksEl.textContent = pesan;
  }

  perbaruiStatusDapur();
  setInterval(perbaruiStatusDapur, 60000);

  /* =====================================================================
     2. ANIMATED COUNTER STATISTIK SINGKAT
     ===================================================================== */
  const counterEls = document.querySelectorAll(".stat-number[data-target]");
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animasiCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    const target = Number(el.dataset.target);
    const startVal = Number(el.dataset.start || 0);
    const suffix = el.dataset.suffix || "";

    if (reduceMotion || Number.isNaN(target)) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const durasi = 1200;
    const mulai = performance.now();

    function frame(sekarang) {
      const progres = Math.min((sekarang - mulai) / durasi, 1);
      const easeOut = 1 - Math.pow(1 - progres, 3);
      const nilai = Math.round(startVal + (target - startVal) * easeOut);
      el.textContent = `${nilai}${suffix}`;
      if (progres < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(frame);
  }

  if (counterEls.length > 0) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animasiCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counterEls.forEach((el) => observer.observe(el));
    } else {
      counterEls.forEach(animasiCounter);
    }
  }

  /* =====================================================================
     3. KALKULATOR ESTIMASI CEPAT SNACK BOX
     ===================================================================== */
  const inputJumlahBox = document.getElementById("calcJumlahBox");
  const selectPaketBox = document.getElementById("calcPaketBox");
  const elTotalEstimasi = document.getElementById("calcTotalEstimasi");
  const elInfoH = document.getElementById("calcInfoJadwal");
  const linkPesanBox = document.getElementById("calcPesanLink");

  const formatRupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

  function perbaruiEstimasi() {
    if (!inputJumlahBox || !selectPaketBox || !elTotalEstimasi) return;

    let jumlah = parseInt(inputJumlahBox.value, 10);
    if (Number.isNaN(jumlah) || jumlah < 1) jumlah = 1;
    if (jumlah > 500) jumlah = 500;

    const hargaPerBox = parseInt(selectPaketBox.value, 10) || 15000;
    const total = jumlah * hargaPerBox;
    elTotalEstimasi.textContent = formatRupiah.format(total);

    if (elInfoH) {
      if (jumlah >= 20) {
        elInfoH.textContent =
          "Pesanan ≥ 20 box disarankan dipesan minimal H-7 sebelum acara.";
      } else {
        elInfoH.textContent =
          "Pesanan < 20 box disarankan dipesan minimal H-3.";
      }
    }

    if (linkPesanBox) {
      const namaPaket =
        selectPaketBox.options[selectPaketBox.selectedIndex]?.dataset.nama ||
        "Paket Snack Box";
      const params = new URLSearchParams({
        menu: "Paket Snack Box Acara",
        jumlah: String(jumlah),
        catatan: `Estimasi awal: ${namaPaket} (${jumlah} box)`,
      });
      linkPesanBox.href = `pesan.html?${params.toString()}`;
    }
  }

  if (inputJumlahBox && selectPaketBox) {
    inputJumlahBox.addEventListener("input", perbaruiEstimasi);
    selectPaketBox.addEventListener("change", perbaruiEstimasi);
    perbaruiEstimasi();
  }

  /* =====================================================================
     4. CAROUSEL TESTIMONI + FORM TAMBAH ULASAN (localStorage)
     ===================================================================== */
  const KUNCI_TESTIMONI = "chikaTestimoni";
  const track = document.getElementById("testiTrack");
  const viewport = document.getElementById("testiViewport");
  const btnPrev = document.getElementById("testiPrev");
  const btnNext = document.getElementById("testiNext");
  const dotsWrap = document.getElementById("testiDots");
  const statusTesti = document.getElementById("testiStatus");

  const btnToggleForm = document.getElementById("btnToggleFormTesti");
  const formTestiWrap = document.getElementById("formTestiWrap");
  const formTesti = document.getElementById("formTestimoni");
  const errTesti = document.getElementById("errTestimoni");
  const infoTestiSukses = document.getElementById("infoTestiSukses");

  if (!track || !viewport) return;

  const testimoniBawaan = [
    {
      nama: "Dimas Prasetyo",
      peran: "Penyelenggara Acara",
      rating: 5,
      isi: "Pesan 80 box pastel dan risol ayam untuk seminar di acara formal. Datangnya tepat waktu, masih hangat, dan panitia serta tamu yang hadir suka banget karena kulit risolnya renyah lembut dan isiannya padat gurih!",
    },
    {
      nama: "Siti Rahmawati",
      peran: "Pelanggan Arisan Keluarga",
      rating: 5,
      isi: "Risoles mayonya juara banget, lumer di mulut dan tepung rotinya garing sempurna. Donat mesesnya juga empuk banget, anak-anak di rumah selalu nagih setiap akhir pekan.",
    },
    {
      nama: "Rizky Aditya",
      peran: "Mahasiswa",
      rating: 5,
      isi: "Paling praktis kalau lagi nugas bareng teman-teman kosan. Tinggal order siomay ayam sama martabak mie, harganya murah meriah.",
    },
  ];

  function muatTestimoniTambahan() {
    try {
      const raw = localStorage.getItem(KUNCI_TESTIMONI);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function simpanTestimoniTambahan(list) {
    try {
      localStorage.setItem(KUNCI_TESTIMONI, JSON.stringify(list));
    } catch {
      // Abaikan bila storage penuh atau dibatasi
    }
  }

  let testimoniList = [...testimoniBawaan, ...muatTestimoniTambahan()];
  let indexAktif = 0;

  function getJumlahTerlihat() {
    if (window.innerWidth >= 992) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  }

  function getMaxIndex() {
    return Math.max(0, testimoniList.length - getJumlahTerlihat());
  }

  function buatSlideTestimoni(item) {
    const slide = document.createElement("div");
    slide.className = "testi-slide";

    const card = document.createElement("article");
    card.className = "testimonial-card h-100";

    const atas = document.createElement("div");

    const stars = document.createElement("div");
    stars.className = "testimonial-stars";
    const ratingAman = Math.max(1, Math.min(5, Number(item.rating) || 5));
    stars.setAttribute("aria-label", `Rating ${ratingAman} dari 5 bintang`);
    for (let i = 1; i <= 5; i++) {
      const icon = document.createElement("i");
      icon.className = i <= ratingAman ? "bi bi-star-fill" : "bi bi-star";
      icon.setAttribute("aria-hidden", "true");
      stars.appendChild(icon);
    }

    const p = document.createElement("p");
    p.className = "testimonial-text";
    p.textContent = `"${item.isi}"`;

    atas.append(stars, p);

    const author = document.createElement("div");
    author.className = "testimonial-author";

    const avatar = document.createElement("div");
    avatar.className = "author-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = (item.nama || "P").trim().charAt(0).toUpperCase();

    const info = document.createElement("div");
    info.className = "author-info";

    const h4 = document.createElement("h3");
    h4.className = "h6 mb-0";
    h4.textContent = item.nama;

    const span = document.createElement("span");
    span.textContent = item.peran || "Pelanggan Cemal-Cemil-Chika";

    info.append(h4, span);
    author.append(avatar, info);

    card.append(atas, author);
    slide.appendChild(card);
    return slide;
  }

  function renderDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    const maxIdx = getMaxIndex();
    for (let i = 0; i <= maxIdx; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "testi-dot" + (i === indexAktif ? " is-active" : "");
      dot.setAttribute("aria-label", `Lihat testimoni posisi ${i + 1}`);
      dot.setAttribute("aria-current", i === indexAktif ? "true" : "false");
      dot.addEventListener("click", () => pindahKe(i));
      dotsWrap.appendChild(dot);
    }
  }

  function perbaruiPosisi() {
    const maxIdx = getMaxIndex();
    indexAktif = Math.max(0, Math.min(indexAktif, maxIdx));
    const terlihat = getJumlahTerlihat();
    const persentase = -(indexAktif * (100 / terlihat));
    track.style.transform = `translateX(${persentase}%)`;

    if (btnPrev) btnPrev.disabled = indexAktif === 0;
    if (btnNext) btnNext.disabled = indexAktif >= maxIdx;

    if (dotsWrap) {
      Array.from(dotsWrap.children).forEach((dot, i) => {
        const aktif = i === indexAktif;
        dot.classList.toggle("is-active", aktif);
        dot.setAttribute("aria-current", aktif ? "true" : "false");
      });
    }

    if (statusTesti) {
      const awal = indexAktif + 1;
      const akhir = Math.min(testimoniList.length, indexAktif + terlihat);
      statusTesti.textContent = `Menampilkan testimoni ${awal}–${akhir} dari ${testimoniList.length} ulasan.`;
    }
  }

  function pindahKe(idx) {
    indexAktif = idx;
    perbaruiPosisi();
  }

  function renderSemuaTestimoni() {
    track.innerHTML = "";
    testimoniList.forEach((item) => track.appendChild(buatSlideTestimoni(item)));
    renderDots();
    perbaruiPosisi();
  }

  btnPrev?.addEventListener("click", () => pindahKe(indexAktif - 1));
  btnNext?.addEventListener("click", () => pindahKe(indexAktif + 1));

  // Keyboard navigation pada area carousel
  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      pindahKe(indexAktif - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      pindahKe(indexAktif + 1);
    }
  });

  // Dukungan swipe layar sentuh
  let touchStartX = 0;
  viewport.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  viewport.addEventListener(
    "touchend",
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        if (deltaX < 0) pindahKe(indexAktif + 1);
        else pindahKe(indexAktif - 1);
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    renderDots();
    perbaruiPosisi();
  });

  // Toggle form tambah ulasan
  btnToggleForm?.addEventListener("click", () => {
    if (!formTestiWrap) return;
    const dibuka = formTestiWrap.classList.toggle("d-none") === false;
    btnToggleForm.setAttribute("aria-expanded", dibuka ? "true" : "false");
    if (dibuka) {
      document.getElementById("testiNama")?.focus();
    }
  });

  // Submit form ulasan baru
  formTesti?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (errTesti) errTesti.textContent = "";
    if (infoTestiSukses) infoTestiSukses.classList.add("d-none");

    const nama = (document.getElementById("testiNama")?.value || "").trim();
    const peran = (document.getElementById("testiPeran")?.value || "").trim();
    const rating = Number(document.getElementById("testiRating")?.value || 5);
    const isi = (document.getElementById("testiIsi")?.value || "").trim();

    if (nama.length < 3) {
      if (errTesti) errTesti.textContent = "Nama minimal 3 karakter.";
      document.getElementById("testiNama")?.focus();
      return;
    }

    if (isi.length < 10) {
      if (errTesti) errTesti.textContent = "Ulasan minimal 10 karakter.";
      document.getElementById("testiIsi")?.focus();
      return;
    }

    const ulasanBaru = {
      nama,
      peran: peran || "Pelanggan Cemal-Cemil-Chika",
      rating,
      isi,
    };

    const tambahan = muatTestimoniTambahan();
    tambahan.push(ulasanBaru);
    simpanTestimoniTambahan(tambahan);

    testimoniList = [...testimoniBawaan, ...tambahan];
    renderSemuaTestimoni();
    pindahKe(getMaxIndex());

    formTesti.reset();
    if (infoTestiSukses) {
      infoTestiSukses.textContent =
        "Terima kasih! Testimoni Anda sudah ditambahkan dan tersimpan di perangkat ini.";
      infoTestiSukses.classList.remove("d-none");
    }
  });

  renderSemuaTestimoni();
});
