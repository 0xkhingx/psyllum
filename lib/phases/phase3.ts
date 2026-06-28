import type { PhaseConfig } from "./index";

export const phase3Config: PhaseConfig = {
  particles: { count: 700, speed: 0.08, size: 0.8, color: "#7a7f88", behavior: "drift" },
  atmosphere: {
    fogColor: "#101114",
    fogNear: 14,
    fogFar: 85,
    bloomIntensity: 0.2,
    vignetteIntensity: 0.42,
    ambientColor: "#7d8087",
    ambientIntensity: 0.28
  }
};
