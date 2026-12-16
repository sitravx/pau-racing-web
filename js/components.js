// =========================================================
// components.js — Tüm sayfalarda ortak olan header ve footer.
// Menüye sayfa eklemek/çıkarmak için sadece NAV listesini düzenleyin.
// Sayfalarda <div id="site-header"></div> ve <div id="site-footer"></div>
// bulunan yerlere otomatik yerleştirilir.
// =========================================================

const NAV = [
  { href: "index.html", label: "Ana Sayfa" },
  { href: "hakkimizda.html", label: "Hakkımızda" },
  { href: "arac.html", label: "Araç" },
  { href: "takim.html", label: "Takım" },
  { href: "sponsorlar.html", label: "Sponsorluk" },
];

const CONTACT = {
  email: "info@pauracing.com",
  address: "Pamukkale Üniversitesi Mühendislik Fakültesi, Denizli",
  instagram: "#",
  linkedin: "#",
  youtube: "#",
};

// Logo — takımın kendi logo görseli (koyu zemin için)
const LOGO_IMG = "assets/logo/pau-racing-logo.png";

function logo(extraClass = "") {
  return `
  <a href="index.html" class="logo ${extraClass}" aria-label="PAU Racing FSAE ana sayfa">
    <img class="logo-img" src="${LOGO_IMG}" width="1743" height="473" alt="PAU Racing FSAE" />
  </a>`;
}

const currentPage = location.pathname.split("/").pop() || "index.html";

function renderHeader() {
  const links = NAV.map(
    (n) => `<a href="${n.href}"${n.href === currentPage ? ' class="active"' : ""}>${n.label}</a>`
  ).join("");

  return `
  <header class="navbar" id="navbar">
    <div class="container nav-inner">
      ${logo()}
      <nav class="nav-links" id="navLinks">
        ${links}
        <a href="iletisim.html" class="btn btn-primary btn-sm">Bize Katıl</a>
      </nav>
      <button class="nav-toggle" id="navToggle" aria-label="Menüyü aç/kapat">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>`;
}

function renderFooter() {
  const links = NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("");

  return `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-about">
          ${logo("logo-lg")}
          <p>Pamukkale Üniversitesi Formula Student takımı. Hedef: Formula Student Türkiye 2027, CV kategorisi.</p>
        </div>
        <div>
          <h4>Sayfalar</h4>
          <ul class="footer-links">${links}<li><a href="iletisim.html">İletişim</a></li></ul>
        </div>
        <div>
          <h4>İletişim</h4>
          <ul class="footer-links">
            <li><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
            <li>${CONTACT.address}</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© ${new Date().getFullYear()} PAU Racing FSAE · Tüm hakları saklıdır.</p>
        <div class="socials">
          <a href="${CONTACT.instagram}" aria-label="Instagram">IG</a>
          <a href="${CONTACT.linkedin}" aria-label="LinkedIn">IN</a>
          <a href="${CONTACT.youtube}" aria-label="YouTube">YT</a>
        </div>
      </div>
    </div>
  </footer>`;
}

document.getElementById("site-header")?.insertAdjacentHTML("afterend", renderHeader());
document.getElementById("site-header")?.remove();
document.getElementById("site-footer")?.insertAdjacentHTML("afterend", renderFooter());
document.getElementById("site-footer")?.remove();
