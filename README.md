# ishaanhans.dev

My portfolio: **[ishaanhans.dev](https://ishaanhans.dev)**

[![The site's opening screen: my name on yellow beside a portrait made of dots](public/share.jpg)](https://ishaanhans.dev)

A static site built with [Astro](https://astro.build) and plain CSS. The main page has no UI framework or animation library: the effects are small hand-written scripts, and everything on it can be read without JavaScript.

## Worth a look

- **Dot portrait** ([`particle-portrait.js`](src/scripts/particle-portrait.js)): a halftone portrait drawn with WebGL. The dots gather once when the page opens, then move aside under a pointer or finger. They land exactly on the dots of a still SVG, which is what you see if WebGL isn't available.
- **Project ring** ([`ring.js`](src/scripts/ring.js)): a 3D carousel made with CSS transforms. It works with a mouse, trackpad, touch, the keyboard or its buttons, and vertical swipes still scroll the page.
- **AI answer check** ([`proof.js`](src/scripts/proof.js)): shows what my Broker CRM removes before sending a lead to Claude, then matches each figure in the answer to the lead's data. The lead is fictional.
- **PiDog** ([`pidog.js`](src/scripts/pidog.js)): one product photo, split into moving parts with `clip-path`, so the robot can look up and shake hands. It shakes again whenever someone clicks or taps it.
- **CampusCrave** ([`src/campuscrave`](src/campuscrave)): a working React prototype at [ishaanhans.dev/campuscrave](https://ishaanhans.dev/campuscrave/). It's the only page that loads React.

## Accessibility and speed

- With reduced motion turned on, the animations are off and the ring becomes a row you can scroll.
- Light and dark mode follow your device.
- The main page scored 100 in every Lighthouse category, on mobile and desktop, in December 2026.
- No analytics, trackers or cookies.

## Run it locally

You'll need Node.js. The site is deployed with version 24.

```sh
npm install
npm run dev
```

Then open http://localhost:4321. `npm run build` writes the finished site to `dist/`.

Every push to `main` is built and published to GitHub Pages by [GitHub Actions](.github/workflows/deploy.yml).

## Credits

- PiDog kit photo: [SunFounder](https://www.sunfounder.com)
- Fonts: Anek Latin, Inter and Playfair Display, under the SIL Open Font License
- CampusCrave was a team project. I was project lead and developer in a team of four.
