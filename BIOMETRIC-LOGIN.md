# SellMate fingerprint / Face ID login

SellMate login ko aapke phone ke unlock wale **fingerprint** ya **Face ID** se khola ja sakta hai.

## User flow

1. Sign in once with email/password or phone OTP.
2. Open **More → Connections** (or the sidebar account card) and tap **Enable** next to **Fingerprint / Face ID**.
3. Phone ka wahi biometric prompt aayega jo screen unlock par aata hai.
4. Agli baar login screen par **👆 Fingerprint / Face ID** tap karein — fingerprint/Face ID se andar aa jayein.

The app forces the **platform authenticator** and **user verification required**, so it uses the device's own biometric unlock rather than a USB/security key.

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
