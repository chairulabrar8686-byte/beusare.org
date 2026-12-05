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
});
