# SellMate fingerprint / Face ID login

SellMate login ko aapke phone ke unlock wale **fingerprint** ya **Face ID** se khola ja sakta hai.

## User flow

1. Sign in once with email/password or phone OTP.
2. Open **More → Connections** (or the sidebar account card) and tap **Enable** next to **Fingerprint / Face ID**.
3. Phone ka wahi biometric prompt aayega jo screen unlock par aata hai.
4. Agli baar login screen par **👆 Fingerprint / Face ID** tap karein — fingerprint/Face ID se andar aa jayein.

## Direct biometric prompt ke liye kiye gaye steps

- `hints: ["client-device"]` — browser ko bataya jata hai ki sirf is device ka authenticator use karna hai.
- `authenticatorAttachment: "platform"` — sirf phone ka inbuilt fingerprint/Face ID; security key ya QR flow nahi.
- `residentKey: "discouraged"` + `requireResidentKey: false` — Android par **single-device credential** banegi, cloud passkey nahi. Isse passkey chooser ki jagah direct biometric sheet milti hai.
- `userVerification: "required"` — biometric verify hona zaroori hai.
- Saved credential ID ke saath `allowCredentials` bheja jata hai, taaki browser ko kisi passkey list me se choose na karna pade.

## Purana registration wale users

Agar aapne ye feature update se pehle enable kiya tha, to browser me saved credential ID nahi hogi aur credential multi-device passkey ban sakti hai. Is case me **More → Connections → Fingerprint / Face ID → Enable** dobara dabayein. App purani single registration ko replace karke nayi device-bound biometric registration kar degi.

Agar account par ek se zyada registrations hain, pehle Supabase dashboard me sirf ek rakhein.

## Important platform note

Web apps browser sandbox me chalte hain. Native bank apps Android `BiometricPrompt` ya iOS `LAContext` directly call karte hain — ye API web pages ko nahi milti. Web par standard sirf WebAuthn hai.

- **Android + Chrome:** upar wale settings ke saath direct device biometric prompt milna chahiye.
- **iPhone + Safari:** iOS platform WebAuthn credentials hamesha iCloud Keychain passkeys banati hain, chahe `residentKey` discouraged kyun na ho. Isliye Apple ka passkey sheet dikh sakta hai. Bank jaisa bilkul native Face ID sheet sirf native app (Capacitor/Cordova wrapper) se possible hai.

Agar aapko exact bank-style UI iPhone par chahiye, to agla step native wrapper banana hoga —abat web-only version me ye browser limitation hai.

## One-time Supabase setup

1. Open **Authentication → Passkeys** in the Supabase dashboard.
2. Turn on **Enable Passkey authentication**.
3. Relying Party Display Name: `SellMate`
4. Relying Party ID: `sellmate-draft.netlify.app`
5. Allowed origins:
   - `https://sellmate-draft.netlify.app`
   - `https://<your-custom-domain>` when connected
   - `http://localhost` and `http://127.0.0.1` for local testing
6. Save.

Changing the relying party ID invalidates existing device registrations, so choose the final domain before rolling this out.

## Notes

- Requires HTTPS or localhost. `file://` does not work.
- Android users need a screen lock/fingerprint configured; iPhone users need Face ID/Touch ID configured.
- If a prompt does not appear within 12 seconds, the login button changes to **Cancel** and shows a clear message.
- Google sign-in code is unchanged.
