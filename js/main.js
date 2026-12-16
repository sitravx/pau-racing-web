// =========================================================
// main.js — Tüm sayfalarda çalışan etkileşimler.
// components.js'ten SONRA yüklenmeli (header'ı o oluşturuyor).
// =========================================================

// Navbar: kaydırınca koyu arka plan
const navbar = document.getElementById("navbar");
const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobil menü
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
navToggle.addEventListener("click", () => {
  navToggle.classList.toggle("open");
  navLinks.classList.toggle("open");
});

// Kaydırınca beliren öğeler
const revealTargets = document.querySelectorAll(
  ".section-title, .about-text, .intro-text, .spec-card, .dept-card, .member, .timeline li, " +
  ".event-group, .quick-card, .sponsor-card, .tier, .model, .benefit-list li, .contact-form, .gallery .placeholder, .rm-step, .unit-body"
);
revealTargets.forEach((el) => el.classList.add("reveal"));
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
revealTargets.forEach((el) => revealObserver.observe(el));

// Sayaçlar (data-count özelliği olan öğeler)
const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const duration = 1400;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
});
document.querySelectorAll("[data-count]").forEach((c) => counterObserver.observe(c));

// Görsellerde sağ tık ve sürükle-bırak kapalı (kopyalamayı zorlaştırır, tamamen engelleyemez)
["contextmenu", "dragstart"].forEach((type) => {
  document.addEventListener(type, (e) => {
    if (e.target.closest("img, svg")) e.preventDefault();
  });
});
