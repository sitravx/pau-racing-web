// Kullanıcının logo görselini (şeffaf PNG/WebP -> ham RGBA) vektöre çevirir.
// Renk sınıfı başına marching squares (alt piksel hassasiyet) + Douglas-Peucker sadeleştirme.
// Çıktı: assets/logo/*.svg, js/logo.js, assets/img/favicon.svg
const fs = require("fs");
const path = require("path");
const [rgbaPath, root] = process.argv.slice(2);

const buf = fs.readFileSync(rgbaPath);
const W = buf.readInt32LE(0), H = buf.readInt32LE(4);
const px = buf.subarray(8); // BGRA

// ---------- 1) Paleti bul: tam opak piksellerde en sık renkler ----------
const counts = new Map();
for (let i = 0; i < W * H; i++) {
  if (px[i * 4 + 3] !== 255) continue;
  const key = (px[i * 4 + 2] << 16) | (px[i * 4 + 1] << 8) | px[i * 4];
  counts.set(key, (counts.get(key) || 0) + 1);
}
const top = [...counts.entries()].sort((a, b) => b[1] - a[1]);
const palette = [];
for (const [key, n] of top) {
  const c = [(key >> 16) & 255, (key >> 8) & 255, key & 255];
  if (palette.every((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > 30)) palette.push(c);
  if (palette.length === 6 || n < 500) break;
}
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
console.log("palette:", palette.map(hex).join(" "));

// Sınıf adları: beyaz, camgöbeği, griler (koyudan açığa)
const isCyan = (c) => c[2] > c[0] + 60;
const names = palette.map((c) => (c[0] > 240 && c[1] > 240 && c[2] > 240 ? "w" : isCyan(c) ? "c" : "g"));
const grays = palette.map((c, i) => [c, i]).filter((_, i) => names[i] === "g").sort((a, b) => a[0][0] - b[0][0]);
grays.forEach(([, i], k) => (names[i] = "g" + (k + 1)));
console.log("classes:", names.join(" "));

// Piksel başına sınıf (en yakın palet rengi) ve alfa
const cls = new Int8Array(W * H).fill(-1);
const alpha = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
  const a = px[i * 4 + 3];
  if (a < 8) continue;
  const c = [px[i * 4 + 2], px[i * 4 + 1], px[i * 4]];
  let best = 0, bd = Infinity;
  palette.forEach((p, k) => {
    const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
    if (d < bd) { bd = d; best = k; }
  });
  cls[i] = best;
  alpha[i] = a / 255;
}

// ---------- 2) Marching squares ----------
function contours(k) {
  const PW = W + 2, PH = H + 2; // 1 piksel boş kenar
  const f = new Float32Array(PW * PH);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (cls[i] === k) f[(y + 1) * PW + x + 1] = alpha[i];
  }
  const F = (x, y) => f[y * PW + x];
  const pts = new Map(); // edgeId -> [x, y]
  const adj = new Map(); // edgeId -> [ids]
  const hId = (x, y) => (y * PW + x) * 2, vId = (x, y) => (y * PW + x) * 2 + 1;
  const lerp = (a, b) => (0.5 - a) / (b - a);
  const link = (a, b) => {
    (adj.get(a) || adj.set(a, []).get(a)).push(b);
    (adj.get(b) || adj.set(b, []).get(b)).push(a);
  };
  for (let y = 0; y < PH - 1; y++) for (let x = 0; x < PW - 1; x++) {
    const tl = F(x, y), tr = F(x + 1, y), br = F(x + 1, y + 1), bl = F(x, y + 1);
    const c = (tl >= 0.5) * 8 + (tr >= 0.5) * 4 + (br >= 0.5) * 2 + (bl >= 0.5) * 1;
    if (c === 0 || c === 15) continue;
    const T = hId(x, y), B = hId(x, y + 1), L = vId(x, y), R = vId(x + 1, y);
    // Kesişim noktaları (piksel merkezi koordinatı; -1 kenar boşluğu için)
    const P = {
      [T]: () => [x + lerp(tl, tr) - 1, y - 1],
      [B]: () => [x + lerp(bl, br) - 1, y],
      [L]: () => [x - 1, y + lerp(tl, bl) - 1],
      [R]: () => [x, y + lerp(tr, br) - 1],
    };
    const seg = (a, b) => {
      if (!pts.has(a)) pts.set(a, P[a]());
      if (!pts.has(b)) pts.set(b, P[b]());
      link(a, b);
    };
    const center = (tl + tr + br + bl) / 4 >= 0.5;
    switch (c) {
      case 1: case 14: seg(L, B); break;
      case 2: case 13: seg(B, R); break;
      case 3: case 12: seg(L, R); break;
      case 4: case 11: seg(T, R); break;
      case 6: case 9: seg(T, B); break;
      case 7: case 8: seg(T, L); break;
      case 5: center ? (seg(L, T), seg(B, R)) : (seg(L, B), seg(T, R)); break;
      case 10: center ? (seg(T, R), seg(L, B)) : (seg(T, L), seg(B, R)); break;
    }
  }
  // Döngüleri yürü
  const seen = new Set(), loops = [];
  for (const start of adj.keys()) {
    if (seen.has(start)) continue;
    const loop = [];
    let prev = null, cur = start;
    while (cur !== undefined && !seen.has(cur)) {
      seen.add(cur);
      loop.push(pts.get(cur));
      const nb = adj.get(cur);
      const next = nb[0] !== prev ? nb[0] : nb[1];
      prev = cur;
      cur = next;
    }
    if (loop.length > 8) loops.push(loop);
  }
  return loops;
}

// ---------- 3) Douglas-Peucker ----------
function dp(points, tol) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  let idx = 0, max = 0;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  for (let i = 1; i < points.length - 1; i++) {
    const d = Math.abs(dy * points[i][0] - dx * points[i][1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > max) { max = d; idx = i; }
  }
  if (max <= tol) return [a, b];
  return [...dp(points.slice(0, idx + 1), tol).slice(0, -1), ...dp(points.slice(idx), tol)];
}
function simplifyLoop(loop, tol) {
  // En uzak iki noktadan böl, iki zinciri ayrı sadeleştir
  let far = 0, fd = 0;
  for (let i = 1; i < loop.length; i++) {
    const d = (loop[i][0] - loop[0][0]) ** 2 + (loop[i][1] - loop[0][1]) ** 2;
    if (d > fd) { fd = d; far = i; }
  }
  const a = dp(loop.slice(0, far + 1), tol);
  const b = dp([...loop.slice(far), loop[0]], tol);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}

// ---------- 4) Tüm sınıfları izle ve grupla ----------
const S = 10; // çıktı ölçeği: 10 piksel = 1 birim
const r2 = (v) => Math.round((v / S) * 100) / 100;
const shapes = []; // {name, pts, bbox}
palette.forEach((_, k) => {
  for (const loop of contours(k)) {
    const pts = simplifyLoop(loop, 0.45);
    if (pts.length < 3) continue;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shapes.push({ name: names[k], pts, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
});
const d = (list) => list.map((s) => "M" + s.pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join("L") + "Z").join("");

// Bölgeler: dama izi (sol), PA (beyaz), U (camgöbeği, sağ), alt yazı
const trail = shapes.filter((s) => s.x1 < 700 && s.y1 < 600);
const rest = shapes.filter((s) => !trail.includes(s));
const pa = rest.filter((s) => s.name === "w" && s.y1 < 600);
const u = rest.filter((s) => s.name === "c" && s.y1 < 600);
const sub = rest.filter((s) => s.y0 > 580);
console.log(`shapes: trail ${trail.length}, pa ${pa.length}, u ${u.length}, sub ${sub.length}, toplam ${shapes.length}`);

// Dama blokları: renk sınıfı + nokta listesi (polygon)
const poly = (s) => s.pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");
const trailData = trail.sort((a, b) => a.x0 - b.x0).map((s) => [poly(s), s.name]);

// viewBox: içerik sınırları + 1 birim pay
const all = shapes;
const bx0 = Math.min(...all.map((s) => s.x0)), by0 = Math.min(...all.map((s) => s.y0));
const bx1 = Math.max(...all.map((s) => s.x1)), by1 = Math.max(...all.map((s) => s.y1));
const pad = 10;
const VB = [r2(bx0 - pad), r2(by0 - pad), r2(bx1 - bx0 + 2 * pad), r2(by1 - by0 + 2 * pad)];
const pauBox = (() => {
  const l = [...pa, ...u];
  const x0 = Math.min(...l.map((s) => s.x0)), y0 = Math.min(...l.map((s) => s.y0));
  const x1 = Math.max(...l.map((s) => s.x1)), y1 = Math.max(...l.map((s) => s.y1));
  return [r2(x0 - 5), r2(y0 - 5), r2(x1 - x0 + 10), r2(y1 - y0 + 10)];
})();
console.log("viewBox", VB.join(" "), "PAU box", pauBox.join(" "));

// ---------- 5) Renk temaları ----------
const C = Object.fromEntries(palette.map((c, i) => [names[i], hex(c)]));
const THEMES = {
  // Koyu zemin: görseldeki renklerin aynısı
  dark: { fg: C.w, accent: C.c, sub: C.w, trail: { g1: [C.g1, 1], g2: [C.g2, 1], g3: [C.g3, 1], g4: [C.g4, 1], w: [C.w, 1], c: [C.c, 1] } },
  // Açık zemin: beyazlar lacivert; griler lacivertin solan tonları
  light: { fg: "#10213d", accent: C.c, sub: "#10213d", trail: { g1: ["#10213d", 0.18], g2: ["#10213d", 0.38], g3: ["#10213d", 0.58], g4: ["#10213d", 0.8], w: ["#10213d", 1], c: [C.c, 1] } },
  white: { fg: "#ffffff", accent: "#ffffff", sub: "#ffffff", trail: { g1: ["#ffffff", 0.18], g2: ["#ffffff", 0.38], g3: ["#ffffff", 0.58], g4: ["#ffffff", 0.8], w: ["#ffffff", 1], c: ["#ffffff", 1] } },
  black: { fg: "#0c0c0e", accent: "#0c0c0e", sub: "#0c0c0e", trail: { g1: ["#0c0c0e", 0.18], g2: ["#0c0c0e", 0.38], g3: ["#0c0c0e", 0.58], g4: ["#0c0c0e", 0.8], w: ["#0c0c0e", 1], c: ["#0c0c0e", 1] } },
};
const PATHS = { pa: d(pa), u: d(u), sub: d(sub) };

function svgBody(t) {
  const tr = trailData.map(([pts, n]) => {
    const [fill, op] = t.trail[n];
    return `<polygon points="${pts}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  }).join("\n    ");
  return `<g id="trail">
    ${tr}
  </g>
  <path id="pa" fill="${t.fg}" fill-rule="evenodd" d="${PATHS.pa}"/>
  <path id="u" fill="${t.accent}" fill-rule="evenodd" d="${PATHS.u}"/>
  <path id="racing-fsae" fill="${t.sub}" fill-rule="evenodd" d="${PATHS.sub}"/>`;
}
const out = path.join(root, "assets", "logo");
const files = {
  "pau-racing-logo-koyu-zemin.svg": ["PAU Racing FSAE — koyu zemin", THEMES.dark],
  "pau-racing-logo-acik-zemin.svg": ["PAU Racing FSAE — açık zemin", THEMES.light],
  "pau-racing-logo-beyaz.svg": ["PAU Racing FSAE — tek renk beyaz", THEMES.white],
  "pau-racing-logo-siyah.svg": ["PAU Racing FSAE — tek renk siyah", THEMES.black],
};
for (const [name, [title, t]] of Object.entries(files)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.join(" ")}" role="img" aria-label="PAU Racing FSAE">
  <title>${title}</title>
  ${svgBody(t)}
</svg>
`;
  fs.writeFileSync(path.join(out, name), svg);
  console.log(name, svg.length);
}

// ---------- 6) js/logo.js ----------
const js = `// =========================================================
// logo.js — PAU Racing FSAE logosu
// Takımın logo görselinden (assets/logo/kaynak-logo.webp) vektöre çevrildi;
// fonttan bağımsızdır, logo her yerde birebir aynı görünür.
// Bağımsız dosyalar: assets/logo/*.svg
// =========================================================

// Dama izi renkleri: [renk, opaklık] — g1 en koyu/soluk gri ... g4 en açık, w beyaz, c camgöbeği
const LOGO_COLORS = {
  dark:  ${JSON.stringify(THEMES.dark)}, // koyu zemin (sitede varsayılan)
  light: ${JSON.stringify(THEMES.light)}, // açık zemin
};

const LOGO_VIEWBOX = "${VB.join(" ")}";
const LOGO_PAU_BOX = "${pauBox.join(" ")}"; // sadece "PAU" harflerinin alanı

// Dama izi blokları: [nokta listesi, renk sınıfı]
const LOGO_TRAIL = ${JSON.stringify(trailData)};

const LOGO_PATHS = {
  pa: "${PATHS.pa}",
  u: "${PATHS.u}",
  sub: "${PATHS.sub}",
};

function logoSVG(theme = "dark", className = "logo-svg") {
  const c = LOGO_COLORS[theme];
  const trail = LOGO_TRAIL.map(([pts, n]) => {
    const [fill, op] = c.trail[n];
    return \`<polygon points="\${pts}" fill="\${fill}"\${op < 1 ? \` opacity="\${op}"\` : ""}/>\`;
  }).join("");
  return \`<svg class="\${className}" viewBox="\${LOGO_VIEWBOX}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PAU Racing FSAE">
    <g class="logo-trail">\${trail}</g>
    <path fill="\${c.fg}" fill-rule="evenodd" d="\${LOGO_PATHS.pa}"/>
    <path fill="\${c.accent}" fill-rule="evenodd" d="\${LOGO_PATHS.u}"/>
    <path fill="\${c.sub}" fill-rule="evenodd" d="\${LOGO_PATHS.sub}"/>
  </svg>\`;
}
`;
fs.writeFileSync(path.join(root, "js", "logo.js"), js);
console.log("js/logo.js", js.length);

// ---------- 7) Favicon: dama izi, lacivert kare içinde ----------
const tx0 = Math.min(...trail.map((s) => s.x0)), tx1 = Math.max(...trail.map((s) => s.x1));
const ty0 = Math.min(...trail.map((s) => s.y0)), ty1 = Math.max(...trail.map((s) => s.y1));
const sc = 52 / Math.max(tx1 - tx0, ty1 - ty0);
const ox = (64 - (tx1 - tx0) * sc) / 2, oy = (64 - (ty1 - ty0) * sc) / 2;
const fav = trail.map((s) => {
  const pts = s.pts.map((p) => `${(ox + (p[0] - tx0) * sc).toFixed(2)},${(oy + (p[1] - ty0) * sc).toFixed(2)}`).join(" ");
  const [fill] = THEMES.dark.trail[s.name];
  // Favicon küçük: koyu griler lacivert zeminde kaybolmasın diye biraz açılır
  const f = { g1: "#5a6170", g2: "#7c8393", g3: "#a4a9b4" }[s.name] || fill;
  return `<polygon points="${pts}" fill="${f}"/>`;
}).join("");
fs.writeFileSync(path.join(root, "assets", "img", "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">\n  <rect width="64" height="64" rx="12" fill="#10213d"/>\n  ${fav}\n</svg>\n`);
console.log("favicon ok");
