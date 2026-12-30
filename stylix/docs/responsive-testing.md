# Responsive Test Matrisi (Parça 3)

Mobile-first yapı: temel stiller mobil için, `respond-to()` ile
`min-width` kırılımları eklenir. Breakpoint'ler `abstracts/_variables.scss`
içinde tanımlı; `npm run verify` derlenmiş CSS'te her breakpoint'in
media query'sini denetler.

## Breakpoint'ler

| Ad | min-width | Container max-width | Kontrol noktası |
|---|---|---|---|
| xs | — (temel) | tam genişlik | 320, 375px |
| sm | 576px | 540px | 576px |
| md | 768px | 720px | 768px |
| lg | 992px | 960px | 992px |
| xl | 1200px | 1140px | 1200px |
| xxl | 1400px | 1320px | 1400px |

## Otomatik denetimler (`npm run verify`)

- [x] Her breakpoint için `(min-width: …)` media query CSS'te var
- [x] Demo + docs HTML'indeki her class derlenmiş CSS'te var
- [x] Toast/offcanvas genişlikleri viewport'a sığıyor (`min(24rem, 100%)`, `min(20rem, 85vw)`)

## Manuel test kontrol listesi

Her genişlikte `src/demo/index.html` ve `docs/index.html` aç, şunları doğrula:

- [ ] **320–575px:** Navbar toggler ile açılır/kapanır; grid tek sütun;
      toast taşmaz; modal padding içinde kalır; tablo yatay kayar (`.table-responsive`)
- [ ] **576–767px:** Container 540px'e sabitlenir; `d-sm-*` sınıfları devreye girer
- [ ] **768px+:** `col-md-*` iki sütuna geçer; `d-none d-md-block` görünür olur;
      `text-md-start` sola hizalanır
- [ ] **992px+:** Navbar menüsü toggler olmadan görünür; `col-lg-*` üç sütuna geçer
- [ ] **1200px+ / 1400px+:** Container genişler, içerik kenarlara yapışmaz
- [ ] **Yatay kayma yok:** Sayfayı yatay kaydırmak mümkün değil (320px dahil)
- [ ] **Karanlık mod:** Her genişlikte `data-theme="dark"` ile yeniden kontrol

## Canlı kontrol

Docs sayfasının üstündeki rozet, pencere genişliği değişince aktif
breakpoint'i gösterir (`docs/docs.js`).

## Bilinen sınırlamalar

Bu ortamda headless tarayıcı olmadığı için görsel piksel testi otomatik
yapılamadı; yukarıdaki liste manuel tur için hazırlandı.
