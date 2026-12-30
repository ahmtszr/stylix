# Stylix — 4 Parçalık Yapım Planı

Proje adı: **Stylix** (npm adı: `stylix`, JS globali: `window.Stylix`).
Proje: Tailwind (utility-first) + Bootstrap (bileşen) karışımı, saf SCSS tabanlı
bir UI kütüphanesi. Her parça tamamlanıp doğrulandıktan sonra sıradaki başlanır.
Baştan sona tek seferde yapılmaz.

## Parça 1 — Temel / Foundation ✅ (bu parça)

Amaç: Kırık build'i onar, eksik katmanı tamamla, üzerine inşa edilebilecek
temiz bir temel bırak.

- [x] Sass 2.3.0 uyumluluğu: `color.lightness()` → `color.channel(..., $space: hsl)`,
      `map-keys()` → `map.keys()`, `if()` → `@if` ataması
      (`_buttons.scss`, `_badge.scss`, `_grid.scss`)
- [x] Eksik utilities katmanı: `display`, `flex`, `spacing`, `text`, `colors`
      (tümü `abstracts/_variables.scss` token'larından üretiliyor, responsive varyantlar dahil)
- [x] Küçük bug düzeltmeleri: `_forms.scss` `.is-valid` çakışması,
      `_badge.scss` outline varyantının tüm renkler için üretilmesi,
      `_grid.scss` responsive sütunlarda eksik `padding-inline`
- [x] JS iskeleti: `src/js/stylix.js` — yalnızca tema modülü
      (localStorage + `prefers-color-scheme` + `[data-theme-toggle]`)
- [x] Demo: geçici inline `<style>`/`<script>` kaldırıldı, `.container` ve
      utilities bölümleri eklendi
- [x] Proje hijyeni: `package.json` (sass ^2.3.0, `build`/`watch`/`clean` script'leri),
      `.gitignore`, `README.md`, bu dosya

Doğrulama: `npm run build:css` → exit 0, uyarı yok, `dist/css/main.css`
utilities içeriyor, `node --check src/js/stylix.js` temiz.

## Parça 2 — Etkileşim + Bileşen Genişletme ✅

- JS modülleri (aynı `stylix.js` içinde, tema modülüne ek, tek document
  delegation ile): dropdown, modal (odak hapsi + geri yükleme), navbar toggler,
  alert kapatma, tabs, accordion, toast (otomatik kapanma), offcanvas
- Yeni bileşenler: spinner, progress, pagination, tabs, accordion, tooltip
  (CSS-only), breadcrumb, table, list-group, toast, offcanvas
- Demo: bileşen başına bölüm, her sınıf için canlı örnek

Doğrulama: `npm run build:css` exit 0; demo'daki 149 sınıfın tamamı derlenmiş
CSS'te; jsdom ile 24 fonksiyonel tıklama/klavye testi geçti (dropdown, modal,
navbar, tabs, accordion, toast, offcanvas, alert, tema).

## Parça 3 — Dokümantasyon + Kalite ✅

- `docs/` showcase sayfası: bileşen kataloğu (canlı örnek + kopyalanabilir
  kod), token tabloları, arama filtresi, canlı breakpoint göstergesi
- Erişilebilirlik denetimi + düzeltmeler: kontrast tablosu (`$text-on-colors`,
  AA >= 4.5:1), `prefers-reduced-motion`, toast taşma düzeltmesi, sekmeler ve
  dropdown için ok tuşu desteği — `docs/accessibility.md`
- Responsive test matrisi: `docs/responsive-testing.md`
- Theming rehberi: `docs/theming.md` + docs sayfasında canlı örnek
- Build iyileştirmeleri: `build:expanded` (okunabilir CSS), `build` (ikisi),
  `npm run verify` (bağımlılıksız doğrulama script'i: class kapsaması,
  kontrast, token güncelliği, media query'ler, aria/input denetimi)

Doğrulama: `npm run verify` exit 0; jsdom klavye testleri 6/6, önceki
fonksiyonel testler 24/24 hâlâ geçiyor.

## Parça 4 — Teslim & Yayın (son parça) ✅

- Paketleme: `build:js` → `dist/js/stylix.js`, `exports`/`files`,
  sürüm 1.0.0, `prepublishOnly` (verify), LICENSE (MIT), CHANGELOG
- Kullanıcı tarafından eklenecekler için hazır dikişler:
  `docs/integrations.md` (GitHub adımları, npm yayınlama),
  `.github/workflows/ci.yml` + `deploy-pages.yml`
- Final QA: temiz kurulum (`npm ci`) + verify exit 0, jsdom 30/30,
  HTTP smoke test 7/7 dosya 200, `npm pack --dry-run` (8 dosya, 49.9 kB)

**Kullanıcı eylemleri (projeden bağımsız):** `git init` + repo push,
`package.json`'a gerçek `repository`/`homepage` adresleri, npm'de paket adı
kontrolü.

## Mimari notlar

- Token kaynağı tek yer: `src/scss/abstracts/_variables.scss` (Sass map'leri).
  `_root.scss` bunları CSS değişkenine çevirir; bileşenler/utility'ler
  doğrudan CSS değişkeni kullanır.
- Mobile-first: `respond-to()` / `respond-down()` mixin'leri.
- Katman sırası (`main.scss`): abstracts → base → layout → components → utilities.
