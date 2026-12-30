# Örnek: Form Oluşturucu

Stylix form bileşenleriyle hazırlanmış küçük bir form oluşturucu. Veritabanı,
backend veya build adımı gerektirmez; `dist/` derlenmiş dosyalarını kullanır.

## Araçlar

- **Metin ve iletişim:** Metin, uzun metin, e-posta, telefon, TC Kimlik No,
  sayı, tarih, şifre
- **Seçim:** Açılır liste, radyo butonlar, onay kutusu, çoklu seçim,
  kaydırıcı, dosya
- **Düzen:** Başlık, açıklama metni, ayraç

## Özellikler

- Sol panelden alana tıkla, ortada canlı önizlemede görünsün; alana tıkla
  ve sağ panelden etiket, placeholder, yardım metni, zorunluluk, yüzer
  etiket, boyut, varsayılan değer, seçenekler ve min/max düzenle.
- Telefon alanı otomatik biçimlenir (`0(5__) ___ __ __`), TC Kimlik No
  yalnızca rakam alır ve resmi algoritmayla doğrulanır. E-posta, sayı ve
  şifre (en az 6 karakter) de doğrulanır.
- Şablonlar: İletişim Formu, Kayıt Formu, Anket, Boş Form.
- Gönderimde doğrulama yapılır; başarılı gönderimde değerler modalda
  özetlenir.
- Form HTML'i ve JSON şeması panoya kopyalanabilir, HTML dosyası indirilebilir.
- Form yapısı `localStorage`'da otomatik saklanır.

## Çalıştırma

```bash
# stylix/ kökünden
npm run build
python3 -m http.server 8000   # http://localhost:8000/examples/form-builder/
```

`index.html`, CSS/JS'i `../../dist/` yolundan yükler; bu yüzden sayfayı
`stylix/` kökünden servis etmek gerekir.

## Yapı

- `index.html` — palet, önizleme ve özellik paneli iskeleti
- `app.js` — şema, render, doğrulama, biçimlendirme, dışa aktarma
- `style.css` — yalnızca oluşturucu ızgarası stilleri
