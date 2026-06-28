"use client";

import { useEffect, useRef } from "react";
import PhaseOverlay from "@/components/PhaseOverlay";
import { useGameState } from "@/lib/game/state";
import { createAtmosphereController } from "@/lib/three/atmosphere";
import { createParticleSystem, updateParticles } from "@/lib/three/particles";
import { createScene, resizeRenderer } from "@/lib/three/scene";
import type { PhaseConfig } from "@/lib/phases";
import { phase1Config, phase2Config, phase3Config, phase4Config } from "@/lib/phases";

const phaseMap: Record<"p1" | "p2" | "p3" | "p4", PhaseConfig> = {
  p1: phase1Config,
  p2: phase2Config,
  p3: phase3Config,
  p4: phase4Config
};

const phaseToCanvas = (phase: "p1" | "p2" | "p3" | "p4") => `phase${phase.slice(1)}` as "phase1" | "phase2" | "phase3" | "phase4";

export default function GameCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { state } = useGameState();
  const currentPhase = state.phase;
  const currentConfig = currentPhase === "ending" ? phase4Config : phaseMap[currentPhase];
  const { setState } = useGameState();

  const setPhase = (next: "phase1" | "phase2" | "phase3" | "phase4") => {
    setState((prev) => ({
      ...prev,
      phase: next === "phase1" ? "p1" : next === "phase2" ? "p2" : next === "phase3" ? "p3" : "p4"
    }));
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const { scene, camera, renderer, clock } = createScene(host);
    const atmosphere = createAtmosphereController(scene, camera, renderer, currentConfig);
    const particles = createParticleSystem(scene, currentConfig.particles);
    let raf = 0;
    let activeSin: { init: () => void; animate: (dt: number) => void; destroy: () => void } | null = null;
    let disposed = false;

    const loadSin = async () => {
      activeSin?.destroy();
      activeSin = null;

      if (currentPhase !== "p2" || !state.currentSin) {
        return;
      }

      const sinName = state.currentSin;
      const loader = {
        sloth: async () => (await import("@/lib/three/sins/sloth")).Sloth,
        wrath: async () => (await import("@/lib/three/sins/wrath")).Wrath,
        pride: async () => (await import("@/lib/three/sins/pride")).Pride,
        envy: async () => (await import("@/lib/three/sins/envy")).Envy,
        greed: async () => (await import("@/lib/three/sins/greed")).Greed,
        lust: async () => (await import("@/lib/three/sins/lust")).Lust,
        gluttony: async () => (await import("@/lib/three/sins/gluttony")).Gluttony
      } as const;

      const SinClass = await loader[sinName as keyof typeof loader]();
      if (disposed) return;
      activeSin = new SinClass(scene);
      activeSin.init();
    };

    void loadSin();

    const onResize = () => {
      resizeRenderer(host, camera, renderer);
      atmosphere.resize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      atmosphere.transitionTo(currentConfig, 3);
      atmosphere.update(dt);
      updateParticles(particles, dt, currentConfig.particles);
      activeSin?.animate(dt);
      atmosphere.render();
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      activeSin?.destroy();
      atmosphere.destroy();
      particles.destroy();
      renderer.dispose();
    };
  }, [currentPhase, currentConfig, state.currentSin]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-ink text-white">
      <div ref={hostRef} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_55%)]" />
      <PhaseOverlay setPhase={setPhase} />
    </div>
  );
}
