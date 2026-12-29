import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lutik.mmorpg',
  appName: 'Lutik',
  webDir: 'dist',
  ios: {
    contentInset: 'never',
    preferredContentMode: 'mobile',
    backgroundColor: '#12100e',
    allowsLinkPreview: false,
    scrollEnabled: false
  },
  server: {
    // For local device testing via Xcode, you can temporarily set `url` and `cleartext: true`
    // pointing to your LAN dev machine; leave unset for production HTTPS & bundled `dist/`.
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#12100e'
    },
    Keyboard: {
      resize: 'none',
      style: 'DARK',
      resizeOnFullScreen: true
    }
  }
};

export default config;
