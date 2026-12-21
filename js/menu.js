/**
 * Fitur Pencarian Menu Real-Time (JavaScript & DOM)
 * Halaman: menu.html
 */
document.addEventListener("DOMContentLoaded", () => {
  // Elemen
  const inputCari = document.getElementById("cari-menu");
  const tombolReset = document.getElementById("reset-cari-menu");
  const statusPencarian = document.getElementById("status-pencarian");
  const daftarMenu = document.getElementById("daftar-menu");
  const pesanKosong = document.getElementById("pesan-kosong");
  const kataKunciKosong = document.getElementById("kata-kunci-kosong");
  const tombolTampilkanSemua = document.getElementById("tombol-tampilkan-semua");

  if (!inputCari || !daftarMenu) return;

  // Ambil seluruh pembungkus kolom kartu menu (.col-md-6.col-lg-4) di dalam #daftar-menu
  const itemMenuList = daftarMenu.querySelectorAll(":scope > div");
  const totalMenu = itemMenuList.length;

  // Main function untuk menyaring kartu menu *
  function filterMenu() {
    const kataKunci = inputCari.value.trim().toLowerCase();
    let jumlahCocok = 0;

    itemMenuList.forEach((kolom) => {
      const judul = kolom.querySelector(".menu-card-title")?.textContent.toLowerCase() || "";
      const deskripsi = kolom.querySelector(".menu-card-desc")?.textContent.toLowerCase() || "";
      const label = kolom.querySelector(".card-tag")?.textContent.toLowerCase() || "";

      const cocok =
        kataKunci === "" ||
        judul.includes(kataKunci) ||
        deskripsi.includes(kataKunci) ||
        label.includes(kataKunci);
      kolom.classList.toggle("d-none", !cocok);

      if (cocok) {
        jumlahCocok++;
      }
    });

    // Update status hasil, tombol reset, dan pesan kosong *
    tombolReset.classList.toggle("d-none", kataKunci === "");

    if (kataKunci === "") {
      statusPencarian.textContent = `Menampilkan semua ${totalMenu} menu.`;
      pesanKosong.classList.add("d-none");
    } else if (jumlahCocok === 0) {
      statusPencarian.textContent = `Tidak ada menu yang cocok dengan "${inputCari.value.trim()}".`;
      kataKunciKosong.textContent = inputCari.value.trim();
      pesanKosong.classList.remove("d-none");
    } else {
      statusPencarian.textContent = `Ditemukan ${jumlahCocok} dari ${totalMenu} menu untuk "${inputCari.value.trim()}".`;
      pesanKosong.classList.add("d-none");
    }
  }

  // function to reset pencarian
  function resetPencarian() {
    inputCari.value = "";
    filterMenu();
    inputCari.focus();
  }

  //Event 
  inputCari.addEventListener("input", filterMenu);
  tombolReset?.addEventListener("click", resetPencarian);
  tombolTampilkanSemua?.addEventListener("click", resetPencarian);
});