document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#formKontak");
  const inputPesan = document.getElementById("isiPesan");
  const bantuanPesan = document.getElementById("bantuanPesan");
  const inputWa = document.getElementById("kontakBalasan");

  function setError(input, idErr, teks) {
    const elErr = document.querySelector(idErr);
    if (elErr) elErr.textContent = teks;
    if (input) {
      input.setAttribute("aria-invalid", teks ? "true" : "false");
      input.classList.toggle("is-invalid", Boolean(teks));
    }
  }

  if (inputPesan && bantuanPesan) {
    inputPesan.addEventListener("input", () => {
      const panjang = inputPesan.value.trim().length;
      bantuanPesan.classList.remove("chika-muted", "text-danger", "text-success");

      if (panjang === 0) {
        bantuanPesan.textContent = "Minimal 10 karakter agar Admin mudah memahami kebutuhan Anda.";
        bantuanPesan.classList.add("chika-muted");
      } else if (panjang < 10) {
        bantuanPesan.textContent = `${panjang}/10 karakter — kurang ${10 - panjang} karakter lagi.`;
        bantuanPesan.classList.add("text-danger");
      } else {
        bantuanPesan.textContent = `${panjang} karakter — pesan siap dikirim!`;
        bantuanPesan.classList.add("text-success");
      }
    });
  }

  if (inputWa) {
    const infoWa = document.createElement("div");
    infoWa.className = "form-text chika-muted";
    infoWa.textContent = "Format: awali 08 (10–14 digit angka).";
    inputWa.insertAdjacentElement("afterend", infoWa);

    inputWa.addEventListener("input", () => {
      const nilai = inputWa.value.trim();
      const valid = /^08[0-9]{8,12}$/.test(nilai);
      infoWa.classList.remove("chika-muted", "text-danger", "text-success");

      if (nilai === "") {
        infoWa.textContent = "Format: awali 08 (10–14 digit angka).";
        infoWa.classList.add("chika-muted");
      } else if (valid) {
        infoWa.textContent = "Nomor WhatsApp valid.";
        infoWa.classList.add("text-success");
      } else {
        infoWa.textContent = "Harus diawali 08 dan terdiri dari 10–14 digit angka.";
        infoWa.classList.add("text-danger");
      }
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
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
      cek((data.pesan || "").trim().length < 10, inputPesan, "#errPesan", "Pesan minimal 10 karakter.");

      if (fokusAwal) {
        fokusAwal.focus();
        return;
      }

      localStorage.setItem("pesananTerakhir", JSON.stringify({
        asal: "kontak",
        nama: data.nama.trim(),
        whatsapp: data.whatsapp.trim(),
        topik: data.topik,
        pesan: data.pesan.trim(),
      }));

      window.location.href = "terima-kasih.html";
    });
  }
});