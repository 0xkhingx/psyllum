import * as THREE from "three";

export class Sloth {
  private mesh: THREE.Mesh | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    const geo = new THREE.IcosahedronGeometry(3.5, 2);
    const mat = new THREE.MeshStandardMaterial({ color: "#8a847a", roughness: 1, metalness: 0 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.mesh);
  }
  animate(dt: number) {
    if (!this.mesh) return;
    this.mesh.scale.y = Math.max(0.35, this.mesh.scale.y - dt * 0.05);
    this.mesh.rotation.y += dt * 0.08;
  }
  destroy() {
    if (!this.mesh) return;
    this.scene.remove(this.mesh);
    (this.mesh.geometry as THREE.BufferGeometry).dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh = null;
  }
}
