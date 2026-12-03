/* ==========================================================================
   ASISTEN AI BEUSARE — Floating Chat Widget (Powered by /api/beusare-ai)
   Works across index.html, tulisan.html, and any page on beusare.org
   ========================================================================== */
(function () {
  if (window.__BEUSARE_AI_WIDGET_INIT__) return;
  window.__BEUSARE_AI_WIDGET_INIT__ = true;

  const QUICK_PROMPTS = [
    "Apa itu Beusare?",
    "Cara gabung simpul gerakan?",
    "Ajukan event & solusi daerah",
    "Info Beusare Global Class"
  ];

  const WELCOME_TEXT =
    "Saleum! Saya **Asisten AI Beusare**. Tanyakan apa saja tentang **beusare.org**, cara gabung **simpul gerakan**, usulan event di **Suara 23 Daerah**, **Beusare Global Class**, atau kirim naskah ke **Ruang Beusare**!";

  // Smart local fallback when opened offline (file://) or while AI Gateway initializes
  function getLocalFallbackReply(query) {
    const q = query.toLowerCase();

    if (
      q.includes("global class") ||
      q.includes("bgc") ||
      q.includes("inggris") ||
      q.includes("english") ||
      q.includes("fgd") ||
      q.includes("beasiswa") ||
      q.includes("batch")
    ) {
      return (
        "**Beusare Global Class — Batch 1** adalah program intensif 1 bulan **100% GRATIS** untuk 30 pemuda/i Aceh (usia 15–25 tahun) dari 23 kab/kota via Zoom Premium.\n\n" +
        "- **Materi:** 8x kelas praktik speaking (2 tutor Kampung Inggris Pare) + 4x Global Sharing bersama mahasiswa Indonesia di luar negeri + E-Sertifikat resmi.\n" +
        "- **Syarat:** Follow @beusare_org, komentar & tag 5 teman, share ke 3 grup WA, lalu isi form (login Gmail untuk upload bukti).\n" +
        "- **Batas Daftar:** 17 Desember 2026 (23.59 WIB) di https://forms.gle/jn5SShsekhTY79Jr7\n" +
        "- **Linimasa:** 18 Des (Admin) · 20 Des (FGD Speaking ±5–7 menit) · 23 Des (Pengumuman 30 peserta) · 25 Des (TM)."
      );
    }

    if (
      q.includes("event") ||
      q.includes("persoalan") ||
      q.includes("masalah") ||
      q.includes("solusi") ||
      q.includes("aspirasi") ||
      q.includes("usulan") ||
      q.includes("23 daerah") ||
      q.includes("suara 23")
    ) {
      return (
        "Kamu bisa langsung mengajukan usulan event, persoalan nyata daerah, sekaligus ide solusinya lewat halaman **Suara 23 Daerah** di aspirasi.html!\n\n" +
        "- **Pilih Daerahmu:** Tersedia seluruh 23 kabupaten/kota di Aceh.\n" +
        "- **3 Jenis Masukan:** Usulan Event Daerah, Persoalan & Solusi, atau Kolaborasi Komunitas.\n" +
        "- **Privasi Aman:** Usulan & solusi tampil di Papan Aspirasi publik, sementara kontak WA/emailmu disimpan privat untuk tindak lanjut tim Beusare."
      );
    }

    if (
      q.includes("tulisan") ||
      q.includes("nulis") ||
      q.includes("menulis") ||
      q.includes("ruang beusare") ||
      q.includes("artikel") ||
      q.includes("esai") ||
      q.includes("opini") ||
      q.includes("naskah")
    ) {
      return (
        "**Ruang Beusare** adalah sudut tulisan terbuka bagi warga & pemuda Aceh di tulisan.html.\n\n" +
        "- **Kategori:** Opini & Gagasan, Pendidikan, Budaya & Sejarah, dan Cerita Daerah.\n" +
        "- **Syarat Singkat:** Tema seputar Aceh, panjang 400–1.500 kata, karya orisinal, sertakan nama penulis, asal kab/kota, dan bio 1–2 kalimat.\n" +
        "- **Cara Kirim:** Kirim ke email halo@beusare.org atau WhatsApp Redaksi +62 852-9776-6778 (hak cipta 100% milik penulis)."
      );
    }

    if (
      q.includes("simpul") ||
      q.includes("gabung") ||
      q.includes("join") ||
      q.includes("relawan") ||
      q.includes("kolaborasi") ||
      q.includes("daftar") ||
      q.includes("wilayah") ||
      q.includes("kabupaten")
    ) {
      return (
        "Untuk bergabung ke **simpul gerakan Beusare** (terbuka bagi seluruh 23 kabupaten/kota di Aceh maupun diaspora):\n\n" +
        "- **Struktur Simpul:** Tingkat Provinsi Aceh, Tingkat Kabupaten/Kota, hingga Tingkat Kecamatan/Komunitas.\n" +
        "- **Pilihan Peran:** Relawan Lapangan, Kolaborator Komunitas, Kontributor Gagasan/Pengajar, atau Mitra Program.\n" +
        "- **Cara Daftar:** Isi Formulir Gabung & Kolaborasi di bagian #gabung pada halaman utama beusare.org (pilih kab/kota, pilar, dan peran), nanti tim simpul wilayah akan menghubungi kamu. Bisa juga koordinasi via halo@beusare.org atau WA +62 852-9776-6778."
      );
    }

    if (
      q.includes("pilar") ||
      q.includes("program") ||
      q.includes("kegiatan") ||
      q.includes("fokus")
    ) {
      return (
        "Beusare bergerak lewat **5 Pilar Program**:\n\n" +
        "- **Beusare Peduli:** Aksi sosial & kemanusiaan berbasis kebutuhan warga.\n" +
        "- **Beusare Cerdas:** Pendidikan, literasi & kapasitas pemuda (termasuk Beusare Global Class).\n" +
        "- **Beusare Berdaya:** Pelatihan UMKM, keterampilan & ekonomi kreatif.\n" +
        "- **Beusare Sinergi:** Rembuk gagasan, riset & sudut tulisan Ruang Beusare.\n" +
        "- **Beusare Lestari:** Pelestarian lingkungan & alam Aceh."
      );
    }

    if (
      q.includes("kontak") ||
      q.includes("wa") ||
      q.includes("whatsapp") ||
      q.includes("email") ||
      q.includes("instagram") ||
      q.includes("ig") ||
      q.includes("admin")
    ) {
      return (
        "Kamu bisa menghubungi tim resmi **beusare.org** lewat:\n\n" +
        "- **Email:** halo@beusare.org\n" +
        "- **Instagram:** @beusare_org (https://www.instagram.com/beusare_org/)\n" +
        "- **WhatsApp Admin/Redaksi:** +62 852-9776-6778 (https://wa.me/6285297766778)"
      );
    }

    if (
      q.includes("apa itu") ||
      q.includes("tentang") ||
      q.includes("beusare") ||
      q.includes("arti") ||
      q.includes("makna") ||
      q.includes("nilai") ||
      q.includes("visi")
    ) {
      return (
        "**beusare.org** adalah gerakan kolektif masyarakat Aceh yang independen, non-partisan, dan terbuka. Dalam bahasa Aceh, *beusare* berarti **bersama-sama, serempak, dan setara**.\n\n" +
        "Semboyan kami **\"Dari Kita, Oleh Kita, Untuk Aceh\"** dengan 5 nilai dasar: Kebersamaan (*Meusapat*), Kemandirian, Integritas, Kepedulian, dan Keberlanjutan. Kamu mau tahu soal **simpul gerakan**, **Global Class Batch 1**, atau **Ruang Beusare**?"
      );
    }

    return (
      "Terima kasih sudah bertanya! Saya bisa membantu menjawab seputar:\n\n" +
      "- **Apa itu Beusare** & 5 Pilar Program\n" +
      "- **Cara gabung simpul gerakan** di 23 kab/kota Aceh (#gabung)\n" +
      "- **Beusare Global Class Batch 1** (100% gratis, daftar di https://forms.gle/jn5SShsekhTY79Jr7)\n" +
      "- **Ruang Beusare** untuk kirim tulisan tentang Aceh (tulisan.html)\n\n" +
      "Untuk koordinasi khusus, hubungi halo@beusare.org atau WA +62 852-9776-6778."
    );
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMessageHtml(text) {
    let html = escapeHtml(text);

    // Bold **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic *text*
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    // External URLs
    html = html.replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    // Email halo@beusare.org
    html = html.replace(
      /\b(halo@beusare\.org)\b/g,
      '<a href="mailto:$1">$1</a>'
    );

    // Local links
    html = html.replace(
      /\b(tulisan\.html|aspirasi\.html)\b/g,
      '<a href="$1">$1</a>'
    );
    html = html.replace(
      /(^|\s)(#gabung|#global-class|#ruang-beusare|#suara-daerah)\b/g,
      function (_, pre, hash) {
        const isSubPage =
          window.location.pathname.endsWith("tulisan.html") ||
          window.location.pathname.endsWith("aspirasi.html");
        const target = isSubPage ? "index.html" + hash : hash;
        return pre + '<a href="' + target + '">' + hash + "</a>";
      }
    );

    // Convert lines into paragraphs & clean list items
    const lines = html.split(/\r?\n/);
    const out = [];
    let inList = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        continue;
      }
      if (/^([-•*])\s+/.test(line)) {
        if (!inList) {
          out.push('<ul class="bai-list">');
          inList = true;
        }
        out.push("<li>" + line.replace(/^([-•*])\s+/, "") + "</li>");
      } else {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        out.push("<p>" + line + "</p>");
      }
    }
    if (inList) out.push("</ul>");

    return out.join("");
  }

  function injectStyles() {
    if (document.getElementById("beusare-ai-styles")) return;
    const style = document.createElement("style");
    style.id = "beusare-ai-styles";
    style.textContent = `
.bai-launcher {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 950;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #152F4B 0%, #0E2136 100%);
  color: #FFFFFF;
  border: 1.5px solid rgba(217, 162, 67, 0.65);
  border-radius: 999px;
  padding: 8px 18px 8px 9px;
  font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
  font-size: 0.88rem;
  font-weight: 700;
  box-shadow: 0 14px 34px rgba(14, 33, 54, 0.28);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.bai-launcher:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 40px rgba(14, 33, 54, 0.36);
  border-color: #D9A243;
}

.bai-launcher.is-hidden {
  opacity: 0;
  pointer-events: none;
  transform: translateY(10px) scale(0.95);
}

.bai-launcher-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(217,162,67,0.35), rgba(27,122,84,0.28));
  border: 1.5px solid #D9A243;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.bai-launcher-avatar img {
  width: 34px;
  height: 34px;
  object-fit: contain;
  object-position: top center;
}

.bai-launcher-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34D399;
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.25);
  flex-shrink: 0;
}

.bai-panel {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 960;
  width: 390px;
  max-width: calc(100vw - 24px);
  height: 560px;
  max-height: calc(100vh - 36px);
  background: #FFFFFF;
  border: 1px solid #D9E2EC;
  border-radius: 20px;
  box-shadow: 0 24px 64px rgba(14, 33, 54, 0.26);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  transform: translateY(16px) scale(0.97);
  transition: opacity 0.2s ease, transform 0.2s ease;
  font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
}

.bai-panel.is-open {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0) scale(1);
}

.bai-header {
  background: linear-gradient(135deg, #0E2136 0%, #152F4B 62%, #144838 100%);
  color: #FFFFFF;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 2px solid #D9A243;
}

.bai-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.bai-header-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  border: 1.5px solid rgba(217, 162, 67, 0.75);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bai-header-avatar img {
  width: 36px;
  height: 36px;
  object-fit: contain;
  object-position: top center;
}

.bai-header-title {
  font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
  font-size: 0.96rem;
  font-weight: 800;
  line-height: 1.2;
}

.bai-header-sub {
  font-size: 0.73rem;
  color: rgba(255, 255, 255, 0.78);
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.bai-header-sub::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34D399;
  display: inline-block;
}

.bai-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.bai-icon-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.88);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.bai-icon-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #FFFFFF;
}

.bai-messages {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 16px;
  background: #F5F7FA;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bai-msg {
  max-width: 88%;
  padding: 11px 14px;
  border-radius: 14px;
  font-size: 0.87rem;
  line-height: 1.56;
  word-wrap: break-word;
}

.bai-msg p {
  margin: 0 0 8px;
}

.bai-msg p:last-child {
  margin-bottom: 0;
}

.bai-msg .bai-list {
  margin: 4px 0 8px 16px;
  padding: 0;
}

.bai-msg .bai-list:last-child {
  margin-bottom: 0;
}

.bai-msg .bai-list li {
  margin-bottom: 4px;
}

.bai-msg--bot {
  align-self: flex-start;
  background: #FFFFFF;
  color: #152F4B;
  border: 1px solid #D9E2EC;
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(21, 47, 75, 0.04);
}

.bai-msg--bot a {
  color: #1B7A54;
  font-weight: 700;
  text-decoration: underline;
  word-break: break-word;
}

.bai-msg--user {
  align-self: flex-end;
  background: #152F4B;
  color: #FFFFFF;
  border-bottom-right-radius: 4px;
}

.bai-typing {
  align-self: flex-start;
  background: #FFFFFF;
  border: 1px solid #D9E2EC;
  border-radius: 14px;
  border-bottom-left-radius: 4px;
  padding: 10px 14px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.8rem;
  color: #4A6078;
}

.bai-typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #1B7A54;
  animation: baiPulse 1.2s infinite ease-in-out;
}

.bai-typing span:nth-child(2) { animation-delay: 0.2s; }
.bai-typing span:nth-child(3) { animation-delay: 0.4s; }

@keyframes baiPulse {
  0%, 80%, 100% { opacity: 0.25; transform: scale(0.85); }
  40% { opacity: 1; transform: scale(1.1); }
}

.bai-quick-wrap {
  padding: 8px 14px 4px;
  background: #FFFFFF;
  border-top: 1px solid #EDF2F7;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.bai-quick-btn {
  background: #F5F7FA;
  border: 1px solid #D9E2EC;
  border-radius: 999px;
  padding: 5px 11px;
  font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
  font-size: 0.74rem;
  font-weight: 700;
  color: #152F4B;
  cursor: pointer;
  transition: all 0.15s ease;
}

.bai-quick-btn:hover {
  background: #1B7A54;
  border-color: #1B7A54;
  color: #FFFFFF;
}

.bai-form {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px 12px;
  background: #FFFFFF;
}

.bai-input {
  flex: 1 1 auto;
  min-width: 0;
  border: 1.5px solid #D9E2EC;
  border-radius: 10px;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 0.88rem;
  color: #152F4B;
  outline: none;
  transition: border-color 0.15s ease;
}

.bai-input:focus {
  border-color: #1B7A54;
}

.bai-send {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: none;
  background: #1B7A54;
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.bai-send:hover:not(:disabled) {
  background: #146042;
  transform: translateY(-1px);
}

.bai-send:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.bai-foot-note {
  font-size: 0.68rem;
  text-align: center;
  color: #6B7F95;
  padding: 0 12px 8px;
  background: #FFFFFF;
}

@media (max-width: 520px) {
  .bai-launcher {
    right: 14px;
    bottom: 14px;
    padding: 7px 14px 7px 7px;
    font-size: 0.82rem;
  }
  .bai-panel {
    right: 12px;
    bottom: 12px;
    height: min(540px, calc(100vh - 24px));
  }
}
`;
    document.head.appendChild(style);
  }

  function buildWidget() {
    injectStyles();

    const launcher = document.createElement("button");
    launcher.type = "button";
    launcher.className = "bai-launcher";
    launcher.id = "beusareAiLauncher";
    launcher.setAttribute("aria-label", "Buka Asisten AI Beusare");
    launcher.innerHTML =
      '<span class="bai-launcher-avatar"><img src="assets/mascots/po-meurah.png" alt="Po Meurah"></span>' +
      '<span>Tanya AI Beusare</span>' +
      '<span class="bai-launcher-dot" aria-hidden="true"></span>';

    const panel = document.createElement("section");
    panel.className = "bai-panel";
    panel.id = "beusareAiPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Asisten AI Beusare");
    panel.innerHTML =
      '<div class="bai-header">' +
      '  <div class="bai-header-left">' +
      '    <span class="bai-header-avatar"><img src="assets/mascots/po-meurah.png" alt="Po Meurah"></span>' +
      '    <div>' +
      '      <div class="bai-header-title">Asisten AI Beusare</div>' +
      '      <div class="bai-header-sub">Aktif &middot; Siap Membantu</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="bai-header-actions">' +
      '    <button type="button" class="bai-icon-btn" id="baiResetBtn" title="Mulai ulang chat" aria-label="Mulai ulang chat">&#8635;</button>' +
      '    <button type="button" class="bai-icon-btn" id="baiCloseBtn" title="Tutup" aria-label="Tutup chat">&times;</button>' +
      '  </div>' +
      '</div>' +
      '<div class="bai-messages" id="baiMessages" aria-live="polite"></div>' +
      '<div class="bai-quick-wrap" id="baiQuickWrap"></div>' +
      '<form class="bai-form" id="baiForm">' +
      '  <input type="text" class="bai-input" id="baiInput" placeholder="Tulis pertanyaanmu tentang Beusare..." maxlength="600" autocomplete="off" required>' +
      '  <button type="submit" class="bai-send" id="baiSendBtn" aria-label="Kirim pertanyaan">' +
      '    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>' +
      '  </button>' +
      '</form>' +
      '<div class="bai-foot-note">Didukung Gemini AI &middot; Info resmi beusare.org</div>';

    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    const messagesEl = document.getElementById("baiMessages");
    const quickWrap = document.getElementById("baiQuickWrap");
    const form = document.getElementById("baiForm");
    const input = document.getElementById("baiInput");
    const sendBtn = document.getElementById("baiSendBtn");
    const closeBtn = document.getElementById("baiCloseBtn");
    const resetBtn = document.getElementById("baiResetBtn");

    let history = [];
    let isBusy = false;

    function scrollBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function appendMessage(role, text) {
      const div = document.createElement("div");
      div.className = "bai-msg " + (role === "user" ? "bai-msg--user" : "bai-msg--bot");
      if (role === "user") {
        div.textContent = text;
      } else {
        div.innerHTML = formatMessageHtml(text);
      }
      messagesEl.appendChild(div);
      scrollBottom();
    }

    function renderQuickPrompts() {
      quickWrap.innerHTML = QUICK_PROMPTS.map(
        (prompt) =>
          '<button type="button" class="bai-quick-btn" data-prompt="' +
          escapeHtml(prompt) +
          '">' +
          escapeHtml(prompt) +
          "</button>"
      ).join("");

      quickWrap.querySelectorAll("[data-prompt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sendQuestion(btn.dataset.prompt);
        });
      });
    }

    function resetChat() {
      history = [];
      messagesEl.innerHTML = "";
      appendMessage("model", WELCOME_TEXT);
      quickWrap.style.display = "flex";
    }

    function openPanel() {
      panel.classList.add("is-open");
      launcher.classList.add("is-hidden");
      setTimeout(() => input.focus(), 160);
    }

    function closePanel() {
      panel.classList.remove("is-open");
      launcher.classList.remove("is-hidden");
    }

    async function sendQuestion(questionText) {
      const clean = String(questionText || "").trim();
      if (!clean || isBusy) return;

      isBusy = true;
      sendBtn.disabled = true;
      input.value = "";
      appendMessage("user", clean);

      const typing = document.createElement("div");
      typing.className = "bai-typing";
      typing.innerHTML = "<span></span><span></span><span></span>";
      messagesEl.appendChild(typing);
      scrollBottom();

      let replyText = "";

      try {
        if (window.location.protocol === "file:") {
          await new Promise((r) => setTimeout(r, 320));
          replyText = getLocalFallbackReply(clean);
        } else {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 18000);
          const res = await fetch("/api/beusare-ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: clean,
              history: history.slice(-6)
            }),
            signal: controller.signal
          });
          clearTimeout(timeoutId);

          if (res.status === 429) {
            replyText =
              "Sebentar ya, terlalu banyak pertanyaan dalam 1 menit. Tunggu sekitar 30 detik lalu coba lagi, atau hubungi WA +62 852-9776-6778.";
          } else if (res.ok) {
            const data = await res.json();
            replyText =
              data && typeof data.reply === "string" && data.reply.trim()
                ? data.reply.trim()
                : getLocalFallbackReply(clean);
          } else {
            replyText = getLocalFallbackReply(clean);
          }
        }
      } catch {
        replyText = getLocalFallbackReply(clean);
      } finally {
        typing.remove();
        appendMessage("model", replyText);
        history.push({ role: "user", text: clean });
        history.push({ role: "model", text: replyText });
        if (history.length > 10) history = history.slice(-10);
        isBusy = false;
        sendBtn.disabled = false;
        input.focus();
      }
    }

    launcher.addEventListener("click", openPanel);
    closeBtn.addEventListener("click", closePanel);
    resetBtn.addEventListener("click", resetChat);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendQuestion(input.value);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panel.classList.contains("is-open")) {
        closePanel();
      }
    });

    // Optional trigger: any button with [data-open-beusare-ai] opens chat
    document.querySelectorAll("[data-open-beusare-ai]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openPanel();
      });
    });

    renderQuickPrompts();
    resetChat();

    // Support URL preview param ?open_ai=1 for quick testing
    if (new URLSearchParams(window.location.search).get("open_ai") === "1") {
      openPanel();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildWidget);
  } else {
    buildWidget();
  }
})();
