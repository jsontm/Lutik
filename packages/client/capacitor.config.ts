import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lutik.mmorpg',
  appName: 'Lutik',
  webDir: 'dist',
  ios: {
    contentInset: 'always',
    preferredContentMode: 'mobile',
    backgroundColor: '#12100e',
    allowsLinkPreview: false,
    scrollEnabled: false
  },
  server: {
    // For local device testing via Xcode, you can point `url` to your LAN dev machine
    // or leave commented to bundle the production `dist/` directly into the iOS app.
    cleartext: true
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#12100e'
    }
  }
};

export default config;
