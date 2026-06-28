import * as THREE from "three";

export class Gluttony {
  private mesh: THREE.Mesh | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    this.mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3, 0),
      new THREE.MeshStandardMaterial({ color: "#5b513f", roughness: 1, metalness: 0 })
    );
    this.scene.add(this.mesh);
  }
  animate(dt: number) {
    if (this.mesh) this.mesh.scale.multiplyScalar(1 + dt * 0.01);
  }
  destroy() {
    if (!this.mesh) return;
    this.scene.remove(this.mesh);
    (this.mesh.geometry as THREE.BufferGeometry).dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh = null;
  }
}
