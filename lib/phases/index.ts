export type ParticleBehavior = "drift" | "erratic" | "still" | "collapse";

export type ParticleConfig = {
  count: number;
  speed: number;
  size: number;
  color: string;
  behavior: ParticleBehavior;
};

export type AtmosphereConfig = {
  fogColor: string;
  fogNear: number;
  fogFar: number;
  bloomIntensity: number;
  vignetteIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  pointLightColor?: string;
  pointLightIntensity?: number;
  pointLightPulseSpeed?: number;
};

export type PhaseConfig = {
  particles: ParticleConfig;
  atmosphere: AtmosphereConfig;
  activeSin?: "sloth" | "wrath" | "pride" | "envy" | "greed" | "lust" | "gluttony";
  sinFactory?: (scene: any) => Promise<{ init: () => void; animate: (dt: number) => void; destroy: () => void }>;
};

export { phase1Config } from "./phase1";
export { phase2Config } from "./phase2";
export { phase3Config } from "./phase3";
export { phase4Config } from "./phase4";
