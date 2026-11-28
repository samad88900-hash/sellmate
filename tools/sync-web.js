const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "www");
const files = [
  "index.html",
  "style.css",
  "script.js",
  "lang.js",
  "help-kb.js",
  "help-chat.js",
  "supabase-config.js",
  "native-auth.js",
  "sw.js",
  "manifest.webmanifest",
  "googlefc4edbe2b00b7c0c.html",
  "privacy.html",
  "terms.html"
];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of files) {
  const src = path.join(root, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(out, file));
}

const iconsSrc = path.join(root, "icons");
if (fs.existsSync(iconsSrc)) {
  fs.cpSync(iconsSrc, path.join(out, "icons"), { recursive: true });
}

console.log("Synced web assets into www/");
