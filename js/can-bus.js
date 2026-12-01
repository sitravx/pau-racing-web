// =========================================================
// can-bus.js — Araç sayfasındaki CAN-Bus şeması (sadece arac.html)
// Ünite butonuna tıklanınca altındaki panelde detayı gösterir.
// İçeriği değiştirmek için sadece CAN_NODES'u düzenleyin.
// =========================================================

const CAN_NODES = {
  PMU: {
    title: "PMU",
    full: "Power Management Unit",
    layer: "Güç yönetimi ve dağıtım",
    role: "LV batarya ve LVMS ile birlikte araç düşük gerilim (LV) sisteminin beslemesini, anahtarlamasını ve güç dağıtımını yönetir.",
    status: "LVS mimarisinin genel blok diyagramı; besleme, CAN ve SDC hatları dokümante edildi.",
    next: "Araç üzerinde doğrulama ve kablo detaylarının belirlenmesi.",
    note: "CAN hattının bu ucundaki 120 Ω sonlandırma direnci PMU kartı üzerinde.",
  },
  ECU: {
    title: "ECU",
    full: "Engine Control Unit",
    layer: "Motor kontrolü",
    role: "MT-07 motor verilerini işler ve motor yönetimini sağlar.",
  },
  VCU: {
    title: "VCU",
    full: "Vehicle Control Unit",
    layer: "Araç kontrolü",
    role: "Quickshifter için upshift, downshift ve debriyaj solenoid valflerini sürer; marş rölesini kontrol eder ve SDC durumunu izler.",
    status: "Altium'da şematik tasarım yapıldı, yazılımın temeli tamamlandı.",
    next: "PCB tasarımını bitirmek, yazılımı paralel ilerletmek.",
    chips: ["ESP32-S3", "SN65HVD230 CAN", "MOSFET sürücü", "4 katman PCB"],
  },
  SWM: {
    title: "SWM",
    full: "Steering Wheel Module",
    layer: "Sürücü arayüzü",
    role: "CAN'dan gelen kritik verileri Nextion ekrana aktarır; direksiyondaki sürücü girişlerini ve vites kulakçıklarını CAN üzerinden VCU'ya iletir.",
    status: "ESP32-S3 ve Nextion tabanlı mimari dokümante edildi.",
    next: "Şematiği bitirip masaüstü test için mock veri ile çalıştırmak.",
    chips: ["ESP32-S3", "Nextion HMI", "Vites kulakçığı"],
  },
  TLM: {
    title: "TLM",
    full: "Telemetry Module",
    layer: "Telemetri",
    role: "CAN hattını pasif olarak dinler; verileri microSD karta kaydeder ve LoRa ile pit bilgisayarına aktarır.",
    status: "Altium'da şematik tasarım yapıldı, teknik tanıtım hazırlandı.",
    next: "PCB tasarımını bitirmek, yazılımı paralel ilerletmek.",
    chips: ["ESP32-S3", "LoRa", "microSD", "4 katman PCB"],
    note: "CAN hattının bu ucundaki 120 Ω sonlandırma direnci TLM kartı üzerinde.",
  },
  SAFETY: {
    title: "BSPD + SDC",
    full: "Brake System Plausibility Device · Shutdown Circuit",
    layer: "Güvenlik",
    role: "BSPD, fren ve gaz isteğinin aynı anda mantıksız duruma gelmesini algılayıp SDC'yi açar. Kural gereği programlanamaz ve diğer kontrol ünitelerinden bağımsızdır.",
    status: "Altium'da şematik tasarım ve teknik detay belgesi hazırlandı.",
    next: "Masaüstü test için potansiyometreli versiyon üretmek.",
    chips: ["Analog devre", "SDC", "Kural uyumu"],
  },
};

const detail = document.getElementById("nodeDetail");
const buttons = document.querySelectorAll(".system-map [data-node]");

function showNode(key) {
  const n = CAN_NODES[key];
  if (!n) return;

  buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.node === key)));

  const chips = n.chips ? `<ul class="chips">${n.chips.map((c) => `<li>${c}</li>`).join("")}</ul>` : "";
  const progress = n.status
    ? `<div class="nd-progress">
         <div><span class="nd-label">Durum</span><p>${n.status}</p></div>
         <div><span class="nd-label">Sonraki aşama</span><p>${n.next}</p></div>
       </div>`
    : "";
  const note = n.note ? `<p class="nd-note">${n.note}</p>` : "";

  detail.innerHTML = `
    <header>
      <span class="module-code">${n.title}</span>
      <span class="module-name">${n.full}</span>
      <span class="nd-layer">${n.layer}</span>
    </header>
    <p class="nd-role">${n.role}</p>
    ${note}
    ${progress}
    ${chips}`;
}

buttons.forEach((b) => b.addEventListener("click", () => showNode(b.dataset.node)));

// Varsayılan olarak VCU açık gelsin
showNode("VCU");
