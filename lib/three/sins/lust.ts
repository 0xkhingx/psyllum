import * as THREE from "three";

export class Lust {
  private mesh: THREE.Mesh | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 48, 48),
      new THREE.MeshPhysicalMaterial({ color: "#ff8cc7", transmission: 0.3, transparent: true, opacity: 0.65, roughness: 0.15 })
    );
    this.scene.add(this.mesh);
  }
  animate(dt: number) {
    if (this.mesh) this.mesh.material.opacity = 0.55 + Math.sin(performance.now() * 0.008) * 0.1;
  }
  destroy() {
    if (!this.mesh) return;
    this.scene.remove(this.mesh);
    (this.mesh.geometry as THREE.BufferGeometry).dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh = null;
  }
}
