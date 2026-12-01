// =========================================================
// logo.js — PAU Racing logosu ("Hız İzi")
// Harflerin arkasından solarak kopan eğik dama izi + italik "PAU" + "FORMULA RACING".
// Sitede header/footer bu fonksiyonla çizilir (yazılar sayfadaki Montserrat ve
// Barlow Condensed fontlarını kullanır).
// =========================================================

const LOGO_COLORS = {
  // Koyu zemin (lacivert/siyah) — sitede varsayılan
  dark:  { fg: "#ffffff", accent: "#06c1e9", sub: "#bababa" },
  // Açık zemin (beyaz)
  light: { fg: "#10213d", accent: "#049ec2", sub: "#6b7280" },
};

const _r = (n) => Math.round(n * 100) / 100;

// Dama izi blokları (eğik paralelkenarlar). Yazıdan sola doğru küçülüp soluyor.
function logoTrail({ fg, accent }) {
  const k = 0.22, H = 40, top = 8, rowH = 32 / 3;
  const widths = [10, 8, 6.5, 5, 3.8, 2.8, 2];
  const opac   = [1, 0.85, 0.68, 0.52, 0.38, 0.26, 0.16];
  const P = (x, y) => `${_r(x + k * (H - y))},${_r(y)}`;
  let s = "", x = 56;
  widths.forEach((w, c) => {
    x -= w + 1.6;
    for (let row = 0; row < 3; row++) {
      if ((c + row) % 2 !== 0) continue;
      const y = top + row * rowH;
      const color = c === 0 && row === 0 ? accent : fg;
      const op = opac[c] < 1 ? ` opacity="${opac[c]}"` : "";
      s += `<polygon points="${P(x, y + rowH)} ${P(x + w, y + rowH)} ${P(x + w, y)} ${P(x, y)}" fill="${color}"${op}/>`;
    }
  });
  return s;
}

// Tam logo
function logoSVG(theme = "dark", className = "logo-svg") {
  const c = LOGO_COLORS[theme];
  return `<svg class="${className}" viewBox="4 6 180 52" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PAU Formula Racing">
    ${logoTrail(c)}
    <text x="58" y="40" font-size="45" fill="${c.fg}" font-family="Montserrat, 'Arial Black', sans-serif" font-weight="900" font-style="italic">PA<tspan fill="${c.accent}">U</tspan></text>
    <text x="62" y="55" font-size="12" letter-spacing="3.2" fill="${c.sub}" font-family="'Barlow Condensed', 'Arial Narrow', sans-serif" font-weight="600">FORMULA RACING</text>
  </svg>`;
}

if (typeof module !== "undefined") module.exports = { logoSVG, logoTrail, LOGO_COLORS };
