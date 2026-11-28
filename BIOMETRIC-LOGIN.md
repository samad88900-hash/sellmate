# SellMate fingerprint / Face ID login

SellMate login ko aapke phone ke unlock wale **fingerprint** ya **Face ID** se khola ja sakta hai. Koi passkey picker nahi dikna chahiye.

## User flow

1. Sign in once with email/password or phone OTP.
2. Open **More → Connections** (or the sidebar account card) and tap **Enable** next to **Fingerprint / Face ID**.
3. Phone ka wahi biometric prompt aayega jo screen unlock par aata hai.
4. Agli baar login screen par **👆 Fingerprint / Face ID** tap karein — fingerprint/Face ID se andar aa jayein.

App saved credential ID ke saath `allowCredentials` bhejti hai, isliye browser ko choose nahi karna hota — direct device prompt khul jata hai. `authenticatorAttachment: "platform"` aur `userVerification: "required"` bhi force kiye hain, taaki sirf phone ka apna biometric use ho.

## Purana registration wale users

Agar aapne ye feature update se pehle enable kiya tha, to browser me saved credential ID nahi hogi. Is case me **More → Connections → Fingerprint / Face ID → Enable** dobara dabayein. App purani single registration ko replace karke nayi direct-biometric registration kar degi.

Agar account par ek se zyada registrations hain, pehle Supabase dashboard me sirf ek rakhein.

## Technical note (developers)

Browsers expose device biometrics through WebAuthn. Supabase Auth stores the resulting credential as a passkey and verifies the signature. Users never see or manage a “passkey” option; they only see the normal fingerprint/Face ID prompt.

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
