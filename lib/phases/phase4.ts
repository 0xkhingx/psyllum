import type { PhaseConfig } from "./index";

export const phase4Config: PhaseConfig = {
  particles: { count: 80, speed: 0.04, size: 1.4, color: "#fbfbfa", behavior: "still" },
  atmosphere: {
    fogColor: "#040405",
    fogNear: 22,
    fogFar: 110,
    bloomIntensity: 0.12,
    vignetteIntensity: 0.65,
    ambientColor: "#ffffff",
    ambientIntensity: 0.08,
    pointLightColor: "#ffffff",
    pointLightIntensity: 1.8,
    pointLightPulseSpeed: 0.7
  }
};
