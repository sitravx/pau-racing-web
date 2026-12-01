// logos-page.js — logolar.html: her logo önerisini farklı zeminlerde gösterir.

const list = document.getElementById("logoList");

list.innerHTML = LOGO_VARIANTS.map((v, i) => {
  const tiles = Object.entries(LOGO_THEMES)
    .map(([key, t]) => `
      <div class="logo-tile" style="background:${t.bg}">
        ${renderLogo(v, t)}
        <span class="tile-label" style="color:${t.sub}">${t.label}</span>
      </div>`)
    .join("");

  return `
    <article class="logo-option">
      <header class="option-head">
        <span class="option-no">${i + 1}</span>
        <div>
          <h2>${v.name}</h2>
          <p>${v.desc}</p>
        </div>
      </header>
      <div class="logo-tiles">${tiles}</div>
      <div class="nav-mock" style="background:${LOGO_THEMES.navy.bg}">
        <span class="nav-mock-logo">${renderLogo(v, LOGO_THEMES.navy)}</span>
        <span class="nav-mock-links">ANA SAYFA · HAKKIMIZDA · ARAÇ · TAKIM</span>
        <span class="nav-mock-label">Menüdeki boyutu</span>
      </div>
    </article>`;
}).join("");

fitLogos(list);
