# Erişilebilirlik Denetimi (Parça 3)

Bu belge, Parça 3 denetiminde bulunan sorunlar ve düzeltmeleri kaydeder.
Otomatik denetimler `npm run verify` ile çalışır (class kapsaması, kontrast,
aria-label / input etiketi kontrolü).

## Düzeltmeler

| # | Sorun | Etki | Düzeltme |
|---|---|---|---|
| 1 | Beyaz metin `success` (3.30:1), `info` (2.77:1), `warning` (2.15:1) üzerinde WCAG AA normal (< 4.5:1) altında | Buton/rozet/progress metni okunmuyor | `$text-on-colors` tablosu: kontrastı geçen koyu metin; `npm run verify` kontrastı denetler |
| 2 | `prefers-reduced-motion` desteği yok | Hareket hassasiyeti olan kullanıcılar | `base/_reduced-motion.scss`: animasyon/transition süresi ~0 |
| 3 | `.toast` 20rem min-width 320px ekranlarda taşıyordu | Yatay kayma | `width: min(24rem, 100%)` |
| 4 | Sekmelerde klavye gezinmesi yoktu | Klavye kullanıcıları sekmeleri tab'la geçmek zorundaydı | `ArrowLeft/Right`, `Home`, `End` desteği (odaklanan sekme aktif olur) |
| 5 | Dropdown'da ok tuşlarıyla öğeye geçmek yoktu | Klavye ile menü kullanımı yavaş | `ArrowDown` ilk, `ArrowUp` son öğeye odaklanır |
| 6 | Demo'daki input-group input'unun etiketi yoktu | Ekran okuyucu adı yok | `aria-label` eklendi; verify script'i etiketsiz input'u yakalar |

## Klavye etkileşimleri

| Bileşen | Tuş | Davranış |
|---|---|---|
| Dropdown | `Enter`/`Space`, `ArrowDown`/`ArrowUp`, `Escape` | Açma, ilk/son öğeye odak, kapatma (odak toggle'a döner) |
| Modal | `Escape`, `Tab` | Kapatma, odak hapsi |
| Offcanvas | `Escape` | Kapatma |
| Sekmeler | `ArrowLeft/Right`, `Home`, `End` | Sekme gezinme + aktivasyon |
| Akordiyon | `Enter`/`Space` | Açma/kapama (native button) |
| Navbar | `Enter`/`Space` | Menü açma/kapama (native button) |
| Tooltip | `Tab` (odaklanabilir öğede) | `focus-visible` ile görünür |

## Kurallar (yeni HTML yazarken)

- `.btn-close` butonlarının her zaman `aria-label`'ı olmalı.
- Her `<input>`'un `for` ile bağlı `<label>`'ı veya `aria-label`'ı olmalı.
- `data-tooltip` yalnızca odaklanabilir öğelere (buton, bağlantı).
- Spinner'da `role="status"` + `.visually-hidden` metin kullan.
- Görünmez durumları `display: none` ile yönet (dropdown, tab-pane, modal);
  `visibility` sadece `.visible/.invisible` utility'lerinde.
- Renkli arka planlara metin eklerken kontrastı kontrol et:
  `npm run verify` dolu renkler için otomatik denetler.

## Kapsam dışı (bilinçli)

- Otomatik ekran okuyucu testi bu ortamda yapılamadı (headless tarayıcı yok).
  Parça 4 QA'sında NVDA/VoiceOver ile manuel tur önerilir.
- `:focus` yerine `:focus-visible` tercih edildi; fare ile tıklamada
  odak çerçevesi gösterilmez, klavyede her zaman görünür.
