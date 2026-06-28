import type { PhaseConfig } from "./index";

export const phase1Config: PhaseConfig = {
  particles: { count: 900, speed: 0.12, size: 0.9, color: "#f3f2ee", behavior: "still" },
  atmosphere: {
    fogColor: "#050608",
    fogNear: 18,
    fogFar: 95,
    bloomIntensity: 0.25,
    vignetteIntensity: 0.28,
    ambientColor: "#ffffff",
    ambientIntensity: 0.45
  }
};
