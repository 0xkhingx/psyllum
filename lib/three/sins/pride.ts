import * as THREE from "three";

export class Pride {
  private mesh: THREE.Mesh | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    this.mesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.5, 0.7, 120, 16),
      new THREE.MeshStandardMaterial({ color: "#d9e7ff", roughness: 0.2, metalness: 0.8 })
    );
    this.scene.add(this.mesh);
  }
  animate(dt: number) {
    if (this.mesh) this.mesh.rotation.y += dt * 0.3;
  }
  destroy() {
    if (!this.mesh) return;
    this.scene.remove(this.mesh);
    (this.mesh.geometry as THREE.BufferGeometry).dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh = null;
  }
}
