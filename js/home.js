// home.js — Ana sayfaya özel.
// Hero arkasındaki dev "PAU" konturu: fonttan değil logodaki vektör path'lerden çizilir
// (web fontunda üst üste binen konturlar P'nin içinde fazladan çizgi gösteriyordu).
const bpWord = document.getElementById("bpWord");
if (bpWord && typeof LOGO_PATHS !== "undefined") {
  bpWord.innerHTML = `<path d="${LOGO_PATHS.pa}"/><path d="${LOGO_PATHS.u}"/>`;
}
