import * as THREE from "three";

export function createScene(host: HTMLDivElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, host.clientWidth / host.clientHeight, 0.1, 400);
  camera.position.set(0, 0, 18);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight, false);
  renderer.setClearColor(0x050608, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const clock = new THREE.Clock();
  return { scene, camera, renderer, clock };
}

export function resizeRenderer(host: HTMLDivElement, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer) {
  const width = host.clientWidth;
  const height = host.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
