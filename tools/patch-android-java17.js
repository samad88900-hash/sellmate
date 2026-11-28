const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const files = [
  "node_modules/@capacitor/android/capacitor/build.gradle",
  "node_modules/@aparajita/capacitor-biometric-auth/android/build.gradle",
  "node_modules/@aparajita/capacitor-secure-storage/android/build.gradle",
  "android/app/capacitor.build.gradle"
];

let patched = 0;
for (const file of files) {
  const target = path.join(root, file);
  if (!fs.existsSync(target)) continue;
  const before = fs.readFileSync(target, "utf8");
  const after = before.replaceAll("VERSION_21", "VERSION_17");
  if (after !== before) {
    fs.writeFileSync(target, after);
    patched += 1;
  }
}

console.log(`Patched ${patched} Android build file(s) for JDK 17.`);
