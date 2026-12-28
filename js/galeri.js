/**
 * Fitur Interaktif Halaman Galeri (image.html)
 * 1. Filter Kategori Foto (termasuk "Favorit Saya") + Status aria-live
 * 2. Tombol "Muat Lebih Banyak" / "Tampilkan Lebih Sedikit"
 * 3. Tombol Favorit / Suka (persisten via localStorage)
 * 4. Lightbox / Modal Pratinjau Foto + Navigasi Prev/Next & Keyboard
 * 5. Mode Tampilan Grid / Slideshow Otomatis (Play/Pause)
 */
document.addEventListener("DOMContentLoaded", () => {
  const KUNCI_FAVORIT = "chikaGaleriFavorit";
  const BATAS_AWAL = 9;

  const gridGaleri = document.getElementById("gridGaleri");
  const filterBar = document.getElementById("galeriFilterBar");
  const statusGaleri = document.getElementById("statusGaleri");
  const pesanKosong = document.getElementById("galeriKosong");
  const tombolResetFilter = document.getElementById("btnResetFilterGaleri");
  const tombolMuatLebih = document.getElementById("btnMuatLebih");
  const countFavoritEl = document.getElementById("countFavorit");

  // Tombol switch Grid / Slideshow
  const btnModeGrid = document.getElementById("btnModeGrid");
  const btnModeSlide = document.getElementById("btnModeSlide");
  const slideshowWrap = document.getElementById("galeriSlideshow");
  const slideImg = document.getElementById("slideImg");
  const slideJudul = document.getElementById("slideJudul");
  const slideDesc = document.getElementById("slideDesc");
  const slideBadge = document.getElementById("slideBadge");
  const slideCounter = document.getElementById("slideCounter");
  const slidePrev = document.getElementById("slidePrev");
  const slideNext = document.getElementById("slideNext");
  const slideTogglePlay = document.getElementById("slideTogglePlay");
  const slidePesanLink = document.getElementById("slidePesanLink");

  // Lightbox Modal
  const lightboxEl = document.getElementById("galeriLightbox");
  const lbImg = document.getElementById("lbImg");
  const lbJudul = document.getElementById("lbJudul");
  const lbDesc = document.getElementById("lbDesc");
  const lbBadge = document.getElementById("lbBadge");
  const lbCounter = document.getElementById("lbCounter");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  const lbFavBtn = document.getElementById("lbFavBtn");
  const lbPesanLink = document.getElementById("lbPesanLink");

  if (!gridGaleri) return;

  const semuaItem = Array.from(gridGaleri.querySelectorAll("[data-galeri-item]"));
  let kategoriAktif = "semua";
  let tampilkanSemua = false;
  let modeAktif = "grid"; // "grid" | "slideshow"
  let indexLightbox = 0;
  let indexSlide = 0;
  let timerSlide = null;
  let sedangPutar = true;

  const bsModal =
    lightboxEl && window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(lightboxEl) : null;

  /* ---------------- Favorit (localStorage) ---------------- */
  function muatFavorit() {
    try {
      const raw = localStorage.getItem(KUNCI_FAVORIT);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function simpanFavorit(setFav) {
    try {
      localStorage.setItem(KUNCI_FAVORIT, JSON.stringify(Array.from(setFav)));
    } catch {
      // Abaikan bila storage penuh atau dibatasi
    }
  }

  const favoritSet = muatFavorit();

  function getInfoItem(el) {
    const img = el.querySelector("img");
    const judul = el.querySelector("figcaption h3")?.textContent.trim() || "Hidangan";
    const deskripsi = el.querySelector("figcaption p")?.textContent.trim() || "";
    const badge = el.querySelector(".card-tag")?.textContent.trim() || el.dataset.labelKategori || "";
    const menu = el.dataset.menu || judul;
    const id = el.dataset.id || judul;
    return {
      id,
      src: img?.getAttribute("src") || "",
      alt: img?.getAttribute("alt") || judul,
      judul,
      deskripsi,
      badge,
      menu,
    };
  }

  function perbaruiTombolFavoritUI() {
    if (countFavoritEl) countFavoritEl.textContent = String(favoritSet.size);

    semuaItem.forEach((el) => {
      const id = el.dataset.id;
      const favBtn = el.querySelector(".gallery-fav-btn");
      if (!favBtn) return;
      const isFav = favoritSet.has(id);
      favBtn.classList.toggle("is-fav", isFav);
      favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
      favBtn.setAttribute(
        "aria-label",
        isFav
          ? `Hapus ${el.querySelector("h3")?.textContent || "menu"} dari favorit`
          : `Simpan ${el.querySelector("h3")?.textContent || "menu"} ke favorit`
      );
      const icon = favBtn.querySelector("i");
      if (icon) {
        icon.className = isFav ? "bi bi-heart-fill" : "bi bi-heart";
      }
    });

    // Sinkronkan tombol favorit di dalam lightbox bila terbuka
    const daftarCocok = getItemCocok();
    const itemLb = daftarCocok[indexLightbox];
    if (lbFavBtn && itemLb) {
      const isFav = favoritSet.has(itemLb.dataset.id);
      lbFavBtn.classList.toggle("btn-chika-primary", isFav);
      lbFavBtn.classList.toggle("btn-chika-outline", !isFav);
      lbFavBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
      lbFavBtn.innerHTML = isFav
        ? '<i class="bi bi-heart-fill" aria-hidden="true"></i> Disukai'
        : '<i class="bi bi-heart" aria-hidden="true"></i> Suka';
    }
  }

  function toggleFavorit(id) {
    if (favoritSet.has(id)) {
      favoritSet.delete(id);
    } else {
      favoritSet.add(id);
    }
    simpanFavorit(favoritSet);
    perbaruiTombolFavoritUI();
    if (kategoriAktif === "favorit") {
      terapkanFilter();
    }
  }

  /* ---------------- Filter & Load More ---------------- */
  function getItemCocok() {
    return semuaItem.filter((el) => {
      if (kategoriAktif === "semua") return true;
      if (kategoriAktif === "favorit") return favoritSet.has(el.dataset.id);
      const tokens = (el.dataset.kategori || "").split(/\s+/);
      return tokens.includes(kategoriAktif);
    });
  }

  function terapkanFilter() {
    const cocok = getItemCocok();
    const totalCocok = cocok.length;
    const batasiJumlah = kategoriAktif === "semua" && !tampilkanSemua;

    semuaItem.forEach((el) => el.classList.add("d-none"));

    const yangDitampilkan = batasiJumlah ? cocok.slice(0, BATAS_AWAL) : cocok;
    yangDitampilkan.forEach((el) => el.classList.remove("d-none"));

    // Status aria-live
    if (statusGaleri) {
      if (totalCocok === 0) {
        statusGaleri.textContent =
          kategoriAktif === "favorit"
            ? "Belum ada foto favorit. Klik ikon hati pada foto untuk menyimpannya."
            : "Tidak ada foto pada kategori ini.";
      } else {
        statusGaleri.textContent = `Menampilkan ${yangDitampilkan.length} dari ${totalCocok} foto.`;
      }
    }

    // Pesan kosong
    if (pesanKosong) {
      pesanKosong.classList.toggle("d-none", totalCocok > 0);
    }

    // Tombol Muat Lebih Banyak
    if (tombolMuatLebih) {
      const perluTombol = modeAktif === "grid" && kategoriAktif === "semua" && totalCocok > BATAS_AWAL;
      tombolMuatLebih.classList.toggle("d-none", !perluTombol);
      if (perluTombol) {
        const sisa = totalCocok - BATAS_AWAL;
        tombolMuatLebih.innerHTML = tampilkanSemua
          ? '<i class="bi bi-chevron-up" aria-hidden="true"></i> Tampilkan Lebih Sedikit'
          : `<i class="bi bi-grid-3x3-gap" aria-hidden="true"></i> Muat Lebih Banyak (${sisa} Foto Lainnya)`;
      }
    }

    // Perbarui slideshow jika sedang aktif
    if (indexSlide >= totalCocok) indexSlide = 0;
    renderSlide();
  }

  // Event tombol filter
  filterBar?.addEventListener("click", (e) => {
    const btn = e.target.closest(".gallery-filter-btn");
    if (!btn) return;
    kategoriAktif = btn.dataset.filter || "semua";
    filterBar.querySelectorAll(".gallery-filter-btn").forEach((b) => {
      const aktif = b === btn;
      b.classList.toggle("is-active", aktif);
      b.setAttribute("aria-pressed", aktif ? "true" : "false");
    });
    indexSlide = 0;
    terapkanFilter();
  });

  tombolResetFilter?.addEventListener("click", () => {
    const btnSemua = filterBar?.querySelector('[data-filter="semua"]');
    if (btnSemua) btnSemua.click();
  });

  tombolMuatLebih?.addEventListener("click", () => {
    tampilkanSemua = !tampilkanSemua;
    terapkanFilter();
  });

  /* ---------------- Lightbox Modal ---------------- */
  function buatUrlPesan(item) {
    const params = new URLSearchParams({ menu: item.menu });
    if (item.id === "risol-frozen") params.set("kondisi", "Frozen Food");
    return `pesan.html?${params.toString()}`;
  }

  function renderLightbox() {
    const cocok = getItemCocok();
    if (cocok.length === 0) return;
    if (indexLightbox < 0) indexLightbox = cocok.length - 1;
    if (indexLightbox >= cocok.length) indexLightbox = 0;

    const info = getInfoItem(cocok[indexLightbox]);
    if (lbImg) {
      lbImg.src = info.src;
      lbImg.alt = info.alt;
    }
    if (lbJudul) lbJudul.textContent = info.judul;
    if (lbDesc) lbDesc.textContent = info.deskripsi;
    if (lbBadge) lbBadge.textContent = info.badge;
    if (lbCounter) lbCounter.textContent = `${indexLightbox + 1} / ${cocok.length}`;
    if (lbPesanLink) lbPesanLink.href = buatUrlPesan(info);

    const disableNav = cocok.length <= 1;
    if (lbPrev) lbPrev.disabled = disableNav;
    if (lbNext) lbNext.disabled = disableNav;

    perbaruiTombolFavoritUI();
  }

  function bukaLightboxDariEl(el) {
    const cocok = getItemCocok();
    const idx = cocok.indexOf(el);
    indexLightbox = idx >= 0 ? idx : 0;
    renderLightbox();
    bsModal?.show();
  }

  lbPrev?.addEventListener("click", () => {
    indexLightbox -= 1;
    renderLightbox();
  });

  lbNext?.addEventListener("click", () => {
    indexLightbox += 1;
    renderLightbox();
  });

  lbFavBtn?.addEventListener("click", () => {
    const cocok = getItemCocok();
    const el = cocok[indexLightbox];
    if (el) toggleFavorit(el.dataset.id);
  });

  // Navigasi keyboard di dalam lightbox
  document.addEventListener("keydown", (e) => {
    if (!lightboxEl || !lightboxEl.classList.contains("show")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      indexLightbox -= 1;
      renderLightbox();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      indexLightbox += 1;
      renderLightbox();
    }
  });

  // Pasang interaksi pada setiap kartu galeri
  semuaItem.forEach((el) => {
    const wrap = el.querySelector(".gallery-img-wrap");
    const favBtn = el.querySelector(".gallery-fav-btn");

    wrap?.addEventListener("click", () => bukaLightboxDariEl(el));
    wrap?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        bukaLightboxDariEl(el);
      }
    });

    favBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorit(el.dataset.id);
    });
  });

  /* ---------------- Mode Grid / Slideshow ---------------- */
  function hentikanTimerSlide() {
    if (timerSlide) {
      clearInterval(timerSlide);
      timerSlide = null;
    }
  }

  function mulaiTimerSlide() {
    hentikanTimerSlide();
    if (!sedangPutar || modeAktif !== "slideshow") return;
    timerSlide = setInterval(() => {
      const cocok = getItemCocok();
      if (cocok.length <= 1) return;
      indexSlide = (indexSlide + 1) % cocok.length;
      renderSlide();
    }, 4000);
  }

  function perbaruiTombolPlay() {
    if (!slideTogglePlay) return;
    slideTogglePlay.setAttribute("aria-pressed", sedangPutar ? "true" : "false");
    slideTogglePlay.innerHTML = sedangPutar
      ? '<i class="bi bi-pause-fill" aria-hidden="true"></i> Jeda'
      : '<i class="bi bi-play-fill" aria-hidden="true"></i> Putar';
  }

  function renderSlide() {
    if (!slideshowWrap) return;
    const cocok = getItemCocok();
    if (cocok.length === 0) {
      slideshowWrap.classList.add("d-none");
      return;
    }
    if (modeAktif === "slideshow") {
      slideshowWrap.classList.remove("d-none");
    }

    if (indexSlide < 0) indexSlide = cocok.length - 1;
    if (indexSlide >= cocok.length) indexSlide = 0;

    const info = getInfoItem(cocok[indexSlide]);
    if (slideImg) {
      slideImg.src = info.src;
      slideImg.alt = info.alt;
    }
    if (slideJudul) slideJudul.textContent = info.judul;
    if (slideDesc) slideDesc.textContent = info.deskripsi;
    if (slideBadge) slideBadge.textContent = info.badge;
    if (slideCounter) slideCounter.textContent = `${indexSlide + 1} / ${cocok.length}`;
    if (slidePesanLink) slidePesanLink.href = buatUrlPesan(info);
  }

  function aturModeTampilan(mode) {
    modeAktif = mode;
    const isSlide = mode === "slideshow";

    btnModeGrid?.classList.toggle("is-active", !isSlide);
    btnModeGrid?.setAttribute("aria-pressed", !isSlide ? "true" : "false");
    btnModeSlide?.classList.toggle("is-active", isSlide);
    btnModeSlide?.setAttribute("aria-pressed", isSlide ? "true" : "false");

    gridGaleri.classList.toggle("d-none", isSlide);
    slideshowWrap?.classList.toggle("d-none", !isSlide || getItemCocok().length === 0);

    if (tombolMuatLebih) {
      const perluTombol = !isSlide && kategoriAktif === "semua" && getItemCocok().length > BATAS_AWAL;
      tombolMuatLebih.classList.toggle("d-none", !perluTombol);
    }

    if (isSlide) {
      renderSlide();
      mulaiTimerSlide();
    } else {
      hentikanTimerSlide();
    }
  }

  btnModeGrid?.addEventListener("click", () => aturModeTampilan("grid"));
  btnModeSlide?.addEventListener("click", () => aturModeTampilan("slideshow"));

  slidePrev?.addEventListener("click", () => {
    indexSlide -= 1;
    renderSlide();
    mulaiTimerSlide();
  });

  slideNext?.addEventListener("click", () => {
    indexSlide += 1;
    renderSlide();
    mulaiTimerSlide();
  });

  slideTogglePlay?.addEventListener("click", () => {
    sedangPutar = !sedangPutar;
    perbaruiTombolPlay();
    if (sedangPutar) mulaiTimerSlide();
    else hentikanTimerSlide();
  });

  // Inisialisasi awal
  perbaruiTombolFavoritUI();
  perbaruiTombolPlay();
  terapkanFilter();
});
