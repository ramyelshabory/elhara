import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

export const BLOOM_KEY = "hara-bloom";

/** A light glow around lamps only. It costs a second drawing of the picture, so the player turns it on. */
export function makeBloom(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, smooth: boolean) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: smooth ? 4 : 0 });
  const composer = new EffectComposer(renderer, target);
  const glow = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.32, 0.45, 1.5);
  const output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(glow);
  composer.addPass(output);
  const fit = () => {
    renderer.getDrawingBufferSize(size);
    composer.setPixelRatio(1);
    composer.setSize(size.x, size.y);
  };
  fit();
  return {
    fit,
    render(night: number) {
      // Sunlit walls are bright too, so by day only the strongest lamps count.
      glow.threshold = 2.4 - night * 1.3;
      glow.strength = 0.2 + night * 0.16;
      composer.render();
    },
    dispose() {
      glow.dispose();
      output.dispose();
      composer.dispose();
      target.dispose();
    },
  };
}
