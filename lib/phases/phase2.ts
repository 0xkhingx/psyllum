import type { PhaseConfig } from "./index";

export const phase2Config: PhaseConfig = {
  particles: { count: 1200, speed: 0.2, size: 1, color: "#bfc7d8", behavior: "erratic" },
  atmosphere: {
    fogColor: "#0a0b10",
    fogNear: 12,
    fogFar: 70,
    bloomIntensity: 0.45,
    vignetteIntensity: 0.38,
    ambientColor: "#c8d1df",
    ambientIntensity: 0.35
  },
  activeSin: "wrath",
  sinFactory: async (scene) => {
    const mod = await import("../three/sins/wrath");
    const sin = new mod.Wrath(scene);
    sin.init();
    return sin;
  }
};
