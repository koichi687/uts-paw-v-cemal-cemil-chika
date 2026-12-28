/**
 * Utilitas Bersama Lintas Halaman
 * - Toggle Mode Gelap / Terang Manual (persisten via localStorage)
 * - Tombol "Kembali ke Atas" (floating di kiri bawah agar tidak bentrok dengan Chika Bot)
 */
(function () {
  const KUNCI_TEMA = "chikaTheme";
  const root = document.documentElement;

  function getTemaSistem() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function getTemaAktif() {
    const tersimpan = localStorage.getItem(KUNCI_TEMA);
    if (tersimpan === "dark" || tersimpan === "light") return tersimpan;
    return getTemaSistem();
  }

  function terapkanTema(tema) {
    root.setAttribute("data-theme", tema);
    const tombolList = document.querySelectorAll(".theme-toggle-btn");
    tombolList.forEach((btn) => {
      const modeGelap = tema === "dark";
      btn.setAttribute("aria-pressed", modeGelap ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        modeGelap ? "Beralih ke mode terang" : "Beralih ke mode gelap"
      );
      btn.innerHTML = modeGelap
        ? '<i class="bi bi-sun-fill" aria-hidden="true"></i><span class="d-lg-none">Mode Terang</span>'
        : '<i class="bi bi-moon-stars-fill" aria-hidden="true"></i><span class="d-lg-none">Mode Gelap</span>';
    });
  }

  // Terapkan segera sebelum DOM selesai agar tidak berkedip (flash)
  const temaAwal = localStorage.getItem(KUNCI_TEMA);
  if (temaAwal === "dark" || temaAwal === "light") {
    root.setAttribute("data-theme", temaAwal);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Pasang tombol toggle tema ke dalam navbar jika belum ada
    const navCollapse = document.querySelector("#menuUtama .navbar-nav");
    if (navCollapse && !document.querySelector(".theme-toggle-btn")) {
      const li = document.createElement("li");
      li.className = "nav-item d-flex align-items-center ms-lg-2 mt-2 mt-lg-0";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-toggle-btn";
      btn.addEventListener("click", () => {
        const temaBaru = getTemaAktif() === "dark" ? "light" : "dark";
        localStorage.setItem(KUNCI_TEMA, temaBaru);
        terapkanTema(temaBaru);
      });

      li.appendChild(btn);
      navCollapse.appendChild(li);
    }

    terapkanTema(getTemaAktif());

    // Ikuti perubahan tema sistem bila pengguna belum memilih manual
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        if (!localStorage.getItem(KUNCI_TEMA)) {
          terapkanTema(e.matches ? "dark" : "light");
        }
      });
    }

    // 2. Pasang tombol floating "Kembali ke Atas"
    if (!document.querySelector(".btn-back-to-top")) {
      const btnTop = document.createElement("button");
      btnTop.type = "button";
      btnTop.className = "btn-back-to-top";
      btnTop.setAttribute("aria-label", "Kembali ke atas halaman");
      btnTop.innerHTML = '<i class="bi bi-arrow-up" aria-hidden="true"></i>';

      btnTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      document.body.appendChild(btnTop);

      const perbaruiTombolAtas = () => {
        btnTop.classList.toggle("is-visible", window.scrollY > 360);
      };

      window.addEventListener("scroll", perbaruiTombolAtas, { passive: true });
      perbaruiTombolAtas();
    }
  });
})();
