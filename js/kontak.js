document.addEventListener("DOMContentLoaded", () => {
  const inputPesan = document.getElementById("isiPesan");
  const bantuanPesan = document.getElementById("bantuanPesan");
  const inputWa = document.getElementById("kontakBalasan");

  // live counter *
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

  // Validasi wa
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
});