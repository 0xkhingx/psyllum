import * as THREE from "three";
import type { ParticleConfig } from "@/lib/phases";

function createParticleTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.45, "rgba(255,255,255,0.9)");
  gradient.addColorStop(0.75, "rgba(255,255,255,0.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createParticleSystem(scene: THREE.Scene, config: ParticleConfig) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(config.count * 3);
  const basePositions = new Float32Array(config.count * 3);
  const seeds = new Float32Array(config.count * 3);

  for (let i = 0; i < config.count; i++) {
    const x = (Math.random() - 0.5) * 120;
    const y = (Math.random() - 0.5) * 120;
    const z = -Math.random() * 120;
    positions[i * 3 + 0] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    basePositions[i * 3 + 0] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;
    seeds[i * 3 + 0] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 3));
  const texture = createParticleTexture();
  const material = new THREE.PointsMaterial({
    color: config.color,
    size: config.size,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    alphaMap: texture,
    alphaTest: 0.01,
    depthWrite: false,
    map: texture
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  return {
    points,
    basePositions,
    elapsed: 0,
    destroy() {
      scene.remove(points);
      geometry.dispose();
      texture.dispose();
      material.dispose();
    }
  };
}

export function updateParticles(system: ReturnType<typeof createParticleSystem>, dt: number, config: ParticleConfig) {
  const positions = system.points.geometry.getAttribute("position") as THREE.BufferAttribute;
  const seeds = system.points.geometry.getAttribute("seed") as THREE.BufferAttribute;
  const array = positions.array as Float32Array;
  const base = system.basePositions;
  system.elapsed += dt;

  for (let i = 0; i < positions.count; i++) {
    const idx = i * 3;
    const seed = seeds.array[idx];
    if (config.behavior === "still") {
      const breath = 1 + Math.sin(system.elapsed * 0.35 + seed * 8) * 0.004;
      array[idx] = base[idx] * breath + Math.sin(system.elapsed * 0.08 + seed * 12) * 0.02;
      array[idx + 1] = base[idx + 1] * breath + Math.cos(system.elapsed * 0.07 + seed * 9) * 0.02;
      array[idx + 2] = base[idx + 2] + Math.sin(system.elapsed * 0.22 + seed * 6) * 0.05;
      continue;
    }
    if (config.behavior === "drift") {
      array[idx] = base[idx] + Math.sin(system.elapsed * 0.4 + seed * 10) * 0.8;
      array[idx + 1] = base[idx + 1] + Math.cos(system.elapsed * 0.3 + seed * 12) * 0.8;
    }
    if (config.behavior === "erratic") {
      array[idx] += (Math.random() - 0.5) * config.speed * 12 * dt;
      array[idx + 1] += (Math.random() - 0.5) * config.speed * 12 * dt;
    }
    if (config.behavior === "collapse") array[idx + 1] -= config.speed * 10 * dt;
  }

  positions.needsUpdate = true;
  system.points.material.size = config.size;
  (system.points.material as THREE.PointsMaterial).color.set(config.color);
}
