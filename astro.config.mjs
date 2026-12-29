import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://ishaanhans.dev',
  // One small page: inlining the CSS saves a render-blocking request.
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Anek Latin',
      cssVariable: '--font-sans',
      // Sized to match at every width we use, in src/styles/global.css. Astro's own fallback only fits the full width.
      fallbacks: ['Anek Fallback', 'system-ui', 'sans-serif'],
      optimizedFallbacks: false,
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/anek-latin-wdth-wght.woff2'],
            weight: '400 700',
            stretch: '75% 100%',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
