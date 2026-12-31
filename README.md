# CanvasHub

<p align="center">
  <img src="./public/logo.png" alt="CanvasHub Logo" width="84" />
</p>

<p align="center">
  A collection of animated canvas backgrounds for websites. Tune each one live, then copy a standalone snippet into your page.
</p>

<p align="center">
  <a href="https://honkinglin.github.io/canvashub/"><strong>Open the gallery →</strong></a>
</p>

<p align="center">
  <img src="./docs/home.jpg" alt="CanvasHub home page, with the Aurora Veil effect playing behind the wordmark" />
</p>

<p align="center">
  <img width="49%" src="./docs/grid.jpg" alt="The effects grid with search, category and interaction filters, and favorites" />
  <img width="49%" src="./docs/detail.jpg" alt="The Retro Horizon detail page, with presets, saved styles and controls beside the effect" />
</p>

## What you get

- **46 effects** across gradients, particles, fireworks, nature, lines, geometry, pixels, text and space.
- **Presets and live controls**: start from one of each effect's curated color schemes, then fine-tune colors, density, speed and more, with a sample landing page overlay to check that text stays readable on top.
- **Shareable state**: every change is kept in the URL, so a tuned effect is one link away.
- **See it on your site's terms**: pick your color in the gallery and every effect is shown in matching shades, or show only light backgrounds if your pages are white. Both follow you to each effect's own page.
- **Your own shelf**: mark effects as favorites and save tuned looks as named styles, kept in your browser with no account.
- **Search, filters and sorting**: find effects by name, category, how they react or how light they are, and put the newest or the lightest first. The site is in English and Chinese.
- **Made for coding agents**: copy a prompt that has your agent add the effect as you tuned it, or give it [llms.txt](https://honkinglin.github.io/canvashub/llms.txt) and let it choose. Each effect has a guide for agents and a self-contained JS file with types.
- **Copy-ready code**: a full HTML page or just the script, with no dependencies, or the import for the [`canvashub`](./packages/canvashub) npm package (plain JS or a React component).
- **Image and video export**: save the tuned effect as a PNG (up to 4K) or record a 5 to 15 second clip (MP4, or WebM where MP4 recording isn't supported) at landscape, square or portrait sizes, or exactly as it plays on screen with your pointer.
- **Considerate by default**: every animation can be paused from the header, controls work from the keyboard and are labelled for screen readers, visitors who ask for reduced motion see still frames, offscreen effects stop drawing, and high-density screens are capped at 2x.
- **Metadata to choose by**: each effect is tagged with how it reacts (ambient, pointer, click) and its per-frame cost, so you can filter for light effects on phones.

## Effects

| Effect | Category | Interaction | Cost | Description |
| --- | --- | --- | --- | --- |
| [Aurora Veil](https://honkinglin.github.io/canvashub/bg/aurora-veil) | Gradient | Ambient | Medium | Northern-lights curtains of thin glowing rays ripple slowly over a twinkling star field. |
| [Mesh Glow](https://honkinglin.github.io/canvashub/bg/mesh-glow) | Gradient | Pointer | Medium | Large soft color blobs drift and blend like a living mesh gradient, gently following the pointer. Made to sit behind text. |
| [Liquid Gradient](https://honkinglin.github.io/canvashub/bg/liquid-gradient) | Gradient | Pointer | Medium | Colors pour and fold into each other like slow liquid paint; the pointer stirs a soft whirlpool into the flow. |
| [Silk Waves](https://honkinglin.github.io/canvashub/bg/silk-waves) | Gradient | Ambient | Light | Translucent ribbons of gradient color ripple across the screen like layers of silk, each with a fine sheen on its edge. |
| [Morning Mist](https://honkinglin.github.io/canvashub/bg/morning-mist) | Gradient | Ambient | Light | Thin veils of mist slide past each other in front of a low sun, gathering and clearing as they go. Made to sit behind text. |
| [Soft Bokeh](https://honkinglin.github.io/canvashub/bg/soft-bokeh) | Gradient | Ambient | Light | Out-of-focus lights drift past as pale overlapping discs, slowly swelling and dimming. Made to sit behind text. |
| [Dandelion Drift](https://honkinglin.github.io/canvashub/bg/dandelion-drift) | Particles | Pointer | Light | Dandelion seeds sail by on a light wind, each hanging from its tuft of fine hairs; move the pointer to stir up a gust. |
| [Floating Dust](https://honkinglin.github.io/canvashub/bg/floating-dust) | Particles | Ambient | Light | Dust drifts through a shaft of sunlight, glinting as it turns; motes near the lens blur into soft spots. Made to sit behind text. |
| [Confetti Drift](https://honkinglin.github.io/canvashub/bg/confetti) | Particles | Pointer | Light | Colorful floating particles with gentle wind and mouse-driven horizontal flow. |
| [Cursor Trail](https://honkinglin.github.io/canvashub/bg/cursor-trail) | Particles | Pointer | Medium | High-density micro particles with mouse-follow turbulence and cinematic trails. |
| [Magic Dust](https://honkinglin.github.io/canvashub/bg/magic-dust) | Particles | Pointer | Light | Glowing dust blooms follow pointer movement while ambient particles drift softly in the background. |
| [Orbit Trails](https://honkinglin.github.io/canvashub/bg/orbit-trails) | Particles | Pointer | Light | Mouse-following orbit particles with responsive radius boost and smooth motion trails. |
| [Ambient Fireworks](https://honkinglin.github.io/canvashub/bg/ambient-fireworks) | Fireworks | Click | Light | Auto-bursting particle fireworks with trail fade, additive blending, and object pooling. |
| [Classic Fireworks](https://honkinglin.github.io/canvashub/bg/classic-fireworks) | Fireworks | Click | Light | Rockets launch from the ground, burst into particles, and blend with bright additive trails. |
| [Fireworks Burst](https://honkinglin.github.io/canvashub/bg/fireworks-burst) | Fireworks | Click | Light | Tap or click to emit colorful burst particles with an expanding shockwave ring. |
| [Stardust Burst](https://honkinglin.github.io/canvashub/bg/stardust-burst) | Fireworks | Click | Light | Click or tap to trigger soft cosmic particle explosions with configurable glow and drift. |
| [Bubble Bounce](https://honkinglin.github.io/canvashub/bg/bubble-bounce) | Nature | Ambient | Light | Outlined blue bubbles bounce across the viewport with clean kinetic motion and configurable glow-trail persistence. |
| [Bubble Drift](https://honkinglin.github.io/canvashub/bg/bubble-drift) | Nature | Pointer | Medium | Soft glowing bubbles rise upward and gently repel from cursor movement for a calm ocean-like atmosphere. |
| [Rain Shower](https://honkinglin.github.io/canvashub/bg/rain-shower) | Nature | Pointer | Medium | High-performance rain simulation with wind interaction, splash droplets, and object pooling. |
| [Ripple Pond](https://honkinglin.github.io/canvashub/bg/ripple-pond) | Nature | Click | Light | Raindrops and clicks send rings spreading across dark still water, overlapping as they fade. |
| [Snow Drift](https://honkinglin.github.io/canvashub/bg/snow-drift) | Nature | Pointer | Light | Soft snow particles drifting down with wind, sway, and optional pointer interaction. |
| [Ink Wash](https://honkinglin.github.io/canvashub/bg/ink-wash) | Nature | Pointer | Light | Drops of ink soak into wet paper, feather along its fibers and slowly dry away; the pointer paints like a brush, and a click lets a large drop fall. |
| [Fireflies](https://honkinglin.github.io/canvashub/bg/fireflies) | Nature | Pointer | Light | Fireflies drift over a dark meadow and blink in slow waves while the grass sways; they gather around the pointer. |
| [Branch Lines](https://honkinglin.github.io/canvashub/bg/branch-lines) | Lines | Ambient | Medium | Neon branching lines grow from center, split recursively, and paint colorful trails. |
| [Edge Link](https://honkinglin.github.io/canvashub/bg/edge-link) | Lines | Pointer | Light | Dots drift in from the edges, pulse in alpha, and connect with nearby nodes plus cursor. |
| [Flow Field](https://honkinglin.github.io/canvashub/bg/flow-field) | Lines | Pointer | Light | Hundreds of particles ride an invisible noise current, weaving silky trails; the pointer stirs a whirlpool. |
| [Flow Triangles](https://honkinglin.github.io/canvashub/bg/flow-triangles) | Lines | Pointer | Light | Pointer-driven triangle particles flow through a procedural vector field with smooth color drift. |
| [Network Particles](https://honkinglin.github.io/canvashub/bg/particles) | Lines | Pointer | Light | Interactive point-grid network with smooth drifting motion and cursor-aware glow. |
| [Topographic Contours](https://honkinglin.github.io/canvashub/bg/topo-lines) | Lines | Pointer | Light | Contour lines of a slowly shifting noise terrain, traced live; the pointer raises a hill the lines flow around. |
| [Retro Horizon](https://honkinglin.github.io/canvashub/bg/retro-horizon) | Geometry | Pointer | Medium | A glowing perspective grid scrolls toward you under a striped sun; the pointer slides the camera sideways. |
| [Isometric Blocks](https://honkinglin.github.io/canvashub/bg/iso-blocks) | Geometry | Pointer | Medium | An isometric field of columns rises and falls with a drifting noise terrain; the pointer lifts the blocks around it. |
| [Voronoi Mosaic](https://honkinglin.github.io/canvashub/bg/voronoi-mosaic) | Geometry | Pointer | Light | Drifting seed points split the screen into Voronoi cells, set like tiles in grout; the pointer carries a glowing cell of its own. |
| [Low Poly](https://honkinglin.github.io/canvashub/bg/low-poly) | Geometry | Pointer | Light | A sheet of flat triangles rises and falls like folded paper; a soft light follows the pointer across the facets. Made to sit behind text. |
| [Kaleidoscope](https://honkinglin.github.io/canvashub/bg/kaleidoscope) | Geometry | Pointer | Light | Pieces of colored glass tumble between mirrors and fold into a slowly turning star pattern; move the pointer to turn the tube. |
| [Pixel Field](https://honkinglin.github.io/canvashub/bg/pixel-field) | Pixel | Pointer | Medium | Dense pixel grid that bends away from cursor force, with spring-back motion and optional interlaced rendering. |
| [Pixel Grid Trail](https://honkinglin.github.io/canvashub/bg/pixel-grid-trail) | Pixel | Pointer | Medium | Dark pixel grid lit by colorful mouse trails that fade and spread across nearby cells. |
| [Wave Dots](https://honkinglin.github.io/canvashub/bg/wave-dots) | Pixel | Pointer | Light | Oscillating dot matrix that expands around cursor proximity and flows like a living wave field. |
| [Pixel Fire](https://honkinglin.github.io/canvashub/bg/pixel-fire) | Pixel | Pointer | Light | Retro game flames climb from the bottom edge in chunky pixels and throw off sparks; the pointer sets fire to whatever it touches. |
| [Dot Countdown](https://honkinglin.github.io/canvashub/bg/dot-countdown) | Text | Ambient | Medium | Color dots scatter, gather into countdown numbers, then break apart in a loop. |
| [Glyph Rain](https://honkinglin.github.io/canvashub/bg/glyph-rain) | Text | Pointer | Light | Columns of falling characters with bright heads and fading trails; choose the character set, and glyphs near the pointer light up. |
| [Text Flow](https://honkinglin.github.io/canvashub/bg/text-flow) | Text | Ambient | Medium | Particles emit from text and drift through a configurable flow field and gravity. |
| [Glitch Text](https://honkinglin.github.io/canvashub/bg/glitch-text) | Text | Pointer | Light | Your own words torn by a bad signal: bands slip sideways, colors split and scanlines crawl; the pointer disturbs the lines it passes over. |
| [Spiral Galaxy](https://honkinglin.github.io/canvashub/bg/spiral-galaxy) | Space | Pointer | Medium | Thousands of stars wheel around a glowing core in spiral arms; move the pointer to tilt the disk. |
| [Nebula](https://honkinglin.github.io/canvashub/bg/nebula) | Space | Pointer | Medium | Slow clouds of cosmic dust with glowing pockets drift over a twinkling star field; the pointer shifts the layers by depth. |
| [Meteor Shower](https://honkinglin.github.io/canvashub/bg/meteor-shower) | Space | Click | Light | Meteors streak across a quiet night sky and burn out; click or tap to send a burst of them through that spot. |
| [Starfield Warp](https://honkinglin.github.io/canvashub/bg/starfield-warp) | Space | Ambient | Medium | Retro 3D star tunnel with optional warp trails and depth-based perspective motion. |

Cost is measured per frame on an 800×450 canvas against the other effects: **Light** is fine anywhere, **Medium** is fine on most devices, **Heavy** is best kept to desktop or small areas.

## Using an effect

1. Open an effect in the [gallery](https://honkinglin.github.io/canvashub/) and adjust it.
2. Open the **Code** tab and copy **Full HTML** for a standalone page, or **JS only** to paste into your own.
3. The script exposes `CanvasHub.mount(canvas, config)`, which sizes the canvas to the window and returns `{ updateConfig, destroy }`.

```html
<canvas id="canvas" style="position: fixed; inset: 0; z-index: -1"></canvas>
<script>
  // pasted from the "JS only" view
</script>
```

### With a coding agent

Open an effect, tune it, and copy the prompt under **Code → AI prompt** into Claude Code, Cursor or another agent. To let the agent choose, tell it:

```text
Read https://honkinglin.github.io/canvashub/llms.txt and add a background that suits this site.
```

### From npm

Every effect is also published in the [`canvashub`](./packages/canvashub) package, with its presets and types. The **Code → npm** and **Code → React** tabs write the import for the look you tuned.

```bash
npm install canvashub
```

```js
import { mount } from 'canvashub';
import { auroraVeil } from 'canvashub/effects/aurora-veil';

mount(document.getElementById('bg'), auroraVeil, { preset: 'Arctic' });
```

See the [package README](./packages/canvashub/README.md) for the React component and all options.

## Development

```bash
npm install
npm run dev
```

Then open the local Vite URL (usually `http://localhost:5173`).

```bash
npm run dev      # local development
npm run lint     # eslint
npm run build    # type-check + production build
npm run preview  # preview production build
npm run build:package  # build the npm package into packages/canvashub/dist
npm run check:effects  # play every effect and fail if one is broken (needs Google Chrome)
npm run check:speed  # time every effect and fail if one is far too slow (needs Google Chrome)
npm run check:a11y   # scan the main pages for accessibility problems (needs Google Chrome)
npm run og       # render English and Chinese share images into public/og (needs Google Chrome on a Mac)
```

## Project structure

```text
plugins/
  standalone-effect.ts  # `render.ts?standalone`: bundles an effect into a dependency-free script
  agent-files.ts        # build step: llms.txt, and a guide and JS file per effect for coding agents
  route-pages.ts        # build step: a static page per effect in English and Chinese (zh/), 404 fallback, sitemap
scripts/
  build-package.mjs     # builds the npm package from the same effect sources
  check-speed.mjs       # times every effect against a fixed piece of canvas work
  check-effects.mjs     # plays every effect, preset and snippet in headless Chrome
  og-images.mjs         # renders each effect's share image (og:image), and its light look, into public/og
packages/canvashub/     # the npm package: package.json, README, built dist/
src/
  backgrounds/
    <effect-name>/
      types.ts     # typed config, defaults and control schema
      render.ts    # canvas renderer: the single source for both the site and the export
      codegen.ts   # wraps the bundled renderer into a copy-ready HTML page
      index.ts     # BackgroundModule: metadata, lazy render and codegen
    index.ts       # registry of all effects
    similar.ts     # which effects each page suggests next
  package/         # npm package source: mount(), the React component; effects/ is generated
  runtime/         # helpers shared by renderers and exports (math, color, noise, mount)
  components/      # CanvasBackground, ConfigPanel, CodeRenderer, ...
  lib/             # gallery autoplay, config <-> URL helpers
  pages/           # GalleryPage, DemoDetailPage
  i18n.ts          # English / Chinese text
  types/index.ts
```

## Add your own effect

1. Create `src/backgrounds/<your-effect>/` with:
   - `types.ts`: config interface, `defaultConfig` and the control schema.
   - `render.ts`: `render(canvas, ctx, config, options)` returning `{ cleanup, updateConfig }`. Read the size as `canvas.width / pixelRatio` and listen for pointer events on `options.pointerTarget` (falling back to the canvas), so gallery thumbnails can drive it.
   - `codegen.ts`: `createStandaloneHtml({ title, config, runtime, backgroundColor })` with `runtime` imported from `./render.ts?standalone`.
   - `index.ts`: the `BackgroundModule`, with `category`, `interaction`, `cost`, `added` (today's date), `loadRender: () => import('./render').then((m) => m.render)` and `loadCodegen: () => import('./codegen').then((m) => m.generateCode)`. Optionally add `presets`: a few `{ name, config }` looks applied on top of `defaultConfig` (add a Chinese name for each in `src/i18n.ts`).
2. Register it in [`src/backgrounds/index.ts`](./src/backgrounds/index.ts).
3. Give it a list in [`src/backgrounds/similar.ts`](./src/backgrounds/similar.ts), and add it to at least two others, so people can find it from similar effects.
4. Add the Chinese name, description and any new control labels in [`src/i18n.ts`](./src/i18n.ts).
5. Render its share image with `npm run og -- <effect-id>` and commit `public/og/<effect-id>.jpg` and `public/og/zh/<effect-id>.jpg`. The Chinese one needs a Mac, for its font. A Chinese page without its own image uses the English one, and an effect without any shares the home image.
6. Run `npm run check:effects -- <effect-id>`: it fails if the effect, a preset or its snippet throws, stays blank, never moves or keeps running after cleanup. Then run `npm run check:speed -- <effect-id>`, which fails if it is slow enough to drag down the gallery. Also look at it in the gallery with a color picked: if the wrong setting takes the color, name the right one in `LEAD` in `src/lib/brandColor.ts`.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). The build reads two optional environment variables:

- `BASE_PATH`: the sub-path the site is served from, such as `/canvashub/` (defaults to `/`).
- `SITE_URL`: the public URL, used for canonical links, share tags (including the images in `public/og`) and `sitemap.xml`.

## Publishing the package

1. Bump `version` in [`packages/canvashub/package.json`](./packages/canvashub/package.json).
2. Build and check it:

   ```bash
   npm run build:package
   cd packages/canvashub && npm pack --dry-run
   ```

3. Publish from `packages/canvashub` with `npm publish`.

## Contributing

Issues and PRs are welcome.

- Keep each new effect self-contained inside its own folder.
- Avoid `any` where possible.
- Ensure `npm run lint`, `npm run build`, `npm run check:effects` and `npm run check:speed` pass before opening a PR.

## License

MIT License. See [`LICENSE`](./LICENSE).
