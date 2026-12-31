# canvashub

Animated canvas backgrounds for websites: 46 effects, each with a few curated presets. No dependencies, typed, and each effect is imported on its own, so you only ship the ones you use.

Browse and tune every effect live at **[honkinglin.github.io/canvashub](https://honkinglin.github.io/canvashub/)**. Its **Code → npm** tab writes the import for the look you tuned.

```bash
npm install canvashub
```

## Use it on any page

```html
<canvas id="bg" style="position: fixed; inset: 0; z-index: -1"></canvas>
```

```js
import { mount } from 'canvashub';
import { auroraVeil } from 'canvashub/effects/aurora-veil';

const bg = mount(document.getElementById('bg'), auroraVeil, {
  preset: 'Arctic',
  config: { speed: 0.8 },
});

bg.update({ ribbons: 4 }); // change some values
bg.setPreset('Violet Night'); // switch look
bg.destroy(); // stop and remove listeners
```

The canvas fills the window when it sits directly in `<body>`, and its parent element otherwise. Pass `size: 'window'` or `size: 'parent'` to choose.

## Use it in React

```tsx
import { CanvasHub } from 'canvashub/react';
import { retroHorizon } from 'canvashub/effects/retro-horizon';

export function Background() {
  return <CanvasHub effect={retroHorizon} preset="Night Drive" style={{ position: 'fixed', inset: 0, zIndex: -1 }} />;
}
```

`<CanvasHub>` fills its parent element. Changing `preset` or `config` updates the running effect without restarting it. React 18 or later is needed only for this entry point.

## Options

`mount(canvas, effect, options)` accepts:

| Option | Default | |
| --- | --- | --- |
| `preset` | none | Start from a preset instead of the default look. Names are typed per effect. |
| `config` | none | Values to override, on top of the default look or the preset. |
| `size` | `'window'` in `<body>`, else `'parent'` | What the canvas fills. |
| `pixelRatio` | `devicePixelRatio`, at most `maxPixelRatio` | Lower it (for example to `1`) to save more work. |
| `maxPixelRatio` | `2` | Cap for the default `pixelRatio`. On 3x phone screens this draws less than half the pixels and looks nearly the same. |
| `respectReducedMotion` | `true` | Visitors who ask their system for reduced motion see a still frame instead of the animation. Follows the setting live. |
| `pauseOffscreen` | `true` | Stops drawing while the canvas is scrolled out of view and starts again when it returns. |
| `pointerTarget` | `window` | Where pointer and touch events are read from. The default keeps pointer effects working under page content; pass the canvas to react only to it. |

It returns `{ config, playing, update(values), setPreset(name | null, values?), destroy() }`, where `playing` says whether it is animating right now (not paused offscreen or held as a still). `<CanvasHub>` takes the same options as props.

Every effect also carries its metadata: `name`, `description`, `category`, `interaction` (`'none'`, `'hover'` or `'click'`), `cost` (`'low'`, `'medium'` or `'high'`), `defaultConfig`, `configSchema` and `presets`. The helpers `resolveConfig(effect, { preset, config })` and `findPreset(effect, name)` are exported too, along with the `ConfigOf<typeof effect>` and `PresetOf<typeof effect>` types.

## Effects

Import each from `canvashub/effects/<id>`; the export is the id in camelCase (`aurora-veil` → `auroraVeil`), and also the default export.

`ambient-fireworks`, `aurora-veil`, `branch-lines`, `bubble-bounce`, `bubble-drift`, `classic-fireworks`, `confetti`, `cursor-trail`, `dandelion-drift`, `dot-countdown`, `edge-link`, `fireflies`, `fireworks-burst`, `floating-dust`, `flow-field`, `flow-triangles`, `glitch-text`, `glyph-rain`, `ink-wash`, `iso-blocks`, `kaleidoscope`, `liquid-gradient`, `low-poly`, `magic-dust`, `mesh-glow`, `meteor-shower`, `morning-mist`, `nebula`, `orbit-trails`, `particles`, `pixel-field`, `pixel-fire`, `pixel-grid-trail`, `rain-shower`, `retro-horizon`, `ripple-pond`, `silk-waves`, `snow-drift`, `soft-bokeh`, `spiral-galaxy`, `stardust-burst`, `starfield-warp`, `text-flow`, `topo-lines`, `voronoi-mosaic`, `wave-dots`

Heavier effects are best kept to desktop or smaller areas; each effect's `cost` says how heavy it is.

## License

MIT
