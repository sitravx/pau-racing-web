// =========================================================
// sponsors.js — Sponsor listesi (tek kaynak).
// Ana sayfadaki sponsor bandı ve sponsorluk sayfası buradan çizilir.
//
// Yeni sponsor eklemek / logo koymak için:
//   1) Logoyu assets/img/sponsors/ klasörüne koyun (tercihen şeffaf SVG veya PNG)
//   2) Aşağıdaki listeye ekleyin ya da `logo` alanını doldurun
//   logo: null ise sponsorun adı yazı olarak gösterilir.
// =========================================================

const SPONSORS = [
  {
    name: "SOLIDWORKS",
    logo: "assets/img/sponsors/solidworks.svg",
    h: 22, // bantta logo yüksekliği (px) — logolar görsel olarak dengeli dursun diye
    area: "Mekanik tasarım",
    use: "Şasi, ön kanat, direksiyon ve taşıyıcı dahil tüm mekanik parçalarımızı SolidWorks'te tasarlıyoruz.",
    link: "arac.html#mekanik",
  },
  {
    name: "Ansys",
    logo: "assets/img/sponsors/ansys.svg",
    h: 40,
    area: "Yapısal analiz",
    use: "Tasarladığımız parçaların gerekli dayanımda olup olmadığını Ansys analizleriyle doğruluyoruz.",
    link: "arac.html#mekanik",
  },
  {
    name: "Altium",
    logo: "assets/img/sponsors/altium.svg",
    h: 30,
    area: "PCB tasarımı",
    use: "VCU, TLM ve BSPD kartlarımızın şematik ve PCB tasarımlarını Altium'da yapıyoruz.",
    link: "arac.html#elektronik",
  },
  {
    name: "RapidHarness",
    logo: "assets/img/sponsors/rapidharness.svg",
    h: 44,
    area: "Kablo demeti tasarımı",
    use: "Aracın düşük gerilim sistemi ve kablolama mimarisinin tasarımında kullanıyoruz.",
    link: "arac.html#elektronik",
  },
  {
    name: "SparkEFI",
    logo: "assets/img/sponsors/sparkefi.svg", // orijinal siyah zeminli logo
    h: 52,
    area: "Motor yönetimi",
    use: "Spark EMS motor yönetim sistemiyle MT-07 motorumuzun kontrolünde yanımızda.",
    link: "arac.html#elektronik",
  },
];

// Logo ya da (logo yoksa) yazı
function sponsorMark(s) {
  return s.logo
    ? `<img src="${s.logo}" alt="${s.name}" loading="lazy" style="--logo-h:${s.h || 36}px" />`
    : `<span class="sponsor-wordmark" lang="en">${s.name}</span>`;
}

// Kayan sponsor bandı (ana sayfa + sponsorluk sayfası)
function renderSponsorMarquee(el) {
  if (!el) return;
  const items = SPONSORS.map((s) => `<li class="marquee-item" title="${s.name}">${sponsorMark(s)}</li>`).join("");
  const hidden = items.replace(/<li /g, '<li aria-hidden="true" ');
  // Yarım iz = liste x2 (geniş ekranı doldursun). İz iki yarımdan oluşur;
  // animasyon -%50'ye gelince başa sarar → kesintisiz akış.
  el.innerHTML = `<ul class="marquee-track">${items}${hidden}${hidden}${hidden}</ul>`;
}

// Büyük sponsor kartları (sponsorluk sayfası)
function renderSponsorCards(el) {
  if (!el) return;
  el.innerHTML = SPONSORS.map((s, i) => `
    <article class="sponsor-card">
      <div class="sc-logo">${sponsorMark(s)}</div>
      <div class="sc-body">
        <span class="sc-no">${String(i + 1).padStart(2, "0")}</span>
        <span class="sc-area">${s.area}</span>
        <h3 lang="en">${s.name}</h3>
        <p>${s.use}</p>
        <a href="${s.link}" class="link-arrow">Araçta nerede?</a>
      </div>
    </article>`).join("");
}

renderSponsorMarquee(document.getElementById("sponsorMarquee"));
renderSponsorCards(document.getElementById("sponsorCards"));
document.querySelectorAll("[data-sponsor-count]").forEach((e) => (e.textContent = SPONSORS.length));
