/* ==========================================================================
   ASISTEN AI BEUSARE — Floating Chat Widget (Powered by /api/beusare-ai)
   Works across index.html, tulisan.html, and any page on beusare.org
   ========================================================================== */
(function () {
  if (window.__BEUSARE_AI_WIDGET_INIT__) return;
  window.__BEUSARE_AI_WIDGET_INIT__ = true;

  const QUICK_PROMPTS = [
    "Apa itu Beusare?",
    "Cara kolaborasi & hubungi tim",
    "Ajukan event & solusi daerah",
    "Info Beusare Global Class"
  ];

  const WELCOME_TEXT =
    "Saleum! Saya **Asisten AI Beusare**. Tanyakan apa saja tentang **beusare.org**, cara **kolaborasi & terhubung** dengan tim, usulan event di **Suara 23 Daerah**, **Beusare Global Class**, atau kirim naskah ke **Ruang Beusare**!";

  // Smart local fallback when opened offline (file://) or if AI Gateway is temporarily busy
  function getLocalFallbackReply(query) {
    const q = query.toLowerCase().trim();

    // 1. Specific Flagship Programs (answer ONLY the specific program asked)
    if (q.includes("turun tangan")) {
      return "**Beusare Turun Tangan** (Pilar Beusare Peduli) adalah gerakan relawan yang hadir langsung membantu masyarakat di lapangan, termasuk saat situasi bencana dan kondisi darurat.";
    }
    if (q.includes("beusare berbagi")) {
      return "**Beusare Berbagi** (Pilar Beusare Peduli) adalah aksi solidaritas kolektif melalui penyaluran bantuan sosial, pangan, dan pemenuhan kebutuhan dasar warga yang membutuhkan.";
    }
    if (q.includes("mengajar")) {
      return "**Beusare Mengajar** (Pilar Beusare Cerdas) berfokus pada pendampingan belajar, kelas pengayaan, dan kegiatan literasi bagi anak-anak serta pelajar di wilayah yang membutuhkan dukungan.";
    }
    if (q.includes("berkarya")) {
      return "**Beusare Berkarya** (Pilar Beusare Berdaya) adalah program pelatihan keterampilan praktis, kewirausahaan, ekonomi kreatif, dan pendampingan pengembangan potensi ekonomi warga serta UMKM lokal.";
    }
    if (q.includes("menanam")) {
      return "**Beusare Menanam** (Pilar Beusare Lestari) adalah gerakan penghijauan, aksi kebersihan lingkungan, pengelolaan ruang hidup, dan pelestarian alam Aceh secara berkelanjutan.";
    }
    if (q.includes("berdiskusi")) {
      return "**Beusare Berdiskusi** (Pilar Beusare Sinergi) adalah ruang rembuk terbuka bagi masyarakat untuk membahas persoalan daerah secara jernih dan merumuskan solusi bersama.";
    }
    if (q.includes("academy")) {
      return "**Beusare Academy** (Pilar Beusare Sinergi) adalah sekolah singkat kepemimpinan, komunikasi publik, manajemen kegiatan, dan pengembangan kapasitas penggerak komunitas.";
    }
    if (q.includes("connect")) {
      return "**Beusare Connect** (Pilar Beusare Sinergi) adalah jaringan kolaborasi relawan, simpul daerah, dan lintas komunitas se-Aceh untuk memperkuat dampak kerja bersama.";
    }

    // 2. Beusare Global Class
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
        "**Beusare Global Class — Batch 1** adalah program perdana Pilar Beusare Cerdas berupa kelas bahasa Inggris aktif & wawasan global **100% GRATIS** untuk 30 pemuda/i Aceh (usia 15–25 tahun) dari 23 kab/kota via Zoom Premium.\n\n" +
        "- **Materi 1 Bulan:** 8x kelas praktik speaking bersama 2 tutor Kampung Inggris Pare + 4x Global Sharing bersama mahasiswa Indonesia di luar negeri + E-Sertifikat resmi.\n" +
        "- **Syarat & Daftar:** Follow @beusare_org, komentar & tag 5 teman di postingan resmi, share ke 3 grup WA, lalu isi form di https://forms.gle/jn5SShsekhTY79Jr7 (login Gmail).\n" +
        "- **Linimasa Des 2026:** Batas daftar 17 Des (23.59 WIB) · 18 Des (Admin) · 20 Des (FGD Speaking ±5–7 menit) · 23 Des (Pengumuman) · 25 Des (TM)."
      );
    }

    // 3. Suara 23 Daerah
    if (
      q.includes("event") ||
      q.includes("persoalan") ||
      q.includes("masalah") ||
      q.includes("solusi") ||
      q.includes("aspirasi") ||
      q.includes("usulan") ||
      q.includes("pengaduan") ||
      q.includes("23 daerah") ||
      q.includes("suara 23")
    ) {
      return (
        "**Suara 23 Daerah** di aspirasi.html adalah ruang bagi warga dari seluruh 23 kabupaten/kota di Aceh untuk mengajukan **Usulan Event Daerah**, **Persoalan & Solusi**, atau **Kolaborasi Komunitas**.\n\n" +
        "- Setiap kiriman ditinjau terlebih dahulu melalui moderasi tim Beusare agar tetap santun dan bebas spam sebelum tayang di Papan Aspirasi.\n" +
        "- Kontak WhatsApp/email pengusul disimpan privat hanya untuk tindak lanjut tim simpul Beusare."
      );
    }

    // 4. Ruang Beusare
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
        "**Ruang Beusare** (tulisan.html) adalah sudut tulisan terbuka bagi warga & pemuda Aceh dalam 4 kategori: *Opini & Gagasan*, *Pendidikan*, *Budaya & Sejarah*, dan *Cerita Daerah*.\n\n" +
        "- **Cara Kirim:** Kamu bisa menulis dan mengirim naskah langsung lewat formulir di tulisan.html (sudah mendukung format Bold, Italic, Subjudul, Kutipan, Justify, dan unggah gambar sampul), atau kirim via email halo@beusare.org / WA +62 852-9776-6778.\n" +
        "- **Kurasi:** Setiap naskah ditinjau tim Redaksi Beusare sebelum diterbitkan, dan hak cipta tetap 100% milik penulis."
      );
    }

    // 5. Guidance / Confusion ("arahan", "bingung", "mulai dari mana")
    if (
      q.includes("arahan") ||
      q.includes("bingung") ||
      q.includes("mulai dari mana") ||
      q.includes("harus gimana") ||
      q.includes("saran") ||
      q.includes("rekomendasi")
    ) {
      return (
        "Supaya paling tepat sasaran, kamu bisa pilih jalur yang paling sesuai dengan tujuanmu saat ini:\n\n" +
        "- **Punya usulan event, masalah, atau solusi di daerahmu:** sampaikan lewat **Suara 23 Daerah** di aspirasi.html.\n" +
        "- **Ingin belajar bahasa Inggris gratis (usia 15–25 tahun):** daftar **Beusare Global Class Batch 1** di #global-class.\n" +
        "- **Suka menulis opini atau cerita tentang Aceh:** kirim naskahmu ke **Ruang Beusare** di tulisan.html.\n" +
        "- **Ingin koordinasi simpul relawan atau kemitraan:** hubungi tim langsung di #kontak (WA +62 852-9776-6778 atau halo@beusare.org).\n\n" +
        "Ceritakan saja fokus atau daerahmu, nanti aku bantu arahkan langkah paling praktisnya."
      );
    }

    // 6. Join / Simpul Wilayah / Kolaborasi
    if (
      q.includes("simpul") ||
      q.includes("gabung") ||
      q.includes("join") ||
      q.includes("relawan") ||
      q.includes("kolaborasi") ||
      q.includes("hubungi") ||
      q.includes("daftar") ||
      q.includes("wilayah") ||
      q.includes("kabupaten")
    ) {
      return (
        "Untuk berkolaborasi atau terhubung dengan **simpul gerakan Beusare** (terbuka bagi 23 kabupaten/kota di Aceh maupun diaspora):\n\n" +
        "- **Pilihan Peran:** Relawan Lapangan, Kolaborator Komunitas, Kontributor Gagasan/Pengajar, atau Mitra Program.\n" +
        "- **Cara Terhubung:** Buka seksi #kontak untuk langsung berkoordinasi via **WhatsApp (+62 852-9776-6778)**, email **halo@beusare.org**, atau Instagram **@beusare_org**, atau ajukan inisiatif komunitasmu melalui aspirasi.html."
      );
    }

    // 7. Pillars & Programs overview
    if (
      q.includes("pilar") ||
      q.includes("program") ||
      q.includes("kegiatan") ||
      q.includes("fokus")
    ) {
      return (
        "Beusare bergerak lewat **5 Pilar** dan **8 Program Unggulan**:\n\n" +
        "- **Beusare Peduli:** *Beusare Turun Tangan* & *Beusare Berbagi* (sosial & kemanusiaan).\n" +
        "- **Beusare Cerdas:** *Beusare Mengajar* & *Beusare Global Class* (pendidikan & bahasa).\n" +
        "- **Beusare Berdaya:** *Beusare Berkarya* (UMKM, keterampilan & ekonomi kreatif).\n" +
        "- **Beusare Sinergi:** *Beusare Berdiskusi*, *Beusare Academy*, *Beusare Connect*, & *Ruang Beusare*.\n" +
        "- **Beusare Lestari:** *Beusare Menanam* (lingkungan & alam Aceh).\n\n" +
        "Mau aku jelaskan lebih detail salah satu program di atas?"
      );
    }

    // 8. Contacts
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
        "Kontak resmi **beusare.org**:\n\n" +
        "- **Email:** halo@beusare.org\n" +
        "- **Instagram:** @beusare_org (https://www.instagram.com/beusare_org/)\n" +
        "- **WhatsApp Admin/Redaksi:** +62 852-9776-6778 (https://wa.me/6285297766778)"
      );
    }

    // 9. "Apa itu Beusare?" — concise & strictly on-topic!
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
        "**beusare.org** adalah gerakan kolektif masyarakat Aceh yang independen, non-partisan, dan terbuka bagi semua kalangan. Dalam bahasa Aceh, *beusare* berarti **bersama-sama, serempak, dan setara**.\n\n" +
        "Dengan semboyan **\"Dari Kita, Oleh Kita, Untuk Aceh\"**, Beusare berpegang pada prinsip *meusapat dalam gagasan, bersatu dalam tindakan, dan bermanfaat bagi sesama*, bertumpu pada 5 nilai dasar: Kebersamaan (*Meusapat*), Kemandirian, Integritas, Kepedulian, dan Keberlanjutan."
      );
    }

    // 10. Honest + Universal Fallback when outside official data
    return (
      "Maaf, informasi spesifik untuk pertanyaan tersebut belum tercantum di data resmi Beusare yang saya miliki.\n\n" +
      "Sebagai langkah paling praktis, jika terkait kegiatan/kolaborasi di daerahmu kamu bisa menyampaikannya lewat aspirasi.html, atau konfirmasi langsung ke tim Beusare melalui halo@beusare.org atau WA +62 852-9776-6778."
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
      /(^|\s)(#kontak|#gabung|#global-class|#ruang-beusare|#suara-daerah)\b/g,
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
              history: history.slice(-10)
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
