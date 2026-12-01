// =========================================================
// contact.js — İletişim formu (sadece iletisim.html)
// Şu an DEMO: hiçbir yere gönderim yapmıyor.
// Gerçek gönderim için Formspree vb. bir servise bağlanmalı.
// =========================================================

const form = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  formNote.hidden = false;
  form.reset();
});

// ?konu=sponsor ile gelinirse konu otomatik seçilsin
const topic = new URLSearchParams(location.search).get("konu");
if (topic === "sponsor") form.topic.value = "Sponsorluk";
