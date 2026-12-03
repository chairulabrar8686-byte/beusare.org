// GEUTANYOE.ID — Interactive UI Behaviors (Zero dependencies)

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Drawer
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Interactive Pillar & Program Filter
  const filterBtns = document.querySelectorAll("[data-filter]");
  const pillarCards = document.querySelectorAll("[data-pillar-select]");
  const programCards = document.querySelectorAll(".program-card");

  function applyFilter(category) {
    filterBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === category);
    });
    pillarCards.forEach((card) => {
      card.classList.toggle("is-active", card.dataset.pillarSelect === category);
    });
    programCards.forEach((card) => {
      const match = category === "all" || card.dataset.pillar === category;
      card.classList.toggle("is-hidden", !match);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
  });

  pillarCards.forEach((card) => {
    card.addEventListener("click", () => {
      const current = card.dataset.pillarSelect;
      const isAlready = card.classList.contains("is-active");
      applyFilter(isAlready ? "all" : current);
    });
  });

  // 3. Volunteer & Collaboration Registration Form
  const joinForm = document.getElementById("joinForm");
  const formFeedback = document.getElementById("formFeedback");

  if (joinForm && formFeedback) {
    joinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(joinForm);
      const nama = (data.get("nama") || "").toString().trim();
      const daerah = (data.get("daerah") || "").toString().trim();
      const pilar = (data.get("pilar") || "").toString().trim();
      const peran = (data.get("peran") || "").toString().trim();

      if (!nama || !daerah) return;

      formFeedback.innerHTML =
        `<strong>Terima kasih, ${escapeHtml(nama)}!</strong><br>` +
        `Pendaftaran Anda sebagai <strong>${escapeHtml(peran)}</strong> untuk wilayah <strong>${escapeHtml(daerah)}</strong> ` +
        `(fokus <em>${escapeHtml(pilar)}</em>) telah dicatat secara lokal. ` +
        `Saat website di-deploy, formulir ini dapat langsung dihubungkan ke Formspree, Google Sheets, atau WhatsApp koordinator wilayah.`;
      formFeedback.classList.add("is-visible");
      joinForm.reset();
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
});
