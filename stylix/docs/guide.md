# Stylix Kılavuzu

Stylix nedir, Bootstrap ve Tailwind'den nasıl ayrılır, ne işe yarar ve
neler yapılabilir? Bu belge, kütüphanenin kısa tanıtımının ötesine geçen
detaylı cevaptır. Bileşen bazında canlı örnekler için `docs/index.html`,
tema detayları için `docs/theming.md`, erişilebilirlik denetimi için
`docs/accessibility.md` belgesine bak.

## 1. Stylix nedir?

Stylix, saf SCSS ile yazılmış, **sıfır bağımlılıklı** bir UI kütüphanesidir.
Bootstrap'in bileşen ağırlıklı yaklaşımını ve Tailwind'in utility-first
yaklaşımını tek bir kütüphanede birleştirir ama ikisinin de kopyası ya da
karışımı değildir; bilinçli olarak dar bir kapsamda, tek bir token
kaynağından üretilen bileşenler ve utility'lerden oluşur.

- Sürüm: **1.0.0** (4 parçalık yapım tamamlandı)
- Lisans: MIT
- Paket adı: `stylix` (npm yayınlama için `publishConfig` hazır)
- Tek derleme bağımlılığı: `sass`
- Çıktı: `dist/css/main.css` (sıkıştırılmış), `dist/css/main-expanded.css`
  (okunabilir), `dist/js/stylix.js`

## 2. Mimari nasıl çalışır?

```
src/scss/
  abstracts/   variables + mixins            (CSS çıktısı üretmez)
  base/        root (token -> CSS değişkeni), reset, typography,
               reduced-motion
  layout/      container, grid
  components/  21 bileşen
  utilities/   display, flex, spacing, text, colors

src/js/        stylix.js — tek click/keydown delegation'ı
```

1. **Tokenlar önce Sass map'lerinde tanımlanır** (`abstracts/_variables.scss`):
   renkler, gri tonları, boşluk ölçeği, tipografi, breakpoint'ler, radius,
   gölgeler, vurgu (accent) temaları.
2. **`base/_root.scss` map'leri CSS değişkenine çevirir**: `--color-primary`,
   `--spacing-4`, `--radius-base`, `--on-primary` gibi. Bileşenler ve
   utility'ler yalnızca bu değişkenleri kullanır.
3. **JS tek dinleyiciyle çalışır:** `stylix.js`, tüm etkileşimleri (dropdown,
   modal, tabs, accordion, toast, offcanvas, komut paneli, tema/vurgu)
   tek bir `click` ve tek bir `keydown` dinleyicisiyle yönetir. Bileşen
   başına `init()` çağrısı gerekmez; sonradan DOM'a eklenen HTML de
   otomatik çalışır.
4. **Doğrulama kodun parçasıdır:** `npm run verify` derleme + 8 denetim
   çalıştırır (aşağıda).

## 3. Bootstrap ve Tailwind ile karşılaştırma

| Konu | Bootstrap 5.3 | Tailwind CSS | Stylix |
|---|---|---|---|
| Yaklaşım | Bileşen ağırlıklı | Utility-first (bileşen yok) | Bileşen + utility birlikte |
| Hazır bileşen | Evet, geniş katalog | Yok (utility ile kendin yaparsın) | 21 bileşen |
| JavaScript | Ayrı JS paketi, veri özniteliğiyle başlatılır | Yok (saf CSS) | Tek dosya, tek delegation, init gerekmez |
| Temalama | CSS değişkenleri + renk modları var; yapılandırma derleme öncesi | Yapılandırma dosyası / CSS tabanlı tema; JIT ile derlenir | Runtime accent (`data-accent`) + karanlık mod; derleme gerekmez |
| Karanlık mod | `data-bs-theme` | `dark:` varyantı | `data-theme`, sistem tercihini takip eder, `localStorage` |
| Derleme | Önceden derlenmiş CSS de hazır | JIT / Oxide derleyici | `sass` ile `npm run build` |
| Erişilebilirlik denetimi | Dokümante edilmiştir, otomatik kapı yok | Yok | `npm run verify`: AA kontrastı, sınıf kapsaması, aria denetimi |
| Özel bileşenler | Yok (örn. komut paneli, timeline) | Yok | Komut paneli (Ctrl+K), timeline |
| Dokümantasyon dili | İngilizce | İngilizce | Türkçe (dokümantasyon, demo, örnekler) |
| Ekosistem / olgunluk | Çok büyük | Çok büyük | Küçük ve yeni — bilinçli dar kapsam |

Bu tablo, ikisinin de güçlü yönlerini küçümsemek için değil; Stylix'in
hangi boşluğu hedeflediğini göstermek için hazırlanmıştır.

## 4. Farklar detaylı

### 4.1 Derlemeden sonra değişen vurgu (accent) teması

Renk bileşenleri (buton, rozet, alert, progress, pagination, form…) artık
Sass'taki sabit renk değerini değil, `var(--color-*)` değişkenini kullanır.
Bu yüzden:

```html
<html data-accent="ocean">  <!-- ocean | forest | sunset | rose -->
```

veya

```js
Stylix.setAccent("forest"); // "default" varsayılan indigo'ya döner
```

sayfadaki tüm birincil renkleri **yeniden derlemeden** değiştirir. Seçim
`localStorage`'da saklanır; `<button data-accent="ocean">` ile de
değiştirilebilir. Karanlık moddan bağımsız çalışır (ikisi birlikte
kullanılabilir).

Bootstrap 5.3 de CSS değişkeni kullanır, ancak hazır, tek satırlık vurgu
teması sunmaz; Tailwind'de tema değişimi yapılandırma dosyası ve yeniden
derleme ister. Ayrıca Stylix'in tüm vurgu renkleri, beyaz metinle
WCAG AA kontrastını (`>= 4.5:1`) sağlamak için seçildi ve `npm run verify`
bunu otomatik denetler.

### 4.2 Tek token kaynağı

Renk, boşluk, tipografi, radius ve breakpoint yalnızca bir yerde
tanımlanır. Bir token'ı değiştirmek tüm kütüphaneyi günceller; derleme
sonrası `:root` üzerine yazarak da aynı değişkenler değiştirilebilir
(`docs/theming.md`, Yöntem 1). Tek bir öğe için bile değişken
kapsamını daraltmak mümkündür:

```html
<div style="--color-primary: #7c3aed;">
  <button class="btn btn-primary">Mor birincil</button>
</div>
```

### 4.3 Bileşen + utility birlikte

Tailwind'de modal, tabs, accordion gibi bileşenler yoktur; her şeyi
utility sınıflarıyla elle kurmak gerekir. Bootstrap'te utility'ler var
ama kütüphane bileşen ağırlıklıdır. Stylix, ikisini aynı token setinden
sunduğu için hem hızlı prototipleme hem de hazır etkileşimli bileşenler
tek çıktıda gelir. Utility'ler responsive varyantlarda infix ortada
yer alır: `p-md-4`, `d-lg-flex`, `text-md-center`.

### 4.4 Tek JS delegation'ı ve dinamik HTML

`stylix.js` tek bir `click` ve tek bir `keydown` dinleyicisi kullanır.
Dinamik olarak eklenen HTML (ör. AJAX ile gelen liste) için yeniden
başlatma gerekmez. Ayrıca `window.Stylix` üzerinden programatik API de
mevcuttur:

| Çağrı | Ne yapar? |
|---|---|
| `Stylix.setTheme("dark" \| "light")` / `getTheme()` | Karanlık/açık mod |
| `Stylix.setAccent("ocean" \| … \| "default")` / `getAccent()` | Vurgu teması |
| `Stylix.openModal(el)` / `closeModal()` | Modal aç/kapat |
| `Stylix.openOffcanvas(el)` / `closeOffcanvas()` | Yan panel aç/kapat |
| `Stylix.openCommandPalette(el)` / `closeCommandPalette()` | Komut paneli |
| `Stylix.showToast(el)` / `hideToast(el)` | Bildirim göster/gizle |

İlgili öznitelikler: `data-theme-toggle`, `data-accent`,
`data-modal-open`/`data-modal-close`, `data-offcanvas-open`/
`data-offcanvas-close`, `data-tab-target`, `data-accordion-target`,
`data-toast-target`/`data-toast-close`, `data-command-palette-open`.

### 4.5 Erişilebilirlik, doğrulama kapısına gömülü

`npm run verify` şunları denetler:

1. Derleme çıktılarının varlığı ve doluluğu
2. Demo ve dokümantasyon HTML'indeki her sınıfın derlenmiş CSS'te olması
3. `$colors` + `$text-on-colors` eşleşmelerinin WCAG AA kontrastı
4. Accent renklerinin beyaz metinle AA kontrastı
5. Dokümantasyon token tablosunun güncel olması
6. Tüm breakpoint media query'lerinin varlığı
7. `.btn-close` butonlarında `aria-label`, input'larda etiket denetimi

JS/CSS tarafında ayrıca: modal'da odak hapsi ve kapanınca odağı
tetikleyiciye iade, tabs/dropdown'da ok tuşu gezinmesi, `Escape` ile
kapatma, `prefers-reduced-motion` desteği, alert'lerde
`alert-dismissible` davranışı ve formlarda `is-valid` / `is-invalid` /
`was-validated` doğrulama stilleri vardır.

### 4.6 Bootstrap/Tailwind'in çekirdeğinde olmayanlar

- **Komut paneli (Ctrl/Cmd+K):** Canlı filtre, ok tuşlarıyla gezinme,
  Enter ile seçim, Esc ile kapatma. Panel ve form oluşturucu örneklerinde
  gezinme için kullanılır.
- **Zaman çizelgesi (timeline):** `.done` (tamamlandı) ve `.active`
  (güncel) durumları, renk varyantlarıyla nokta rengi değişimi.

### 4.7 Türkçe dokümantasyon ve örnekler

Dokümantasyon (`docs/index.html`), demo (`src/demo/index.html`) ve üç
örnek proje tamamen Türkçe hazırlandı: kitapçı, yönetici paneli ve form
oluşturucu. Bir kullanıcı, kütüphaneye girer girmez çalışan bir şey
görebilir.

## 5. Avantajlar ve kullanım senaryoları

### Ne için iyi?

- **Küçük ve orta ölçekli siteler, landing page'ler, bloglar:** Hazır
  bileşen + utility ile hızlı görünüm; framework kurmak gerekmez.
- **Admin panel / dashboard:** Kart, tablo, tabs, progress ve timeline
  yeterli; komut paneli ile hızlı gezinme eklenebilir (bkz.
  `examples/panel/`).
- **Form ağırlıklı sayfalar:** Form bileşenleri (floating label,
  input-group, doğrulama stilleri) ve form oluşturucu örneği, form
  kurmayı referans verir.
- **Eğitim ve prototipleme:** Saf SCSS + tek JS dosyası, neyin nasıl
  çalıştığını okuyup öğrenmeyi kolaylaştırır; Tailwind'in JIT
  derleyicisi veya Bootstrap'in paket yapısı gerekmez.
- **Kullanıcı tercihi önemli sayfalar:** Vurgu + karanlık mod, kullanıcının
  tarayıcısını yeniden yüklemeden seçimi değiştirmesini sağlar.

### Ne için uygun değil?

- **Büyük, çok markalı tasarım sistemleri:** Tema varyasyonları sınırlıdır;
  her marka için ayrı accent eklemek `$accents` map'ine giriş eklemekle
  mümkündür ama marka başına kapsamlı tema desteği hedef değildir.
- **JIT performans beklentisi:** Tailwind gibi kullanılmayan sınıfları
  budayan bir derleyici yoktur; `dist/css/main.css` tüm kütüphaneyi
  içerir. Gerekirse `main.scss`'den yalnızca ihtiyacın olan katmanları
  içe aktararak kendi çıktını üretebilirsin (`docs/theming.md`, Yöntem 2).
- **Framework entegrasyonu:** React/Vue/Angular için hazır bileşen
  kütüphanesi yoktur; ancak CSS + `data-*` öznitelikleri framework
  dışında da kullanılabilir.
- **Geniş ekosistem beklentisi:** Bootstrap/Tailwind kadar topluluk,
  eklenti ve hazır şablon yoktur. Stylix, dar kapsamı bilinçli bir
  seçimdir.

## 6. Ne yapılabilir? Bileşen ve utility kataloğu

### Bileşenler (21)

| Grup | Bileşenler |
|---|---|
| Temel | Buton, Rozet, Alert, Kart, Form, Navbar, Dropdown, Modal |
| Etkileşim | Spinner, Progress, Sayfalama, Sekmeler, Akordiyon, Fırınt Yazı (Breadcrumb), Tablo, Liste, Toast, Offcanvas, Tooltip |
| Yeni | Zaman Çizelgesi, Komut Paneli |

Form bileşenleri ayrıca: `form-control-sm` / `form-control-lg` boyutları,
`form-floating` (yüzer etiket), `input-group`, `form-range`, renkli
`form-control-*` sınırları, `is-valid` / `is-invalid` ve
`was-validated` doğrulama stilleri.

### Utility aileleri

- **Display:** `d-none`, `d-flex`, `d-md-block`, `visually-hidden`
- **Flex:** `flex-row`, `flex-wrap`, `justify-content-between`,
  `align-items-center`, `gap-4` (responsive varyantlar dahil)
- **Spacing:** `m-*`, `p-*`, `mt-*`, `px-*`, `mx-auto` (ölçek: 0–24)
- **Text:** `text-center`, `text-2xl`, `fw-bold`, `lh-tight`,
  `text-uppercase`, `text-truncate`
- **Colors:** `text-primary`, `bg-surface`, `border-danger`,
  `bg-gray-100` (tüm renkler + gri tonları)

### Örnek projeler

| Proje | Gösterdiği şey |
|---|---|
| `examples/kitabevi/` | Navbar + dropdown, arama/filtre/sayfalama, kart, modal detay, offcanvas sepet, toast, tabs, accordion, tablo, form |
| `examples/panel/` | Kenar menü, özet kartları, tabs + progress, kullanıcı tablosu, timeline, komut paneli, accent seçici, ayar formu |
| `examples/form-builder/` | Araç paletiyle form oluşturma, canlı önizleme, telefon/TC Kimlik No biçimleme ve doğrulama, HTML/JSON dışa aktarma, şablonlar |

## 7. Hızlı başlangıç

```bash
cd stylix
npm install
npm run build
python3 -m http.server 8000   # http://localhost:8000/docs/index.html
```

Sayfana eklemek için:

```html
<link rel="stylesheet" href="path/to/dist/css/main.css">
<script src="path/to/dist/js/stylix.js"></script>
```

Tema ve vurgu:

```html
<html lang="tr" data-theme="light" data-accent="ocean">
<button data-theme-toggle>Karanlık Moda Geç</button>
<button data-accent="forest">Orman</button>
```

## 8. Sık sorulan sorular

**Bootstrap'in yerine geçebilir mi?** Küçük ve orta ölçekli projelerde
evet; geniş bileşen kataloğu, ikon seti ve topluluk desteği bekliyorsan
hayır. Stylix'in amacı kapsamdan çok sadelik ve tema esnekliğidir.

**Tailwind'in yerine geçebilir mi?** Saf utility yazımı istiyorsan
Tailwind daha uygun; hazır bileşen + utility ikisini birden istiyorsan
Stylix daha hızlı başlangıç sağlar.

**JS olmadan çalışır mı?** Düzen, utility'ler, kart/tablo/form görünümü
ve tooltip (saf CSS) çalışır. Modal, tabs, accordion, dropdown, toast,
offcanvas ve komut paneli JS gerektirir.

**Rengi nasıl değiştiririm?** Üç yol: `data-accent` (hazır vurgular),
`:root` üzerine yazma, kendi `main.scss`'ini kurma. Ayrıntı:
`docs/theming.md`.

**Yeni bileşen ekleniyor mu?** Şu an yeni bileşen planı sabit değildir;
geri bildirimle genişletme hedeflenir (bkz. `CHANGELOG.md`, “Sürümde
değil” bölümü).

## 9. Daha fazla bilgi

- `docs/index.html` — canlı bileşen dokümantasyonu
- `docs/theming.md` — temalandırma rehberi
- `docs/accessibility.md` — erişilebilirlik denetimi
- `docs/responsive-testing.md` — responsive test matrisi
- `docs/integrations.md` — GitHub ve npm adımları
- `src/demo/index.html` — tüm bileşenlerin canlı demo sayfası
