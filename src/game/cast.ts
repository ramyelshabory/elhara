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

/** A scarf for a driver with a name: round the neck and down the front, moving with the chest. It is fitted to the body it is put on. */
export function wrapScarf(mesh: THREE.Object3D, color: number) {
  const neck = mesh.getObjectByName("Neck");
  const head = mesh.getObjectByName("Head");
  const chest = mesh.getObjectByName("Torso");
  if (!neck || !head || !chest) return null;
  mesh.updateWorldMatrix(true, true);
  const at = neck.getWorldPosition(new THREE.Vector3());
  const up = head.getWorldPosition(new THREE.Vector3()).sub(at);
  const size = up.length();
  if (size < 1e-4) return null;
  const cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const scarf = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(size * 1.3, size * 0.6, 7, 16), cloth);
  ring.rotation.x = Math.PI / 2 - 0.2;
  ring.position.y = size * 0.1;
  // One end in front, and one thrown over the shoulder: from behind, the player sees his own rank.
  const end = (x: number, z: number, long: number, lean: number) => {
    const cloak = new THREE.Mesh(new THREE.BoxGeometry(size * 1.1, size * long, size * 0.3), cloth);
    cloak.position.set(x * size, (-long / 2) * size, z * size);
    cloak.rotation.x = lean;
    return cloak;
  };
  scarf.add(ring, end(0.8, 1.95, 3.4, -0.12), end(-0.8, -1.75, 3.8, 0.06));
  // The people of the files look along their own forward, whichever way the game has turned them.
  scarf.position.copy(at);
  scarf.quaternion.copy(mesh.getWorldQuaternion(new THREE.Quaternion()));
  chest.attach(scarf);
  return scarf;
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
