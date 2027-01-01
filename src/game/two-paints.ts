import * as THREE from "three";

/** The same shape with its faces sorted in two groups: those whose middle lies under `z`, and the rest. Nothing moves and nothing is added. */
export function splitAtZ(shape: THREE.BufferGeometry, z: number) {
  const place = shape.getAttribute("position");
  const faces = shape.index ? Array.from(shape.index.array) : Array.from({ length: place.count }, (_, i) => i);
  const under: number[] = [];
  const over: number[] = [];
  for (let i = 0; i + 2 < faces.length; i += 3) {
    const [a, b, c] = [faces[i]!, faces[i + 1]!, faces[i + 2]!];
    (place.getZ(a) + place.getZ(b) + place.getZ(c) < z * 3 ? under : over).push(a, b, c);
  }
  const made = shape.clone();
  made.setIndex([...under, ...over]);
  made.clearGroups();
  made.addGroup(0, under.length, 0);
  made.addGroup(under.length, over.length, 1);
  return made;
}
