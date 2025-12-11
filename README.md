# CTO Animation Playground

A tactile particle playground built with React, Vite, and Three.js (via react-three-fiber). It renders a hand-reactive particle system with custom GLSL shaders, multi-point trails, glow falloff, and a floating glass UI for shaping, recoloring, and biasing the particle behavior.

## Getting started

```bash
pnpm install   # or npm install / yarn
pnpm dev       # starts Vite dev server on http://localhost:5173
```

Additional scripts:

- `pnpm build` – type-checks and builds the production bundle
- `pnpm preview` – serves the production build locally

## Key features

- **Particle shaders** with simplex-noise turbulence, breathing modulation, gravity easing, depth-aware sizing, glow falloff, and five-vertex trails for each particle.
- **react-three-fiber** scene management to keep the GPU workload efficient and to ensure geometries/materials are disposed correctly on unmount.
- **Floating controls** surface to tweak shape layouts, glow color, tension bias, turbulence, and trail persistence, plus manual clap/explosion triggers.
- **Hand tracker stub** listens to pointer gestures for inverted tension control and double-tap clap detection.

Feel free to tailor the geometry factory or UI to plug in real sensor data or additional shader tricks.
