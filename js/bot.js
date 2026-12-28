document.addEventListener("DOMContentLoaded", () => {
  const daftarFaq = [
    ["Jam buka dapur?", "Buka Senin – Sabtu pukul 07.30 – 18.00 WIB. Minggu khusus Pre-Order acara."],
    ["Lokasi & pengiriman?", "Dapur di Gunung Anyar, Surabaya Timur. Bisa ambil langsung, kurir instan, atau ShopeeFood: Cemal-Cemil-Chika."],
    ["Minimal order?", "Harian disarankan H-3 (min. 5 pcs/item). Acara besar min. 20 box dan pesan H-7."],
    ["Menu andalan?", "Siomay Ayam, Cireng Isi, Sempol, Martabak Mie, Pastel, Risol Ragout, dan Donat (matang & frozen)."],
    ["Cara pesan?", "Isi formulir di halaman Pesan atau hubungi Admin WA (+62 812-3456-7890)."]
  ];

  // Tombol melayang di pojok kanan bawah
  const tombolBuka = document.createElement("button");
  tombolBuka.type = "button";
  tombolBuka.className = "btn-chika-primary shadow";
  tombolBuka.textContent = "Tanya Chika Bot";
  tombolBuka.style.cssText = "position:fixed; bottom:20px; right:20px; z-index:1040;";

  // Kotak popup chat
  const kotak = document.createElement("aside");
  kotak.className = "d-none shadow";
  kotak.style.cssText =
    "position:fixed; bottom:76px; right:20px; width:min(330px,calc(100vw - 40px)); " +
    "background:var(--surface); color:var(--text-main); border:1px solid var(--border-soft); " +
    "border-radius:var(--radius); z-index:1040; overflow:hidden;";

  kotak.innerHTML = `
    <div class="d-flex justify-content-between align-items-center px-3 py-2"
         style="background:var(--surface-alt); border-bottom:1px solid var(--border-soft);">
      <strong>Asisten Dapur Chika</strong>
      <button type="button" id="tutupBot" class="btn-chika-outline py-1 px-2">Tutup</button>
    </div>
    <div id="chatBody" class="p-3 d-flex flex-column gap-2" style="max-height:220px; overflow-y:auto;"></div>
    <div id="chatTombol" class="p-2 d-flex flex-wrap gap-1" style="border-top:1px solid var(--border-soft);"></div>
  `;

  document.body.append(tombolBuka, kotak);

  const chatBody = kotak.querySelector("#chatBody");
  const chatTombol = kotak.querySelector("#chatTombol");

  // gelembung *
  function tambahBubble(teks, dariUser) {
    const bubble = document.createElement("div");
    bubble.textContent = teks;
    bubble.className = "px-3 py-2 small";
    bubble.style.cssText =
      `border-radius:10px; max-width:88%; align-self:${dariUser ? "flex-end" : "flex-start"}; ` +
      `background:${dariUser ? "var(--primary-soft)" : "var(--surface-alt)"}; ` +
      `border:1px solid ${dariUser ? "var(--primary)" : "var(--border-soft)"};`;
    chatBody.appendChild(bubble);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  tambahBubble("Halo! Pilih pertanyaan di bawah ini ya:", false);

  // Generate tombol pertanyaan terkunci
  daftarFaq.forEach(([tanya, jawab]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-chika-outline py-1 px-2";
    btn.style.fontSize = "0.78rem";
    btn.textContent = tanya;
    btn.addEventListener("click", () => {
      tambahBubble(tanya, true);
      tambahBubble(jawab, false);
    });
    chatTombol.appendChild(btn);
  });

  // 5. Buka / tutup kotak chat
  const toggleBot = () => kotak.classList.toggle("d-none");
  tombolBuka.addEventListener("click", toggleBot);
  kotak.querySelector("#tutupBot").addEventListener("click", toggleBot);
});