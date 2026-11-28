# SellMate biometric login (fingerprint / Face ID)

SellMate now uses Supabase WebAuthn passkeys for one-tap login.

## User flow

1. Sign in once with email/password or phone OTP.
2. In the sidebar, tap **Enable fingerprint / Face ID**.
3. On later visits, tap **👆 Fingerprint / Face ID** on the login screen and confirm with Android fingerprint or iPhone Face ID.

No password is stored on the device. The passkey is issued and verified by Supabase Auth.

## One-time Supabase setup

Passkeys must be enabled in the Supabase project before the button works.

1. Open **Authentication → Passkeys** in the Supabase dashboard.
2. Turn on **Enable Passkey authentication**.
3. Set **Relying Party Display Name** to `SellMate`.
4. Set **Relying Party ID** to the bare production domain:
   - Current draft site: `sellmate-draft.netlify.app`
   - Later custom domain: e.g. `sellmatehq.com`
5. Add allowed origins:
   - `https://sellmate-draft.netlify.app`
   - `https://<your-custom-domain>` when connected
   - `http://localhost` and `http://127.0.0.1` for local testing (loopback is allowed)
6. Save.

Changing the relying party ID invalidates existing passkeys, so choose the final domain before asking users to register.

## Notes

- Requires HTTPS or localhost. `file://` cannot register/use passkeys.
- Android users need a screen lock/fingerprint configured; iPhone users need Face ID/Touch ID configured.
- Google sign-in code is unchanged.
- If the project toggle is off, the app shows: “Biometric login is not enabled for this Supabase project. Enable Passkeys in Authentication settings.”
