import { defineConfig } from 'vite';

// Capacitor serves the built app from a local file:// origin on Android.
// Relative asset paths are required so JS/CSS load inside the installed APK.
export default defineConfig({
  base: './'
});
