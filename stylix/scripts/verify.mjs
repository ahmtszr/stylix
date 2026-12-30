// Stylix doğrulama script'i — bağımlılık gerektirmez.
// Kullanım: npm run verify (önce build çalıştırır, sonra kontrol eder)
//
// Denetimler:
//  1. dist/css/main.css var ve dolu
//  2. demo + docs HTML'indeki her class, derlenmiş CSS'te mevcut
//  3. $text-on-colors metin renkleri, arka plan üzerinde WCAG AA (>= 4.5:1)
//  4. docs token tablosundaki renk hex'leri ve breakpoint'ler güncel
//  5. Derlenmiş CSS'te tüm breakpoint media query'leri var
//  6. Erişilebilirlik: .btn-close'da aria-label, input'larda etiket/aria-label

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}
function pass(message) {
  notes.push(message);
}
function read(path) {
  return readFileSync(join(root, path), "utf8");
}

// --- 1. Derleme çıktısı ---
const cssPath = "dist/css/main.css";
if (!existsSync(join(root, cssPath))) {
  fail(`${cssPath} bulunamadı — önce npm run build:css çalıştır.`);
  console.error(failures.map((f) => `  ✗ ${f}`).join("\n"));
  process.exit(1);
}
const css = read(cssPath);
if (css.length < 10000) fail(`${cssPath} beklenenden küçük (${css.length} bayt).`);
else pass(`Derleme çıktısı var: ${css.length} bayt`);

// --- 1b. JS derleme çıktısı ---
const jsPath = "dist/js/stylix.js";
if (!existsSync(join(root, jsPath))) {
  fail(`${jsPath} bulunamadı — önce npm run build çalıştır.`);
} else {
  const js = read(jsPath);
  if (!js.includes("window.Stylix")) fail(`${jsPath} window.Stylix tanımlamıyor.`);
  else pass(`JS derleme çıktısı var: ${js.length} bayt`);
}

// --- 2. Class kapsaması ---
const htmlFiles = ["src/demo/index.html", "docs/index.html"].filter((p) => existsSync(join(root, p)));
const docsCss = existsSync(join(root, "docs/docs.css")) ? read("docs/docs.css") : "";
const missingClasses = new Map();
for (const file of htmlFiles) {
  const html = read(file);
  const classes = new Set();
  for (const match of html.matchAll(/class="([^"]+)"/g)) {
    for (const cls of match[1].split(/\s+/)) if (cls) classes.add(cls);
  }
  for (const cls of classes) {
    // docs-* sınıfları kütüphanede değil, docs/docs.css'te tanımlı.
    const source = file === "docs/index.html" && cls.startsWith("docs-") ? docsCss : css;
    if (!new RegExp(`\\.${cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(source)) {
      if (!missingClasses.has(cls)) missingClasses.set(cls, []);
      missingClasses.get(cls).push(file);
    }
  }
}
if (missingClasses.size) {
  for (const [cls, files] of missingClasses) fail(`Class CSS'te yok: .${cls} (${[...new Set(files)].join(", ")})`);
} else {
  pass(`Class kapsaması temiz (${htmlFiles.join(", ")})`);
}

// --- 3. Kontrast: $text-on-colors ---
function luminance(hex) {
  const channel = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function parseMap(source, name) {
  const match = source.match(new RegExp(`\\$${name}: \\(([\\s\\S]*?)\\);`));
  if (!match) return null;
  const entries = new Map();
  for (const line of match[1].matchAll(/"([^"]+)":\s*(#[0-9a-fA-F]{3,8})/g)) {
    entries.set(line[1], line[2].toLowerCase());
  }
  return entries;
}
const variables = read("src/scss/abstracts/_variables.scss");
const colors = parseMap(variables, "colors");
const onColors = parseMap(variables, "text-on-colors");
if (!colors || !onColors) {
  fail("_variables.scss içinde $colors / $text-on-colors parse edilemedi.");
} else {
  let worst = Infinity;
  for (const [name, bg] of colors) {
    const fg = onColors.get(name);
    if (!fg) {
      fail(`$text-on-colors içinde "${name}" eksik.`);
      continue;
    }
    const ratio = contrast(bg, fg);
    worst = Math.min(worst, ratio);
    if (ratio < 4.5) fail(`Kontrast AA altında: ${name} (${bg}) üzerinde ${fg} = ${ratio.toFixed(2)}:1`);
  }
  if (!failures.length) pass(`Metin kontrastı AA (en düşük ${worst.toFixed(2)}:1)`);
}

// --- 3b. Vurgu (accent) kontrastı: beyaz metin üzerinde AA ---
const accents = parseMap(variables, "accents");
if (!accents) {
  fail("_variables.scss içinde $accents parse edilemedi.");
} else {
  let worst = Infinity;
  for (const [name, hex] of accents) {
    const ratio = contrast(hex, "#ffffff");
    worst = Math.min(worst, ratio);
    if (ratio < 4.5) fail(`Accent kontrast AA altında: ${name} (${hex}) üzerinde #ffffff = ${ratio.toFixed(2)}:1`);
  }
  if (!failures.length) pass(`Accent kontrastı AA (en düşük ${worst.toFixed(2)}:1)`);
}

// --- 4. Docs token tablosu güncelliği ---
if (existsSync(join(root, "docs/index.html"))) {
  const docs = read("docs/index.html");
  for (const [name, hex] of colors ?? []) {
    if (!docs.toLowerCase().includes(hex.toLowerCase())) {
      fail(`docs/index.html token tablosunda ${name} (${hex}) bulunamadı.`);
    }
  }
  const breakpoints = parseMap(variables, "breakpoints");
  // breakpoints px değerleri parseMap'te hex olmadığı için ayrıca ara:
  for (const px of ["576px", "768px", "992px", "1200px", "1400px"]) {
    if (!docs.includes(px)) fail(`docs/index.html'de breakpoint ${px} bulunamadı.`);
  }
  void breakpoints;
  pass("Docs token denetimi tamamlandı");
}

// --- 5. Media query'ler ---
for (const px of ["576px", "768px", "992px", "1200px", "1400px"]) {
  if (!new RegExp(`\\(min-width:\\s*${px}\\)`).test(css)) fail(`CSS'te media query yok: (min-width: ${px})`);
}
if (!failures.length) pass("Tüm breakpoint media query'leri mevcut");

// --- 6. Erişilebilirlik (statik) ---
for (const file of htmlFiles) {
  const html = read(file);
  for (const tag of html.matchAll(/<button[^>]*class="[^"]*\bbtn-close\b[^"]*"[^>]*>/g)) {
    if (!/aria-label=/.test(tag[0])) fail(`${file}: aria-label'siz .btn-close butonu`);
  }
  const labelFors = new Set([...html.matchAll(/<label[^>]*for="([^"]+)"/g)].map((m) => m[1]));
  for (const tag of html.matchAll(/<input[^>]*>/g)) {
    const hasAria = /aria-label=/.test(tag[0]);
    const id = tag[0].match(/id="([^"]+)"/)?.[1];
    if (!hasAria && !(id && labelFors.has(id))) {
      fail(`${file}: etiketsiz <input> (${tag[0].slice(0, 80)}…)`);
    }
  }
}
pass("Erişilebilirlik statik denetimi tamamlandı");

console.log("\nStylix doğrulama");
for (const note of notes) console.log(`  ✓ ${note}`);
if (failures.length) {
  console.log("\nBaşarısız denetimler:");
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log("\nTüm denetimler geçti.\n");
