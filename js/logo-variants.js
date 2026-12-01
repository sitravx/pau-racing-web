// =========================================================
// logo-variants.js — PAU Racing logo önerileri (MotoGP tarzı: eğik dama blokları + italik yazı)
// Her fonksiyon bir SVG metni döndürür. Renkler parametre olarak gelir:
//   fg     → ana renk (koyu zeminde beyaz, açık zeminde lacivert)
//   accent → vurgu (camgöbeği)
//   sub    → alt yazı rengi
//   bg     → zemin rengi (yazı bloklara binerken araya boşluk çizgisi için)
// SVG'ler eklendikten sonra fitLogos() ile viewBox otomatik ayarlanır.
// =========================================================

const LOGO_FONT = `font-family="Montserrat, 'Arial Black', sans-serif" font-weight="900" font-style="italic"`;
const SUB_FONT = `font-family="'Barlow Condensed', 'Arial Narrow', sans-serif" font-weight="600"`;

const rr = (n) => Math.round(n * 100) / 100;

// Eğik dikdörtgen (paralelkenar). k: eğiklik, H: eğikliğin sıfırlandığı taban yüksekliği
function slab(x, y, w, h, k, H, fill, extra = "") {
  const P = (px, py) => `${rr(px + k * (H - py))},${rr(py)}`;
  return `<polygon points="${P(x, y + h)} ${P(x + w, y + h)} ${P(x + w, y)} ${P(x, y)}" fill="${fill}" ${extra}/>`;
}

// Yazının bloklara bindiği yerde zemin renginde kontur (paint-order ile yazının arkasında kalır)
const knock = (bg, w = 4) => `stroke="${bg}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"`;

const LOGO_VARIANTS = [
  // 1 ─────────────────────────────────────────────
  {
    id: "hiz-bloklari",
    name: "Hız Blokları",
    desc: "Soldan sağa genişleyen dama blokları hızlanmayı anlatır; yazı blokların ucuna biner.",
    svg({ fg, accent, sub, bg }) {
      const k = 0.5, H = 36, rowH = 12, widths = [3, 6, 10, 14, 18];
      let x = 0, s = "";
      widths.forEach((w, c) => {
        for (let row = 0; row < 3; row++) {
          if ((c + row) % 2 !== 0) continue;
          const color = c === widths.length - 1 && row === 0 ? accent : fg;
          s += slab(x, row * rowH, w, rowH, k, H, color);
        }
        x += w;
      });
      return `${s}
        <text x="54" y="33" font-size="36" fill="${fg}" ${LOGO_FONT} ${knock(bg)}>PA<tspan fill="${accent}">U</tspan></text>
        <text x="57" y="47" font-size="11" letter-spacing="2.6" fill="${sub}" ${SUB_FONT}>FORMULA RACING</text>`;
    },
  },

  // 2 ─────────────────────────────────────────────
  {
    id: "dev-dama",
    name: "Dev Dama",
    desc: "Büyük, yukarı doğru tırmanan dama bloklar; yazı alt sağ köşede bloklara bindirilmiş. MotoGP'ye en yakın düzen.",
    svg({ fg, accent, sub, bg }) {
      const k = 0.62, H = 54, w = 22, h = 18;
      const cells = [
        [0, 2], [2, 2],          // alt satır
        [1, 1], [3, 1],          // orta satır
        [2, 0], [4, 0],          // üst satır
      ];
      let s = "";
      cells.forEach(([c, row]) => {
        const color = c === 4 ? accent : fg;
        s += slab(c * w, row * h, w, h, k, H, color);
      });
      return `${s}
        <text x="48" y="74" font-size="40" fill="${accent}" ${LOGO_FONT} ${knock(bg, 6)}>PAU</text>
        <text x="131" y="74" font-size="18" letter-spacing="0.5" fill="${fg}" ${LOGO_FONT}>RACING</text>`;
    },
  },

  // 3 ─────────────────────────────────────────────
  {
    id: "hiz-izi",
    name: "Hız İzi",
    desc: "Harflerin arkasından solarak kopan dama izi; rozetinizdeki hız çizgilerinin dama hali.",
    svg({ fg, accent, sub }) {
      const k = 0.22, H = 40, top = 8, rowH = (40 - top) / 3;
      const widths = [10, 8, 6.5, 5, 3.8, 2.8, 2];
      const opac = [1, 0.85, 0.68, 0.52, 0.38, 0.26, 0.16];
      let s = "", x = 56;
      widths.forEach((w, c) => {
        x -= w + 1.6;
        for (let row = 0; row < 3; row++) {
          if ((c + row) % 2 !== 0) continue;
          const color = c === 0 && row === 0 ? accent : fg;
          s += slab(x, top + row * rowH, w, rowH, k, H, color, `opacity="${opac[c]}"`);
        }
      });
      return `${s}
        <text x="58" y="40" font-size="45" fill="${fg}" ${LOGO_FONT}>PA<tspan fill="${accent}">U</tspan></text>
        <text x="62" y="55" font-size="12" letter-spacing="3.2" fill="${sub}" ${SUB_FONT}>FORMULA RACING</text>`;
    },
  },

  // 4 ─────────────────────────────────────────────
  {
    id: "amblem",
    name: "Amblem",
    desc: "Eğik dama karo üstte, yazı altta. Profil fotoğrafı, favicon ve yarış tulumu için kare kullanım.",
    svg({ fg, accent, sub }) {
      const k = 0.32, n = 4, c = 11, H = n * c, ox = 30;
      let s = "";
      for (let row = 0; row < n; row++)
        for (let col = 0; col < n; col++) {
          if ((row + col) % 2 !== 0) continue;
          const color = row === 0 && col === n - 2 ? accent : fg;
          s += slab(ox + col * c, row * c, c, c, k, H, color);
        }
      // Karonun sağ altından çıkan camgöbeği hız çizgisi
      s += slab(ox + n * c + 3, H - 5, 22, 5, k, H, accent);
      return `${s}
        <text x="54" y="84" text-anchor="middle" font-size="38" fill="${fg}" ${LOGO_FONT}>PA<tspan fill="${accent}">U</tspan></text>
        <text x="54" y="99" text-anchor="middle" font-size="11" letter-spacing="3" fill="${sub}" ${SUB_FONT}>FORMULA RACING</text>`;
    },
  },

  // 5 ─────────────────────────────────────────────
  {
    id: "pist-cizgisi",
    name: "Pist Çizgisi",
    desc: "Tek satır yazı, altından start çizgisi gibi akan ince dama şerit. Menü için en yatay seçenek.",
    svg({ fg, accent }) {
      const k = 0.3, H = 44, sq = 4.5;
      let s = "";
      // İki camgöbeği eğik şerit (sol)
      s += slab(0, 6, 7, 30, k, 36, accent);
      s += slab(11, 6, 4, 30, k, 36, accent, `opacity="0.55"`);
      // Alt dama şerit
      for (let i = 0; i < 46; i++)
        for (let row = 0; row < 2; row++) {
          if ((i + row) % 2 !== 0) continue;
          s += slab(22 + i * sq, 38 + row * sq, sq, sq, k, H + 4, fg, `opacity="${rr(1 - i / 60)}"`);
        }
      return `${s}
        <text x="24" y="33" font-size="32" fill="${fg}" ${LOGO_FONT}>PAU <tspan fill="${accent}">RACING</tspan></text>`;
    },
  },
];

// Bir varyantı tam <svg> olarak üret
function renderLogo(variant, colors, className = "logo-svg") {
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PAU Racing">${variant.svg(colors)}</svg>`;
}

// Fontlar yüklendikten sonra her SVG'nin viewBox'ını içeriğine göre ayarla
async function fitLogos(root = document) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  root.querySelectorAll("svg.logo-svg").forEach((svg) => {
    const b = svg.getBBox();
    const p = 2;
    svg.setAttribute("viewBox", `${rr(b.x - p)} ${rr(b.y - p)} ${rr(b.width + p * 2)} ${rr(b.height + p * 2)}`);
  });
}

// Renk setleri
const LOGO_THEMES = {
  dark:  { label: "Siyah zemin",   bg: "#0c0c0e", fg: "#ffffff", accent: "#06c1e9", sub: "#bababa" },
  navy:  { label: "Lacivert zemin", bg: "#10213d", fg: "#ffffff", accent: "#06c1e9", sub: "#bababa" },
  light: { label: "Beyaz zemin",   bg: "#ffffff", fg: "#10213d", accent: "#049ec2", sub: "#6b7280" },
};
