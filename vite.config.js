import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function cspPlugin() {
  return {
    name: 'privacy-shield-csp',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const isDev = Boolean(ctx?.server);
        const connectSrc = isDev ? "'self' ws://localhost:5174 ws://127.0.0.1:5174" : "'none'";
        const csp = [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          `connect-src ${connectSrc}`,
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join('; ');

        return html.replace(
          '__CSP_CONTENT__',
          csp
        );
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), cspPlugin()],
  server: {
    port: 5174,
    open: false,
  },
});
