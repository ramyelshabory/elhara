import * as THREE from "three";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

export type Clip = "idle" | "walk" | "wave" | "sit" | "react" | "sit_drive" | "car" | "moto" | "scoot" | "cycle";
export type CharacterFile = { scene: THREE.Object3D; animations: THREE.AnimationClip[] };

/** One living copy of a character. Clips blend into each other instead of snapping. */
export class CharacterAnimator {
  readonly mesh: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;
  private after: ((event: { action: THREE.AnimationAction }) => void) | null = null;
  private name = "";

  constructor(file: CharacterFile) {
    // A plain clone() would leave every copy tied to the first skeleton.
    this.mesh = SkeletonUtils.clone(file.scene);
    this.mixer = new THREE.AnimationMixer(this.mesh);
    for (const clip of file.animations) this.actions.set(clip.name.toLowerCase(), this.mixer.clipAction(clip));
  }

  get playing() {
    return this.name;
  }

  has(name: Clip) {
    return this.actions.has(name);
  }

  play(name: Clip, fade = 0.25, once = false, onFinished?: () => void) {
    const next = this.actions.get(name);
    if (!next || next === this.current) return;
    if (this.after) {
      this.mixer.removeEventListener("finished", this.after);
      this.after = null;
    }
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (this.current) {
      if (fade > 0) this.current.crossFadeTo(next, fade, false);
      else this.current.stop();
    }
    this.current = next;
    this.name = name;
    if (once && onFinished) {
      this.after = (event) => {
        if (event.action !== next) return;
        if (this.after) this.mixer.removeEventListener("finished", this.after);
        this.after = null;
        onFinished();
      };
      this.mixer.addEventListener("finished", this.after);
    }
  }

  /** Walking faster or slower than the clip was made for. */
  pace(scale: number) {
    this.current?.setEffectiveTimeScale(scale);
  }

  /** Puts the playing clip at an exact point, from 0 to 1. Used for pedals. */
  scrub(share: number) {
    if (!this.current) return;
    this.current.setEffectiveTimeScale(0);
    this.current.time = (((share % 1) + 1) % 1) * this.current.getClip().duration;
  }

  update(delta: number) {
    this.mixer.update(delta);
  }

  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mesh);
    this.mesh.removeFromParent();
    this.mesh.traverse((node) => {
      if (node instanceof THREE.SkinnedMesh) node.skeleton.dispose();
    });
  }
}
