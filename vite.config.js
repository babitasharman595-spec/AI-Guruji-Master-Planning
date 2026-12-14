import { defineConfig } from 'vite';

// Capacitor serves the built app from a local file:// origin on Android.
// Relative asset paths are required so JS/CSS load inside the installed APK.
export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic' },
  define: { __APP_VERSION__: JSON.stringify('1.1.0') },
  build: { target: 'es2019' }
});
