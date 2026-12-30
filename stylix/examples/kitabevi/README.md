# Örnek: Nokta Kitabevi

Stylix bileşenleriyle hazırlanmış küçük, statik bir web sayfası. Veritabanı,
backend veya build adımı gerektirmez; `dist/` derlenmiş dosyalarını kullanır.

Kullanılan bileşenler: navbar (toggler + dropdown), hero, alert, breadcrumb,
form (input-group, select, check), kategori filtreleri, card, badge, modal,
tabs, list-group, progress, table, accordion, offcanvas (sepet), toast,
pagination, tooltip ve tema geçişi.

## Çalıştırma

```bash
# stylix/ kökünden
npm run build
python3 -m http.server 8000   # http://localhost:8000/examples/kitabevi/
# 8080 kullanılıyorsa (örn. Apache) farklı bir port seç: python3 -m http.server 8001
```

`index.html`, CSS/JS'i `../../dist/` yolundan yükler; bu yüzden sayfayı
`stylix/` kökünden servis etmek gerekir (dosyayı doğrudan tarayıcıda
açmak da çalışır, ancak `dist/` önceden derlenmiş olmalı).

## Yapı

- `index.html` — sayfa iskeleti ve tüm bileşen işaretlemeleri
- `app.js` — kitap verisi, arama/filtre/sayfalama, sepet, modal detayı, bülten formu
- `style.css` — yalnızca hero ve kitap kapaklarına özel stiller; bileşen
  stilleri tekrar tanımlanmaz, renkler Stylix token'larından okunur.
