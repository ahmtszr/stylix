# Stylix

Saf SCSS tabanlı bir UI kütüphanesi. Token'lar tek yerden yönetilir
(`src/scss/abstracts/_variables.scss`), bileşenler ve utility'ler CSS
değişkenleri üzerinden temaya duyarlıdır (açık / karanlık mod).

## Durum

**Sürüm 1.0.0 — 4 parça da tamam.** Paketleme, dokümantasyon ve doğrulama
hazır. Plan: [`PLAN.md`](PLAN.md) · Değişiklikler: [`CHANGELOG.md`](CHANGELOG.md)
· Kılavuz (farklar, avantajlar, ne yapılabilir): [`docs/guide.md`](docs/guide.md)

GitHub bağlantısı için:
[`docs/integrations.md`](docs/integrations.md)

## Kurulum ve kullanım

```bash
npm install
npm run build       # dist/css/main.css + main-expanded.css + dist/js/stylix.js
npm run build:css   # yalnızca minify edilmiş CSS
npm run watch:css   # değişiklikte otomatik derleme
npm run verify      # build + class/kalite/erişilebilirlik denetimleri
npm run clean       # dist/ kaldırır
```

Derlenen dosyaları sayfana ekle:

```html
<link rel="stylesheet" href="path/to/dist/css/main.css">
<script src="path/to/dist/js/stylix.js"></script>
```

Dokümantasyon: `docs/index.html` (build sonrası bir statik sunucuyla aç).
npm ile kurulumda `stylix/css` ve `stylix/js` alt yolları da kullanılabilir.

## Kullanım örneği

```html
<div class="container py-5">
  <div class="row gap-4">
    <div class="col-12 col-md-6">
      <div class="card">
        <div class="card-body">
          <h3 class="card-title">Başlık</h3>
          <p class="text-muted">text-muted, col-md-6, gap-4 utility'leri.</p>
          <button class="btn btn-primary" type="button">Tıkla</button>
        </div>
      </div>
    </div>
  </div>
</div>
```

Tema değişimi: `<button data-theme-toggle>` ile veya
`window.Stylix.setTheme("dark")` ile. Tercih `localStorage`'da saklanır.

## Katmanlar

```
src/scss/
  abstracts/   variables + mixins (CSS çıktısı üretmez)
  base/        root (token → CSS değişkeni), reset, typography
  layout/      container, grid
  components/  buttons, badge, alert, cards, forms, navbar, dropdown, modal,
               spinner, progress, pagination, tabs, accordion, breadcrumb,
               table, list-group, toast, offcanvas, tooltip, timeline,
               command-palette
  utilities/   display, flex, spacing, text, colors
src/js/        stylix.js (tema + vurgu, dropdown, modal, navbar, alert, tabs,
               accordion, toast, offcanvas, komut paneli)
src/demo/      index.html — canlı örnek sayfası
```

## Bootstrap ve Tailwind'den farkları

Stylix, ikisinin de kopyası ya da karışımı değildir; bilinçli olarak dar
bir kapsamda, saf SCSS ile yazılmıştır. Gerçek farklar şunlardır:

- **Derlemeden sonra değişen vurgu (accent) teması:** Renkler tek bir
  Sass map'inden (`abstracts/_variables.scss`) CSS değişkenlerine çevrilir
  ve tüm renk bileşenleri `var(--color-*)` kullanır. Bu yüzden
  `<html data-accent="ocean">` veya `Stylix.setAccent("ocean")` ile
  birincil renk, sayfayı yeniden derlemeden tüm bileşenlerde değişir
  (hazır vurgular: ocean, forest, sunset, rose; seçim `localStorage`'da
  saklanır). Bootstrap 5.3 de CSS değişkeni kullanır ama böyle hazır,
  tek satırlık vurgu teması sunmaz; Tailwind'de tema değişimi yapılandırma
  dosyası ve yeniden derleme gerektirir.
- **Bileşen + utility birlikte, tek token kaynağı:** Tailwind yalnızca
  utility sınıfları verir (modal, tabs gibi bileşenler yoktur); Bootstrap
  bileşen ağırlıklıdır. Stylix, 21 bileşeni (buton, modal, tabs,
  accordion, offcanvas, komut paneli…) ve utility'leri aynı token'larla
  tek bir CSS çıktısında sunar.
- **Sıfır bağımlılık, tek JS delegation'ı:** Tek `devDependency` `sass`'tir.
  `stylix.js`, tüm etkileşimleri tek bir `click`/`keydown` dinleyicisiyle
  yönetir; bileşen başına `init()` çağrısı gerekmez, dinamik eklenen
  HTML de otomatik çalışır. Bootstrap'in JS paketi bileşen başına
  başlatma ister; Tailwind'de JS bileşeni zaten yoktur.
- **Erişilebilirlik, doğrulama script'ine gömülü:** `npm run verify`,
  tüm renk ve vurgu eşleşmelerinin WCAG AA kontrastını, demo/docs'taki
  her sınıfın derlenmiş CSS'te varlığını, breakpoint'leri ve
  `aria-label` eksiklerini denetler. Modal'da odak hapsi, tabs/dropdown'da
  klavye gezinmesi ve `prefers-reduced-motion` desteği kütüphaneye dahildir.
- **Bootstrap/Tailwind'in çekirdeğinde olmayan bileşenler:** Komut paneli
  (Ctrl/Cmd+K, canlı filtre + klavye gezinmesi) ve zaman çizelgesi
  (timeline), birinci sınıf bileşen olarak gelir.
- **Türkçe dokümantasyon ve örnekler:** Dokümantasyon, demo ve üç örnek
  proje (`examples/kitabevi/`, `examples/panel/`, `examples/form-builder/`)
  Türkçe hazırlandı. Derinlemesine karşılaştırma: [`docs/guide.md`](docs/guide.md).

Dürüst not: Stylix, Bootstrap/Tailwind kadar olgun, hızlı ya da geniş bir
ekosisteme sahip değildir; JIT derleme yoktur, bileşen sayısı bilerek
sınırlıdır. Amacı, küçük projelerde hızlıca kullanılabilecek, teması
kullanıcı tarafında değişebilen ve erişilebilirliği denetlenebilen sade
bir kütüphane olmaktır.

## Demo'yu görme

```bash
npm run build:css
# Bir statik sunucu ile src/demo/index.html aç:
npx serve .   # veya: python3 -m http.server
```

## Örnek web projesi

`examples/kitabevi/` — navbar, card, modal, tabs, accordion, offcanvas
(sepet), toast, tablo ve form ile çalışan küçük bir kitapçı sayfası.
`examples/panel/` — vurgu temaları, zaman çizelgesi, komut paneli ve
arama/sayfalamalı kullanıcı tablosu ile küçük bir yönetici paneli.
`examples/form-builder/` — araç paletinden (metin, e-posta, telefon,
TC Kimlik No, seçim, kaydırıcı vb.) canlı önizlemeli form oluşturucu;
doğrulama, HTML/JSON dışa aktarma ve şablonlar dahil.
Build sonrası `stylix/` kökünden servis edip `examples/` altındaki
adresleri aç.
