# SellMate native app (bank-style unlock)

Yeh folder SellMate ka **native wrapper** hai. Isme login screen par browser ka passkey picker nahi — app khulte hi phone ka apna **fingerprint / Face ID prompt** aata hai, jaise bank app me.

## Kaise kaam karta hai

1. App me pehli baar email/password ya OTP se sign in karein.
2. SellMate session encrypted native storage me save ho jata hai:
   - Android: Android Keystore + AES-GCM
   - iOS: Keychain
3. Agli baar app kholein to turant native biometric sheet aati hai:
   - Android: `BiometricPrompt` (fingerprint / face / device credential)
   - iOS: `LAContext` (Face ID / Touch ID / passcode)
4. Biometric verify ke baad session restore ho jata hai aur app andar khul jata hai.
5. “Use password instead” se biometric skip karke normal login bhi kar sakte hain.

## Files

- `native-src/native-auth.js` — native biometric + secure storage logic
- `native-auth.js` — built bundle (web par bhi load hota hai, par inactive rehta hai)
- `capacitor.config.ts` — app id `com.sellmate.app`
- `android/` — Android Studio project
- `ios/` — Xcode project

## Rebuild web assets

```powershell
npm install
npm run build:native
npm run cap:sync
```

`build:native` root se web files ko `www/` me copy karta hai aur `native-auth.js` bundle banata hai. `cap:sync` dono native projects me assets/plugins copy karta hai.

## Android APK

### Android Studio se
1. Android Studio kholein aur `sellmate/android` folder open karein.
2. Gradle sync hone dein.
3. Device/_emulator_ select karein.
4. **Run** dabayein ya `Build → Build Bundle(s) / APK(s) → Build APK(s)`.
5. Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`

### Command line se
Java 17 + Android SDK (`platforms;android-36`, `build-tools;35.0.0`, `build-tools;36.0.0`) chahiye. `npm install` aur `npm run cap:sync` ke baad `tools/patch-android-java17.js` automatically plugin modules ko JDK 17 ke liye patch karta hai (Capacitor 8 default Java 21 maangta hai):

```powershell
$env:ANDROID_HOME = "C:\path\to\Android\Sdk"
npm install
npm run cap:sync
cd android
.\gradlew assembleDebug
```

Debug APK yahan banegi: `android/app/build/outputs/apk/debug/app-debug.apk`

## iOS app

iOS build **macOS + Xcode** par hi hoti hai. Aapke paas HP PC hai to bhi koi masla nahi — repo me `.github/workflows/ios-ipa.yml` ek **free GitHub Actions macOS runner** par build karta hai.

### PC se IPA banana
1. GitHub par repo kholein → **Actions** tab.
2. Left me **Build SellMate iOS IPA** workflow chunein.
3. **Run workflow** dabayein → branch `main`.
4. Run finish ho to artifact **SellMate-iOS-unsigned** download karein.
5. IPA ko iPhone me Sideloadly/AltStore se free Apple ID par install karein (7 din baad re-sign karna padega).
6. Pehli baar login karein; agli baar app khulte hi Face ID sheet aayegi.

### Mac par directly
1. Mac par repo kholein.
2. `npm install` aur `npm run cap:sync`.
3. `ios/App/App.xcodeproj` Xcode me kholein.
4. Team / bundle ID `com.sellmate.app` set karein.
5. `NSFaceIDUsageDescription` pehle se `Info.plist` me hai.
6. Device par run karein; Face ID prompt aayega.

TestFlight/App Store ke liye paid Apple Developer account chahiye. Free sideload ke liye upper wala workflow kaafi hai.

## Important

- Google sign-in code untouched hai. Native app me Google OAuth ka redirect alag origin (`capacitor://localhost`) par hota hai; agar native me Google login chahiye to alag OAuth client configuration karni padegi. Password/OTP login native me as-is chalega.
- Supabase Passkeys setting sirf web version ke liye hai; native unlock isse use nahi karta.
- Logout par native secure storage bhi clear ho jata hai.
- Debug APK self-signed hota hai; Play Store ke liye signed release bundle banana padega.
