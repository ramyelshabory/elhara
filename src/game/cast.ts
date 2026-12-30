import * as THREE from "three";
import { CharacterAnimator, type CharacterFile, type Clip } from "./character-animator.ts";
import type { PersonKind } from "./assets.ts";

export type Want = {
  key: string;
  kind: PersonKind;
  x: number;
  y: number;
  z: number;
  yaw: number;
  clip: Clip;
  color: number;
  size: number;
  /** Lower comes first. */
  rank: number;
  pace?: number;
  tilt?: number;
  /** Seated people move with the vehicle. Their position is then local to it. */
  seat?: THREE.Object3D;
};

type Slot = { kind: PersonKind; actor: CharacterAnimator; shirt: THREE.MeshStandardMaterial | null; key: string };

/** A copy with its own shirt colour and shared everything else. */
export function newPerson(file: CharacterFile) {
  const actor = new CharacterAnimator(file);
  let shirt: THREE.MeshStandardMaterial | null = null;
  actor.mesh.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.castShadow = true;
    node.receiveShadow = true;
    const look = node.material as THREE.MeshStandardMaterial;
    if (look?.name === "Shirt") {
      shirt ??= look.clone();
      node.material = shirt;
    }
  });
  return { actor, shirt: shirt as THREE.MeshStandardMaterial | null };
}

/** Picks who is worth drawing as a full animated person. The closest win, and whoever has a place keeps it a little longer. */
export function chooseCast<T extends { key: string; rank: number }>(wants: T[], had: ReadonlySet<string>, room: number): T[] {
  const score = (want: T) => want.rank - (had.has(want.key) ? 3 : 0);
  return [...wants].sort((a, b) => score(a) - score(b)).slice(0, Math.max(0, room));
}

/** A small pool of animated people that is handed to whoever is near the player. */
export class Cast {
  readonly shown = new Set<string>();
  private readonly slots: Slot[] = [];
  private readonly files: Map<PersonKind, CharacterFile>;
  private readonly scene: THREE.Object3D;

  constructor(scene: THREE.Object3D, files: Map<PersonKind, CharacterFile>) {
    this.scene = scene;
    this.files = files;
  }

  update(wants: Want[], room: number, dt: number) {
    const chosen = chooseCast(wants.filter((want) => this.files.has(want.kind)), this.shown, room);
    const keys = new Set(chosen.map((want) => want.key));
    for (const slot of this.slots) {
      if (slot.key && !keys.has(slot.key)) {
        slot.key = "";
        slot.actor.mesh.removeFromParent();
      }
    }
    this.shown.clear();
    for (const want of chosen) {
      const slot = this.slots.find((item) => item.key === want.key && item.kind === want.kind) ?? this.take(want.kind, room);
      if (!slot) continue;
      const fresh = slot.key !== want.key;
      slot.key = want.key;
      this.shown.add(want.key);
      const { actor } = slot;
      const parent = want.seat ?? this.scene;
      if (actor.mesh.parent !== parent) parent.add(actor.mesh);
      actor.mesh.position.set(want.x, want.y, want.z);
      actor.mesh.rotation.set(0, want.yaw, want.tilt ?? 0, "YXZ");
      actor.mesh.scale.setScalar(want.size);
      slot.shirt?.color.setHex(want.color);
      actor.play(want.clip, fresh ? 0 : 0.25);
      actor.pace(want.pace ?? 1);
      actor.update(dt);
    }
  }

  private take(kind: PersonKind, room: number) {
    const free = this.slots.find((slot) => !slot.key && slot.kind === kind);
    if (free) return free;
    if (this.slots.length >= room) {
      const index = this.slots.findIndex((slot) => !slot.key);
      if (index < 0) return null;
      this.free(this.slots.splice(index, 1)[0]!);
    }
    const slot: Slot = { kind, ...newPerson(this.files.get(kind)!), key: "" };
    this.slots.push(slot);
    return slot;
  }

  private free(slot: Slot) {
    slot.actor.dispose();
    slot.shirt?.dispose();
  }

  /** Takes seated people off a vehicle that is about to be removed. */
  leave(vehicle: THREE.Object3D) {
    for (const slot of this.slots) {
      let node: THREE.Object3D | null = slot.actor.mesh;
      while (node && node !== vehicle) node = node.parent;
      if (!node) continue;
      this.shown.delete(slot.key);
      slot.key = "";
      slot.actor.mesh.removeFromParent();
    }
  }

  dispose() {
    for (const slot of this.slots) this.free(slot);
    this.slots.length = 0;
    this.shown.clear();
  }
}
