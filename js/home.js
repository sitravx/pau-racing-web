// home.js — Ana sayfaya özel.
// Hero arkasındaki dev "PAU" konturu: fonttan değil logodaki vektör path'lerden çizilir
// (web fontunda üst üste binen konturlar P'nin içinde fazladan çizgi gösteriyordu).
const bpWord = document.getElementById("bpWord");
if (bpWord && typeof LOGO_PATHS !== "undefined") {
  bpWord.setAttribute("viewBox", LOGO_PAU_BOX);
  bpWord.innerHTML = `<path fill-rule="evenodd" d="${LOGO_PATHS.pa}"/><path fill-rule="evenodd" d="${LOGO_PATHS.u}"/>`;
}
