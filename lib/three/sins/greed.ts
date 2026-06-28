import * as THREE from "three";

export class Greed {
  private group: THREE.Group | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    this.group = new THREE.Group();
    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.4 + Math.random() * 0.7, 16, 16),
        new THREE.MeshStandardMaterial({ color: "#d1b15e", roughness: 0.45, metalness: 0.4 })
      );
      mesh.position.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      this.group.add(mesh);
    }
    this.scene.add(this.group);
  }
  animate(dt: number) {
    if (!this.group) return;
    this.group.scale.addScalar(dt * 0.02);
  }
  destroy() {
    if (!this.group) return;
    this.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        (mesh.geometry as THREE.BufferGeometry).dispose();
        (mesh.material as THREE.Material).dispose();
      }
    });
    this.scene.remove(this.group);
    this.group = null;
  }
}
