import { Capacitor } from "@capacitor/core";
import {
  BiometricAuth,
  AndroidBiometryStrength
} from "@aparajita/capacitor-biometric-auth";
import { SecureStorage } from "@aparajita/capacitor-secure-storage";

const SESSION_KEY = "sellmate.native.session";
const UNLOCKED_FLAG = "sellmate.native.unlocked";
const SKIP_FLAG = "sellmate.native.skip";

function native() {
  return !!(window.Capacitor && Capacitor.isNativePlatform());
}

function findSessionKey() {
  return (
    Object.keys(window.localStorage || {}).find(
      (key) => key.indexOf("sb-") === 0 && key.indexOf("auth-token") !== -1
    ) || null
  );
}

function lockEl() {
  return document.getElementById("nativeLock");
}

function showLock(message) {
  const el = lockEl();
  if (!el) return;
  el.hidden = false;
  const msg = document.getElementById("nativeLockMessage");
  if (msg && message) msg.textContent = message;
}

function hideLock() {
  const el = lockEl();
  if (el) el.hidden = true;
}

async function hasSession() {
  if (!native()) return false;
  try {
    const saved = await SecureStorage.get(SESSION_KEY);
    return !!(saved && saved.key && saved.value);
  } catch (_) {
    return false;
  }
}

async function saveSession() {
  if (!native()) return false;
  const key = findSessionKey();
  if (!key) return false;
  const value = window.localStorage.getItem(key);
  if (!value) return false;
  try {
    await SecureStorage.set(SESSION_KEY, { key, value });
    try { sessionStorage.setItem(UNLOCKED_FLAG, "1"); } catch (_) {}
    return true;
  } catch (_) {
    return false;
  }
}

async function restoreSession() {
  if (!native()) return false;
  try {
    const saved = await SecureStorage.get(SESSION_KEY);
    if (!saved || !saved.key || !saved.value) return false;
    window.localStorage.setItem(saved.key, saved.value);
    return true;
  } catch (_) {
    return false;
  }
}

function authOptions() {
  return {
    reason: "Unlock SellMate with your fingerprint or Face ID",
    cancelTitle: "Cancel",
    allowDeviceCredential: true,
    iosFallbackTitle: "Use passcode",
    androidTitle: "Unlock SellMate",
    androidSubtitle: "Use your fingerprint or face to continue",
    androidConfirmationRequired: false,
    androidBiometryStrength: AndroidBiometryStrength.weak
  };
}

async function unlock() {
  if (!native()) return false;
  await BiometricAuth.authenticate(authOptions());
  const restored = await restoreSession();
  if (!restored) {
    throw new Error("No saved unlock session. Sign in once with password or OTP.");
  }
  return true;
}

async function clearSession() {
  if (!native()) return false;
  try {
    await SecureStorage.remove(SESSION_KEY);
    try { sessionStorage.removeItem(UNLOCKED_FLAG); } catch (_) {}
    return true;
  } catch (_) {
    return false;
  }
}

async function biometryAvailable() {
  if (!native()) return false;
  try {
    const info = await BiometricAuth.checkBiometry();
    return !!(info && info.isAvailable);
  } catch (_) {
    return false;
  }
}

function bindLockButtons() {
  const unlockBtn = document.getElementById("nativeUnlockBtn");
  const passwordBtn = document.getElementById("nativePasswordBtn");
  if (unlockBtn && !unlockBtn.dataset.bound) {
    unlockBtn.dataset.bound = "1";
    unlockBtn.addEventListener("click", async () => {
      unlockBtn.disabled = true;
      try {
        await unlock();
        try { sessionStorage.setItem(UNLOCKED_FLAG, "1"); } catch (_) {}
        hideLock();
        window.location.reload();
      } catch (err) {
        const code = err && err.code;
        const message =
          code === "userCancel"
            ? "Unlock cancelled. Tap the button to try again."
            : "Could not unlock. Use your device passcode or password login.";
        const msg = document.getElementById("nativeLockMessage");
        if (msg) msg.textContent = message;
      } finally {
        unlockBtn.disabled = false;
      }
    });
  }
  if (passwordBtn && !passwordBtn.dataset.bound) {
    passwordBtn.dataset.bound = "1";
    passwordBtn.addEventListener("click", () => {
      try { sessionStorage.setItem(SKIP_FLAG, "1"); } catch (_) {}
      hideLock();
    });
  }
}

async function bootstrap() {
  if (!native()) {
    hideLock();
    return false;
  }
  bindLockButtons();
  let skip = false;
  let unlocked = false;
  try {
    skip = sessionStorage.getItem(SKIP_FLAG) === "1";
    unlocked = sessionStorage.getItem(UNLOCKED_FLAG) === "1";
  } catch (_) {}
  if (skip || unlocked || !(await hasSession())) {
    hideLock();
    return false;
  }
  showLock("Unlock SellMate with your fingerprint or Face ID");
  try {
    await unlock();
    try { sessionStorage.setItem(UNLOCKED_FLAG, "1"); } catch (_) {}
    hideLock();
    window.location.reload();
    return true;
  } catch (err) {
    const code = err && err.code;
    showLock(
      code === "userCancel"
        ? "Unlock cancelled. Tap Unlock to try again."
        : "Unlock failed. Use your device passcode or password login."
    );
    return false;
  }
}

window.SellMateNative = {
  isNative: native,
  platform: () => (native() ? Capacitor.getPlatform() : "web"),
  hasSession,
  saveSession,
  restoreSession,
  unlock,
  clearSession,
  biometryAvailable,
  bootstrap
};

bootstrap().catch(() => hideLock());
