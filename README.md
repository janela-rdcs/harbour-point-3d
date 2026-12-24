# Harbour & Point Property

Immersive 3D real estate concept for **Kirribilli and Sydney Harbour** (Lower North Shore, NSW).

**Live preview:** [https://janela-rdcs.github.io/harbour-point-3d/](https://janela-rdcs.github.io/harbour-point-3d/)

## Four live versions

A shared version switcher links the four GitHub Pages routes:

- `/` — Classic Harbour & Point 3D map explorer
- `/editorial/` — Editorial Quiet Luxury
- `/monolith/` — Architectural Monolith
- `/pavilion/` — Harbour Cinematic

## Map modes

- **Open 3D (default, keyless):** MapLibre GL JS with OpenFreeMap tiles, extruded buildings, terrain, hillshade, and sky. No API key required.
- **Optional Google Maps Platform 3D:** Photorealistic 3D via the Maps JavaScript API (`maps3d`). Enable **Maps JavaScript API** and the **Maps 3D** library, then either set `VITE_GOOGLE_MAPS_API_KEY` at build time or paste a session-only key in the Map Engine modal. The pasted key stays in `sessionStorage` and is never committed. If the key fails, the site stays on Open 3D.

## Local development

```bash
npm install
npm run dev
npm run build
npm run preview
```

Vite uses `base: './'` and multi-page inputs (`index.html`, `editorial/`, `monolith/`, `pavilion/`) so the production build works at the domain root, on the GitHub Pages project subpath `/harbour-point-3d/`, and in local preview.

Pushes to `main` build and deploy automatically through GitHub Actions.

## Disclaimer

**Harbour & Point Property** is a placeholder brand. All eight listings are fictional (`Placeholder listing — concept only`) with invented 900-series street numbers. Photography is AI-generated concept imagery, not photos of real homes. Licence, price-guide, privacy, terms, and calculator notices are draft / concept only.

## Attribution

© OpenStreetMap contributors © OpenMapTiles © OpenFreeMap · Terrain: AWS Terrain Tiles. Google attribution appears when Photorealistic 3D is active.
