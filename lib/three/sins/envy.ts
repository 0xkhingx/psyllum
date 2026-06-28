import * as THREE from "three";

export class Envy {
  private light: THREE.PointLight | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    this.light = new THREE.PointLight("#4fff9f", 2, 30, 2);
    this.scene.add(this.light);
  }
  animate(dt: number) {
    if (!this.light) return;
    this.light.intensity = 1.2 + Math.sin(performance.now() * 0.02) * 0.8;
  }
  destroy() {
    if (!this.light) return;
    this.scene.remove(this.light);
    this.light = null;
  }
}
