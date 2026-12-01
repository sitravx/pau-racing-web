# PAU Racing Web Sitesi

Pamukkale Üniversitesi Formula Student takımı için çok sayfalı site.
Saf HTML + CSS + JavaScript — kurulum ya da derleme gerekmez.

## Dosya yapısı

```
index.html            → Ana sayfa
hakkimizda.html       → Hakkımızda, Formula Student etapları, sezon takvimi
arac.html             → Araç, teknik özellikler, galeri
takim.html            → Departmanlar ve takım üyeleri
sponsorlar.html       → Sponsor logoları ve sponsorluk getirileri
iletisim.html         → İletişim formu

css/
  base.css            → Renkler (:root), fontlar, butonlar — HER SAYFADA
  layout.css          → Logo, navbar, sayfa başlığı, footer — HER SAYFADA
  pages/home.css      → Sadece index.html
  pages/about.css     → Sadece hakkimizda.html
  pages/car.css       → Sadece arac.html
  pages/team.css      → Sadece takim.html
  pages/sponsors.css  → Sadece sponsorlar.html
  pages/contact.css   → Sadece iletisim.html

js/
  logo.js             → Sitedeki logo ("Hız İzi"; assets/logo ile aynı path'ler)
  components.js       → Ortak header + footer (menü buradan düzenlenir)
  sponsors.js         → Sponsor listesi (ana sayfa bandı + sponsorluk sayfası buradan çizilir)
  can-bus.js          → Araç sayfasındaki tıklanabilir CAN-Bus şeması
  main.js             → Menü, kaydırma animasyonları, sayaçlar
  contact.js          → İletişim formu

assets/img/
  favicon.svg         → Tarayıcı sekmesi ikonu (dama izi)

assets/logo/          → Bağımsız vektör logo dosyaları (yazılar path'e çevrilmiş, font gerekmez)
  pau-racing-logo-koyu-zemin.svg  → Lacivert/siyah zemin için (beyaz + camgöbeği)
  pau-racing-logo-acik-zemin.svg  → Beyaz zemin için (lacivert + camgöbeği)
  pau-racing-logo-beyaz.svg       → Tek renk beyaz (araç gövdesi, sticker)
  pau-racing-logo-siyah.svg       → Tek renk siyah (baskı, gravür)
  renders/            → SolidWorks render'ları (Mekanik PDF'ten alındı)
  team/               → Üye fotoğrafları
  sponsors/           → Sponsor logoları
```

### Nereyi değiştirmeliyim?

| İstediğin                     | Dosya                          |
|------------------------------|--------------------------------|
| Renkleri değiştirmek         | `css/base.css` → `:root`       |
| Menüye sayfa eklemek         | `js/components.js` → `NAV`     |
| E-posta / sosyal medya       | `js/components.js` → `CONTACT` |
| Logo renkleri / çizimi       | `js/logo.js`                   |
| Sponsor eklemek / logo koymak | Logoyu `assets/img/sponsors/` içine koy, `js/sponsors.js` → `SPONSORS` |
| Bir sayfanın görünümü        | `css/pages/<sayfa>.css`        |

### Yeni sayfa eklemek

1. Mevcut bir sayfayı (ör. `takim.html`) kopyala, içeriği değiştir.
2. `css/pages/` altına yeni bir CSS dosyası aç ve `<head>` içinde bağla.
3. `js/components.js` içindeki `NAV` listesine ekle.

## VS Code'da çalıştırma

1. Klasörü VS Code ile açın.
2. **Live Server** eklentisini kurun (Ritwick Dey).
3. `index.html` üzerinde sağ tık → **Open with Live Server**.

> Not: Header ve footer JavaScript ile eklendiği için dosyayı çift tıklayıp açmak yerine
> Live Server kullanın.

## Yapılacaklar

- [ ] Gerçek araç fotoğrafları (`.placeholder` kutuları yerine `<img>`)
- [ ] Logonun orijinal vektör dosyası (varsa `components.js` içindeki SVG ile değiştirilir)
- [ ] Araç teknik verileri, takım üyeleri, sponsor logoları
- [ ] İletişim formunu bir servise bağlama (ör. Formspree) — şu an sadece demo
- [ ] Sosyal medya bağlantıları
- [ ] Yayına alma (GitHub Pages / Netlify / Vercel — hepsi ücretsiz)
