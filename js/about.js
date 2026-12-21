document.addEventListener("DOMContentLoaded", () => {
  // Take section
  const sections = Array.from(document.querySelectorAll("#konten-utama > section"));
  if (sections.length === 0) return;

  let activeIndex = 0;
  let isArrowScrolling = false;
  let scrollTimeout = null;

  // Pasang class dasar untuk transisi CSS
  sections.forEach((sec) => sec.classList.add("spotlight-section"));

  // Fungsi untuk mengaktifkan 1 section dan nge-blur section lainnya *
  function setActiveSection(index) {
    if (index < 0 || index >= sections.length) return;
    activeIndex = index;

    sections.forEach((sec, i) => {
      const isAktif = i === activeIndex;
      sec.classList.toggle("is-spotlight-active", isAktif);
      sec.classList.toggle("is-spotlight-blur", !isAktif);
      sec.setAttribute("aria-current", isAktif ? "true" : "false");
    });
  }

  // Auto-Aim saat Scroll (mendeteksi section yang melewati titik tengah layar)
  function deteksiSectionSaatScroll() {
    if (isArrowScrolling) return;

    const titikTengahLayar = window.innerHeight * 0.45;
    let indexTerbaik = activeIndex;
    let jarakTerdekat = Infinity;

    sections.forEach((sec, i) => {
      const rect = sec.getBoundingClientRect();

      // Jika titik tengah layar berada di dalam area section ini, langsung pilih
      if (rect.top <= titikTengahLayar && rect.bottom >= titikTengahLayar) {
        indexTerbaik = i;
        jarakTerdekat = 0;
      } else if (jarakTerdekat > 0) {
        const tengahSection = (rect.top + rect.bottom) / 2;
        const jarak = Math.abs(tengahSection - titikTengahLayar);
        if (jarak < jarakTerdekat) {
          jarakTerdekat = jarak;
          indexTerbaik = i;
        }
      }
    });

    if (indexTerbaik !== activeIndex) {
      setActiveSection(indexTerbaik);
    }
  }

  // Pakai requestAnimationFrame
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        deteksiSectionSaatScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Auto-Aim saat Mouse diarahkan atau diklik ke suatu section
  sections.forEach((sec, i) => {
    sec.addEventListener("mouseenter", () => {
      if (!isArrowScrolling) {
        setActiveSection(i);
      }
    });

    sec.addEventListener("click", () => {
      setActiveSection(i);
    });
  });

  // Navigasi Keyboard (ArrowUp / ArrowDown) + Smooth Scroll
  window.addEventListener("keydown", (e) => {
    const tagAktif = document.activeElement?.tagName;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(tagAktif)) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const arah = e.key === "ArrowDown" ? 1 : -1;
      const targetIndex = Math.max(0, Math.min(sections.length - 1, activeIndex + arah));

      isArrowScrolling = true;
      setActiveSection(targetIndex);

      sections[targetIndex].scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isArrowScrolling = false;
      }, 650);
    }
  });

  // Aktifkan section pertama saat halaman baru dibuka
  setActiveSection(0);
});