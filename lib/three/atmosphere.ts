import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import type { AtmosphereConfig, PhaseConfig } from "@/lib/phases";

const VignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    intensity: { value: 0.3 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float intensity;
    varying vec2 vUv;
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float dist = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.80, 0.20, dist);
      color.rgb *= mix(1.0 - intensity, 1.0, vig);
      gl_FragColor = color;
    }
  `
};

export function createAtmosphereController(scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, initial: PhaseConfig) {
  scene.fog = new THREE.Fog(initial.atmosphere.fogColor, initial.atmosphere.fogNear, initial.atmosphere.fogFar);
  const ambient = new THREE.AmbientLight(initial.atmosphere.ambientColor, initial.atmosphere.ambientIntensity);
  const point = new THREE.PointLight(initial.atmosphere.pointLightColor ?? "#ffffff", initial.atmosphere.pointLightIntensity ?? 0, 0, 2);
  point.position.set(0, 0, 10);
  scene.add(ambient, point);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), initial.atmosphere.bloomIntensity, 0.6, 0.1);
  composer.addPass(bloomPass);
  const vignettePass = new ShaderPass(VignetteShader);
  composer.addPass(vignettePass);

  let target = initial.atmosphere;
  let current: AtmosphereConfig = { ...initial.atmosphere };
  let elapsed = 0;
  let duration = 3;

  return {
    transitionTo(next: PhaseConfig, seconds = 3) {
      target = next.atmosphere;
      duration = seconds;
      elapsed = 0;
    },
    update(dt: number) {
      elapsed = Math.min(duration, elapsed + dt);
      const t = duration === 0 ? 1 : elapsed / duration;
      const lerp = THREE.MathUtils.lerp;
      current.fogNear = lerp(current.fogNear, target.fogNear, t);
      current.fogFar = lerp(current.fogFar, target.fogFar, t);
      current.bloomIntensity = lerp(current.bloomIntensity, target.bloomIntensity, t);
      current.vignetteIntensity = lerp(current.vignetteIntensity, target.vignetteIntensity, t);
      current.ambientIntensity = lerp(current.ambientIntensity, target.ambientIntensity, t);
      scene.fog!.color.set(target.fogColor);
      scene.fog!.near = current.fogNear;
      scene.fog!.far = current.fogFar;
      bloomPass.strength = current.bloomIntensity;
      vignettePass.uniforms.intensity.value = current.vignetteIntensity;
      ambient.color.set(target.ambientColor);
      ambient.intensity = current.ambientIntensity;
      if (target.pointLightIntensity !== undefined) {
        point.color.set(target.pointLightColor ?? "#ffffff");
        point.intensity = target.pointLightIntensity * (target.pointLightPulseSpeed ? 0.65 + Math.sin(performance.now() * 0.001 * target.pointLightPulseSpeed) * 0.35 : 1);
      } else {
        point.intensity = 0;
      }
      renderer.toneMappingExposure = 1 + current.bloomIntensity * 0.15;
    },
    resize(width: number, height: number) {
      composer.setSize(width, height);
    },
    render() {
      composer.render();
    },
    destroy() {
      scene.remove(ambient, point);
      composer.dispose();
    }
  };
}
