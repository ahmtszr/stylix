// Kütüphane JS'ini src/js/stylix.js -> dist/js/stylix.js kopyalar.
// Bağımlılık gerektirmez. (Minify için terser gibi bir araç eklenirse
// bu script'in çıktısı min.js varyantıyla genişletilebilir.)
import { copyFileSync, mkdirSync, existsSync, statSync, readdirSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "src/js/stylix.js");
const to = join(root, "dist/js/stylix.js");

if (!existsSync(from)) {
  console.error(`Kaynak bulunamadı: ${from}`);
  process.exit(1);
}
mkdirSync(dirname(to), { recursive: true });
// Eski derleme kalıntılarını (örn. isim değişikliğinden kalan dosyalar) temizle.
for (const name of readdirSync(dirname(to))) {
  if (name.endsWith(".js")) unlinkSync(join(dirname(to), name));
}
copyFileSync(from, to);
console.log(`dist/js/stylix.js (${statSync(to).size} bayt) üretildi.`);
