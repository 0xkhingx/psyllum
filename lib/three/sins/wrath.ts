import * as THREE from "three";

export class Wrath {
  private group: THREE.Group | null = null;
  constructor(private scene: THREE.Scene) {}
  init() {
    this.group = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const geo = new THREE.BoxGeometry(0.6, 3.5, 0.6);
      const mat = new THREE.MeshStandardMaterial({ color: "#f04b3e", roughness: 0.7, metalness: 0.1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      this.group.add(mesh);
    }
    this.scene.add(this.group);
  }
  animate(dt: number) {
    if (!this.group) return;
    this.group.rotation.y += dt * 0.7;
    this.group.position.x = Math.sin(performance.now() * 0.01) * 0.15;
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
