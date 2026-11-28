import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.sellmate.app",
  appName: "SellMate",
  webDir: "www",
  android: {
    allowMixedContent: false
  },
  ios: {
    contentInset: "always"
  },
  plugins: {
    BiometricAuth: {
      // Shown by the native plugin on Android when available.
    },
    SecureStorage: {
      // Uses the encrypted Keychain / Android Keystore by default.
    }
  }
};

export default config;
