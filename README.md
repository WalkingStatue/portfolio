# Dhruv Saija — Developer Portfolio

A React and TypeScript portfolio hosted by Aster, a mood face from MoodPixels. Aster follows the visitor down the page, and the whole page takes on Aster's mood.

## Running locally

```bash
npm install
npm run dev
```

## Validation and production

```bash
npm run lint
npm run build
npm run preview
```

The build runs TypeScript, Vite, and `scripts/prerender.tsx`. The generated page contains its content before JavaScript loads; `src/main.tsx` hydrates that markup in production. JavaScript and CSS target Safari 15, and responsive breakpoints use traditional min/max-width syntax.

## Content and design

- `src/content.ts`: projects, roles, background, the featured essay, Aster's project jokes and the answers Aster can give. Facts follow the resume.
- `src/App.tsx`: page order, opening copy and links.
- `src/aster/`: Aster. `moods.ts` holds the colours and face shapes, `shader.ts` draws the face in WebGL, `engine.ts` moves it, `reactions.ts` holds the responses to being poked, petted, lifted, thrown or woken, and `signal.ts` lets the page trigger gestures.
- `src/components/`: project panels, the paintable year, the A* rescue grid and the question box.
- `src/index.css`: ordinary CSS. `--sky`, `--ground` and `--ink` change with the mood.
- `index.html`: SEO metadata, structured data and GA4 configuration.

To give a section a mood, set `data-mood` on it and place an `<Aster />` or `<Guide says="…" />` inside. Add `data-says="…"` to a link and Aster comments when it is hovered. Without WebGL or JavaScript, `public/aster.svg` appears instead. With reduced motion, Aster changes mood without moving; add `?motion` to the address to preview the movement anyway.

"Ask Aster" matches keywords in `content.ts`. It is not a language model, sends nothing anywhere, and says so when it has no answer.

## Brand assets

`node scripts/brand.mjs` regenerates the icons, manifest and `aster.svg`. `public/og-image.png` is a 1200×630 capture of the opening screen; replace it when that screen changes. The notebook still uses the older `ds.` identity through `--site blog`.
