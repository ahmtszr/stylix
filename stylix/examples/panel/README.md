# Örnek: Stylix Panel

Stylix bileşenleriyle hazırlanmış küçük bir yönetici paneli (dashboard)
örneği. Veritabanı, backend veya build adımı gerektirmez; `dist/`
derlenmiş dosyalarını kullanır.

Kullanılan bileşenler: navbar, breadcrumb, vurgu (accent) temaları,
card, badge, progress, tabs, list-group, tablo, modal, offcanvas,
zaman çizelgesi (timeline), komut paneli (Ctrl+K), form (range, check,
select), toast, pagination, alert.

## Çalıştırma

```bash
# stylix/ kökünden
npm run build
python3 -m http.server 8000   # http://localhost:8000/examples/panel/
```

`index.html`, CSS/JS'i `../../dist/` yolundan yükler; bu yüzden sayfayı
`stylix/` kökünden servis etmek gerekir.

## Yapı

- `index.html` — panel iskeleti ve tüm bileşen işaretlemeleri
- `app.js` — kullanıcı verisi, arama/sayfalama, modal detayı, bildirim ayarı
- `style.css` — yalnızca avatar baş harfi stili
