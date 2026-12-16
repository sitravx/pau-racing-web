// part-viewer.js — Araç sayfasındaki parça vitrini.
const pvImg = document.getElementById("pvImg");
const pvParts = document.querySelectorAll(".pv-part");

pvParts.forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.querySelector("b").textContent;
    pvParts.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    pvImg.src = btn.dataset.img;
    pvImg.alt = `${name} tasarımı`;
    document.getElementById("pvName").textContent = name;
    document.getElementById("pvDesc").textContent = btn.dataset.desc;
    // Geçiş animasyonunu baştan başlat
    pvImg.classList.remove("swap");
    void pvImg.offsetWidth;
    pvImg.classList.add("swap");
  });
});
