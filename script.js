// BEUSARE.ORG — Interactive UI Behaviors (Zero dependencies)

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
    joinForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(joinForm);
      const nama = (formData.get("nama") || "").toString().trim();
      const daerah = (formData.get("daerah") || "").toString().trim();
      const pilar = (formData.get("pilar") || "").toString().trim();
      const peran = (formData.get("peran") || "").toString().trim();

      if (!nama || !daerah) return;

      const submitBtn = joinForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Mengirim...";
      }
      formFeedback.classList.remove("is-visible", "is-error");

      try {
        const payload = {
          "bot-field": (formData.get("bot-field") || "").toString(),
          nama,
          kontak: (formData.get("kontak") || "").toString().trim(),
          daerah,
          pilar,
          peran,
          pesan: (formData.get("pesan") || "").toString().trim(),
        };

        const response = await fetch("/api/gabung", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const resJson = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(resJson.error || `HTTP ${response.status}`);
        }

        formFeedback.innerHTML =
          `<strong>Terima kasih, ${escapeHtml(nama)}!</strong><br>` +
          `Pendaftaran Anda sebagai <strong>${escapeHtml(peran)}</strong> untuk wilayah <strong>${escapeHtml(daerah)}</strong> ` +
          `(fokus <em>${escapeHtml(pilar)}</em>) telah berhasil dikirim. ` +
          `Tim simpul wilayah Beusare akan segera menghubungi Anda melalui kontak yang dicantumkan.`;
        formFeedback.classList.add("is-visible");
        joinForm.reset();
      } catch (err) {
        const errMsg = err && err.message && !err.message.startsWith("HTTP ")
          ? escapeHtml(err.message)
          : `Silakan coba lagi beberapa saat, atau hubungi kami langsung di <a href="mailto:halo@beusare.org" style="text-decoration: underline; font-weight: 600;">halo@beusare.org</a>.`;
        formFeedback.innerHTML =
          `<strong>Maaf, pengiriman belum berhasil.</strong><br>${errMsg}`;
        formFeedback.classList.add("is-visible", "is-error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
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
