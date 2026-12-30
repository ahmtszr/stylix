# Entegrasyonlar — GitHub ve npm

Bu kütüphane yalnızca frontend (CSS + JS) içerir. Bu belge, GitHub ve npm
bağlantıları için adımları listeler. Kütüphane tarafı tamamlandı;
aşağıdakiler kullanıcı kararına bağlıdır.

## 1. GitHub bağlantısı

Repo kökünde (`.github/` dizisinin olduğu yerde):

```bash
cd stylix-project
git init
git add .
git commit -m "Stylix 1.0.0"
git branch -M main
git remote add origin https://github.com/ahmtszr/stylix.git
git push -u origin main
```

Repo açtıktan sonra `package.json`'a şunları ekle (yer tutucu değil, gerçek adres):

```json
"repository": { "type": "git", "url": "git+https://github.com/ahmtszr/stylix.git" },
"homepage": "https://ahmtszr.github.io/stylix/docs/",
"bugs": { "url": "https://github.com/ahmtszr/stylix/issues" }
```

Hazır iş akışları (`.github/workflows/`):

- `ci.yml` — her push/PR'da `npm ci` + `npm run verify` çalıştırır.
- `deploy-pages.yml` — `main`'e push'ta build alıp `docs/`'u GitHub Pages'e
  gönderir. Repo **Settings → Pages → Source: GitHub Actions** seçilmeli.

Not: `dist/` ve `node_modules/` `.gitignore`'da; Pages iş akışı build'i
CI içinde üretir, repoda derlenmiş dosya tutmaya gerek yok.

## 2. npm yayınlama (opsiyonel)

- Paket adı `stylix` genel bir addır; `npm search stylix` ile müsaitliği
  kontrol et. Müsait değilse adı değiştir veya scoped kullan:
  `"name": "@kullanici/stylix"`.
- `npm pack --dry-run` ile pakete girecek dosyaları gör (`files: ["dist"]`).
- `npm publish` — `prepublishOnly` otomatik `npm run verify` çalıştırır;
  doğrulama geçmezse yayın durur.
