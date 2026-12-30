# Stylix

Saf SCSS tabanlı bir UI kütüphanesi. Token'lar tek yerden yönetilir
(`src/scss/abstracts/_variables.scss`), bileşenler ve utility'ler CSS
değişkenleri üzerinden temaya duyarlıdır (açık / karanlık mod).

## Durum

**Sürüm 1.0.0 — 4 parça da tamam.** Paketleme, dokümantasyon ve doğrulama
hazır. Plan: [`PLAN.md`](PLAN.md) · Değişiklikler: [`CHANGELOG.md`](CHANGELOG.md)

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
               table, list-group, toast, offcanvas, tooltip
  utilities/   display, flex, spacing, text, colors
src/js/        stylix.js (tema, dropdown, modal, navbar, alert, tabs,
               accordion, toast, offcanvas)
src/demo/      index.html — canlı örnek sayfası
```

## Demo'yu görme

```bash
npm run build:css
# Bir statik sunucu ile src/demo/index.html aç:
npx serve .   # veya: python3 -m http.server
```

## Örnek web projesi

`examples/kitabevi/` — navbar, card, modal, tabs, accordion, offcanvas
(sepet), toast, tablo ve form ile çalışan küçük bir kitapçı sayfası.
Build sonrası `stylix/` kökünden servis edip `examples/kitabevi/` adresini aç.
