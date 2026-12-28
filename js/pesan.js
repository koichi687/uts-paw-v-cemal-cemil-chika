const form = document.querySelector("#formPesan");
const tglInput = form.elements.tanggal;
const menuSelect = form.elements.menu;
const jumlahInput = form.elements.jumlah;
const kirimSelect = form.elements.pengiriman;
const alamatInput = form.elements.alamat;
const grupAlamat = document.querySelector("#grupAlamat");
const infoJadwal = document.querySelector("#infoJadwal");

// Kunci tanggal minimal hari ini
const now = new Date();
const minTanggal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
tglInput.min = minTanggal;

function setError(input, idErr, teks) {
  const elErr = document.querySelector(idErr);
  elErr.textContent = teks;
  input.setAttribute("aria-invalid", teks ? "true" : "false");
  input.classList.toggle("is-invalid", Boolean(teks));
}

function aturAlamat() {
  const pakaiKurir = kirimSelect.value.includes("Kurir");
  grupAlamat.classList.toggle("d-none", !pakaiKurir);
  if (!pakaiKurir) {
    setError(alamatInput, "#errAlamat", "");
  }
}

function hitungSelisihHari(tglStr) {
  if (!tglStr) return null;
  const [y, m, d] = tglStr.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  return Math.round((target - hariIni) / (1000 * 60 * 60 * 24));
}

function cekInfoJadwal() {
  const selisih = hitungSelisihHari(tglInput.value);
  if (selisih === null || selisih < 0) {
    infoJadwal.textContent = "";
    return;
  }

  const acaraBesar = menuSelect.value === "Paket Snack Box Acara" || Number(jumlahInput.value) >= 20;
  if (acaraBesar && selisih < 7) {
    infoJadwal.textContent = "Pengingat: pesanan acara/jumlah banyak disarankan minimal H-7.";
  } else if (!acaraBesar && selisih < 3) {
    infoJadwal.textContent = "Pengingat: pesanan harian disarankan minimal H-3.";
  } else {
    infoJadwal.textContent = "";
  }
}

kirimSelect.addEventListener("change", aturAlamat);
tglInput.addEventListener("change", cekInfoJadwal);
menuSelect.addEventListener("change", cekInfoJadwal);
jumlahInput.addEventListener("input", cekInfoJadwal);

form.addEventListener("reset", () => {
  setTimeout(() => {
    form.querySelectorAll(".text-danger").forEach((el) => {
      el.textContent = "";
    });
    form.querySelectorAll("[aria-invalid]").forEach((el) => {
      el.setAttribute("aria-invalid", "false");
    });
    form.querySelectorAll(".is-invalid").forEach((el) => {
      el.classList.remove("is-invalid");
    });
    infoJadwal.textContent = "";
    aturAlamat();
  }, 0);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const data = Object.fromEntries(fd);
  const ekstra = fd.getAll("ekstra");
  let fokusAwal = null;

  const cek = (kondisi, input, idErr, teks) => {
    if (kondisi) {
      setError(input, idErr, teks);
      fokusAwal = fokusAwal || input;
    } else {
      setError(input, idErr, "");
    }
  };

  cek((data.nama || "").trim().length < 3, form.elements.nama, "#errNama", "Nama minimal 3 karakter.");
  cek(!/^08[0-9]{8,12}$/.test((data.whatsapp || "").trim()), form.elements.whatsapp, "#errWa", "Nomor WA harus diawali 08 (10-14 digit).");
  cek(!/^\S+@\S+\.\S+$/.test((data.email || "").trim()), form.elements.email, "#errEmail", "Format email belum valid.");
  cek(!data.tanggal || data.tanggal < minTanggal, tglInput, "#errTanggal", "Pilih tanggal hari ini atau setelahnya.");
  cek(!data.menu, menuSelect, "#errMenu", "Pilih menu terlebih dulu.");

  const jumlah = Number(data.jumlah);
  cek(!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 500, jumlahInput, "#errJumlah", "Jumlah harus bilangan bulat 1 sampai 500.");

  const pakaiKurir = (data.pengiriman || "").includes("Kurir");
  cek(pakaiKurir && (data.alamat || "").trim().length < 5, alamatInput, "#errAlamat", "Isi alamat pengantaran untuk kurir instan.");

  if (fokusAwal) {
    fokusAwal.focus();
    return;
  }

  localStorage.setItem("pesananTerakhir", JSON.stringify({
    asal: "pesan",
    nama: data.nama.trim(),
    whatsapp: data.whatsapp.trim(),
    email: data.email.trim(),
    tanggal: data.tanggal,
    menu: data.menu,
    jumlah,
    pengiriman: data.pengiriman,
    kondisi: data.kondisi,
    ekstra,
    alamat: pakaiKurir ? data.alamat.trim() : "",
    catatan: (data.catatan || "").trim(),
  }));

  window.location.href = "terima-kasih.html";
});

// Isi otomatis form dari parameter URL (mis. pesan.html?menu=...&jumlah=...&kondisi=...)
const paramsUrl = new URLSearchParams(window.location.search);
const paramMenu = paramsUrl.get("menu");
if (paramMenu) {
  const opsiCocok = Array.from(menuSelect.options).find(
    (opt) => opt.value.toLowerCase() === paramMenu.trim().toLowerCase()
  );
  if (opsiCocok) {
    menuSelect.value = opsiCocok.value;
  }
}

const paramJumlah = parseInt(paramsUrl.get("jumlah"), 10);
if (!Number.isNaN(paramJumlah) && paramJumlah >= 1 && paramJumlah <= 500) {
  jumlahInput.value = String(paramJumlah);
}

const paramKondisi = paramsUrl.get("kondisi");
if (paramKondisi) {
  const radioCocok = Array.from(form.querySelectorAll('input[name="kondisi"]')).find(
    (r) => r.value.toLowerCase() === paramKondisi.trim().toLowerCase()
  );
  if (radioCocok) radioCocok.checked = true;
}

const paramCatatan = paramsUrl.get("catatan");
if (paramCatatan && form.elements.catatan) {
  form.elements.catatan.value = paramCatatan;
}

aturAlamat();
cekInfoJadwal();