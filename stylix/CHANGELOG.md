# Değişiklik Günlüğü

Bu proje [Keep a Changelog](https://keepachangelog.com/tr-TR/1.1.0/) biçimine
ve [SemVer](https://semver.org/lang/tr/) sürümleme kuralına uyar.

## [Sürümde değil] - 2026-12-30

### Eklenenler

- Vurgu (accent) temaları: `data-accent` / `Stylix.setAccent()` ile
  `--color-primary` derleme olmadan değişir; tüm renk bileşenleri
  `var(--color-*)` kullanmaya geçirildi. Vurgu kontrastı `npm run verify`
  ile denetlenir.
- Yeni bileşenler: Zaman Çizelgesi (timeline) ve Komut Paneli
  (Ctrl/Cmd+K, canlı filtre, klavye gezinmesi).
- İkinci örnek proje: `examples/panel/` (yönetici paneli).
- Üçüncü örnek proje: `examples/form-builder/` (araç paletli, canlı
  önizlemeli form oluşturucu; telefon/TC Kimlik No biçimleme ve
  doğrulama, HTML/JSON dışa aktarma, şablonlar).
- Kılavuz: `docs/guide.md` (Bootstrap/Tailwind karşılaştırması, avantajlar,
  mimari, bileşen/utility kataloğu, SSS).

### Düzeltilenler

- Modal/offcanvas içindeki `data-toast-target` butonları artık toast'ı
  gösterip modalı/offcanvas'ı da kapatıyor.
- Demo tablosunda Parça 3/4 durumları tamam olarak güncellendi.

## [1.0.0] - 2026-12-29

İlk kararlı sürüm. Dört parçalık yapım tamamlandı.

### Parça 1 — Temel

- Token tabanlı SCSS mimarisi: `abstracts` (variables/mixins), `base`
  (root/reset/typography), `layout` (container/12 sütunlu grid)
- Utilities katmanı: display, flex, spacing, text, colors — responsive varyantlarla
- Sass 2.3 uyumluluğu düzeltmeleri, kırık build onarımı
- Tema JS'i (localStorage + `prefers-color-scheme`)

### Parça 2 — Etkileşim + Bileşenler

- JS modülleri: dropdown, modal (odak hapsi), navbar, alert, tabs, accordion,
  toast, offcanvas — tek document delegation ile
- Yeni bileşenler: spinner, progress, pagination, tabs, accordion, breadcrumb,
  table, list-group, toast, offcanvas, tooltip

### Parça 3 — Dokümantasyon + Kalite

- `docs/` showcase: canlı örnekler, kopyalanabilir kod, token tabloları, arama
- Erişilebilirlik denetimi: WCAG AA kontrast tablosu, `prefers-reduced-motion`,
  klavye gezinmesi (sekmeler/dropdown)
- `npm run verify` doğrulama script'i; expanded CSS çıktısı

### Parça 4 — Teslim

- `dist/js/stylix.js` derleme çıktısı, `exports` haritası, `files`, `prepublishOnly`
- LICENSE (MIT), bu değişiklik günlüğü
- GitHub CI/Pages iş akışları (`.github/workflows/`)
- Entegrasyon şablonları: `docs/integrations.md` (GitHub, npm)

### Not

Yayın öncesi proje adı **Stylix** olarak değiştirildi: npm adı `stylix`,
JS globali `window.Stylix`, derleme çıktısı `dist/js/stylix.js`.
npm'de `stylix` müsaitliğini yayınlamadan önce kontrol et; müsait değilse
scoped bir ad kullan (örn. `@kullanici/stylix`).
