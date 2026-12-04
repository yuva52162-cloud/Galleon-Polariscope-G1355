# Architecture

- **index.html** — semantic game shell, start screen, instructions, HUD, pause and victory overlays.
- **styles.css** — responsive desktop/mobile interface and touch controls.
- **src/main.js** — Three.js renderer, procedural galleon scene, player movement, collectibles, hazards, filter puzzle, gravity rotation, camera and level progression.
- **assets/shipwreck.webp** — project-owner supplied underwater wreck artwork used in the start screen and scene backdrop.
- **manifest.webmanifest / sw.js** — install metadata and local app-shell caching.
- **.github/workflows/pages.yml** — automatic static deployment on pushes to main.

The project is intentionally build-tool-free: GitHub Pages can serve it directly from the repository root.
