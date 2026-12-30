# Temalandırma Rehberi

## Nasıl çalışır?

Token'lar önce Sass map'leri olarak tanımlanır
(`src/scss/abstracts/_variables.scss`), sonra `base/_root.scss` onları
CSS değişkenlerine çevirir. Bileşenler ve utility'ler yalnızca CSS
değişkenlerini kullanır — bu sayede tema, derleme sonrası bile değiştirilebilir.

## Yöntem 1: CSS değişkeni üzerine yaz (önerilen)

Derlenmiş CSS'in altına kendi stilini ekle:

```css
:root {
  --color-primary: #7c3aed;
  --color-success: #059669;
  --radius-base: 1rem;
  --spacing-4: 1.25rem;
}
```

Tek bir öğe için de aynı değişkenler kullanılabilir:

```html
<div style="--color-primary: #7c3aed;">
  <button class="btn btn-primary">Mor birincil</button>
</div>
```

Önemli değişkenler: `--color-*`, `--spacing-*`, `--font-size-*`,
`--font-weight-*`, `--radius-*`, `--shadow-*`, `--background`,
`--surface`, `--text`, `--text-muted`, `--border`, `--input-bg`.

## Yöntem 2: Kendi main.scss'in

Sadece ihtiyacın olan katmanları içe aktar:

```scss
@use "abstracts/variables";
@use "abstracts/mixins";
@use "base/root";
@use "base/reset";
@use "base/typography";
@use "layout/container";
@use "layout/grid";
@use "components/buttons";
@use "components/cards";
@use "utilities/display";
@use "utilities/spacing";
```

Not: Sass `@use`'li map'ler dışarıdan parametre almaz; bu yüzden
renk/ölçek değişikliği için Yöntem 1 tercih edilir. Sass seviyesinde
tamamen yeni bir tema istiyorsan `_variables.scss`'i kopyala ve kendi
`main.scss`'inde o kopyayı kullan.

## Karanlık mod

- Manuel: `<html data-theme="dark">`
- Otomatik: sistem `prefers-color-scheme: dark` ise ve kullanıcı
  `data-theme="light"` demediyse karanlık uygulanır.
- Toggle: `<button data-theme-toggle>` — seçimi `localStorage`'da saklar,
  JS yoksa statik `data-theme` değeri geçerlidir.

## Kontrast

Dolu arka planlardaki metin rengi `$text-on-colors` tablosundan seçilir
ve WCAG AA normal (>= 4.5:1) için hesaplanır. Yeni bir renk eklerken
tabloda karşılığını da ekle; `npm run verify` kontrol eder.
