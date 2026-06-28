# WHO ARE YOU

Starter Next.js 14 + Three.js world shell for a text-driven psychological game.

## What this includes

- Full-viewport Three.js scene
- Configurable particle system
- Smooth atmosphere transitions over 3 seconds
- Phase-specific atmosphere presets
- Lazy-loaded sin geometry for Phase 2
- Tailwind-backed overlay UI for text/input layers

## Project layout

- `app/page.tsx` boots the canvas
- `components/GameCanvas.tsx` owns the render loop and phase switching
- `components/PhaseOverlay.tsx` is the 2D UI layer
- `lib/three/*` contains scene, particles, atmosphere, and sin visuals
- `lib/phases/*` contains phase presets

## Swapping in existing AI/game logic

Keep your existing AI layer outside this repo or in a separate module, then connect it to `GameCanvas` and `PhaseOverlay`.

Recommended integration points:

1. Replace the phase buttons in `PhaseOverlay` with your own input flow.
2. Drive `setPhase("phase1" | "phase2" | "phase3" | "phase4")` from your story engine.
3. Pass player text prompts into your existing AI call layer from the overlay component.
4. Use the current phase config from `lib/phases/*` to select ambient color, fog, bloom, particles, and sin presence.
5. Keep sin loading lazy by only loading the Phase 2 sin when your game logic says that sin is active.

## Notes

- This is a starter scaffold, not a finished game loop.
- The atmosphere controller is intentionally small and easy to replace with a richer post-processing chain later.
- For Vercel, point the project root at this `who-are-you` folder.
