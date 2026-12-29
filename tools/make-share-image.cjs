// Draws public/share.jpg, the picture shown when the site is shared (1200 x 630).
// Run from the project folder with playwright-core available and Chrome installed: node tools/make-share-image.cjs
const { chromium } = require('playwright-core');
const fs = require('fs');
const data = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
const font = data('src/assets/fonts/anek-latin-wdth-wght.woff2', 'font/woff2');
const face = data('src/assets/portrait-dots.svg', 'image/svg+xml');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face { font-family: Anek; src: url(${font}); font-weight: 400 700; font-stretch: 75% 100%; }
    body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; background: #f7b500; color: #17181c; font-family: Anek; }
    .jamb { position: absolute; left: 560px; top: 0; width: 72px; height: 630px; background: #a86200; clip-path: polygon(0 0, 100% 57px, 100% 100%, 0 100%); }
    .lintel { position: absolute; left: 560px; right: 0; top: 0; height: 57px; background: #e79c00; clip-path: polygon(0 0, 100% 0, 100% 100%, 72px 100%); }
    .edge { position: absolute; left: 631px; top: 57px; bottom: 0; width: 3px; background: #fff3cf; }
    img { position: absolute; right: 0; top: 0; width: 500px; }
    .words { position: absolute; left: 60px; top: 62px; width: 490px; height: 512px; display: flex; flex-direction: column; }
    h1 { margin: 0; font-size: 184px; line-height: .84; font-weight: 700; font-stretch: 75%; letter-spacing: -.015em; }
    p { margin: auto 0 0; font-size: 50px; line-height: 1.04; font-weight: 650; font-stretch: 78%; }
  </style><div class="jamb"></div><div class="lintel"></div><div class="edge"></div><img src="${face}">
  <div class="words"><h1>Ishaan Hans</h1><p>I build AI features and the full&#8209;stack apps around them.</p></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'public/share.jpg', type: 'jpeg', quality: 86 });
  await browser.close();
})();
