import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import type { CharacterFile } from "./character-animator.ts";

/** Raise this number whenever a file under public/assets is replaced, so nobody keeps the old copy. */
const ASSET_VERSION = 5;

/** `far` is the lighter twin that rivals and traffic use. */
const VEHICLE_FILES = {
  tuk: { main: "models/vehicles/tuktuk_main.glb", far: "models/vehicles/tuktuk_far.glb" },
  trike: { main: "models/vehicles/trike_main.glb", far: "models/vehicles/trike_far.glb" },
  bus: { main: "models/vehicles/bus_main.glb" },
  sedan: { main: "models/vehicles/car_sedan.glb", far: "models/vehicles/car_sedan_far.glb" },
  sport: { main: "models/vehicles/car_sport.glb", far: "models/vehicles/car_sport_far.glb" },
  suv: { main: "models/vehicles/car_suv.glb", far: "models/vehicles/car_suv_far.glb" },
  scooter: { main: "models/vehicles/scooter_main.glb", far: "models/vehicles/scooter_far.glb" },
  bicycle: { main: "models/vehicles/bicycle_main.glb", far: "models/vehicles/bicycle_far.glb" },
} as const;
export type RideFile = keyof typeof VEHICLE_FILES;
const PEOPLE_FILES = {
  driver: "models/characters/driver.glb",
  man1: "models/characters/passenger_male_01.glb",
  man2: "models/characters/passenger_male_02.glb",
  woman1: "models/characters/passenger_female_01.glb",
} as const;
export type PersonKind = keyof typeof PEOPLE_FILES;
const STREET_SKY = "env/cairo_day_night.hdr";
const CLIPS_NEEDED = ["idle", "walk", "wave", "sit", "react"] as const;

export type Assets = {
  rides: Map<RideFile, { main?: THREE.Group; far?: THREE.Group }>;
  people: Map<PersonKind, CharacterFile>;
  sky: THREE.DataTexture | null;
};

let draco: DRACOLoader | null = null;

/** One decoder for the whole page. */
function dracoLoader(prefix = "") {
  draco ??= new DRACOLoader().setDecoderPath(`${prefix}/draco/`);
  return draco;
}

/**
 * Loads the vehicles, the people and the street reflections together.
 * A file that fails is reported and left empty, and the game draws its simple shape instead.
 */
export async function loadAssets(prefix: string, onProgress: (share: number) => void, patience = 25_000): Promise<Assets> {
  const manager = new THREE.LoadingManager();
  const rides = (Object.entries(VEHICLE_FILES) as Array<[RideFile, { main: string; far?: string }]>).flatMap(([key, files]) =>
    (["main", "far"] as const).flatMap((size) => (files[size] ? [{ key, size, file: files[size] }] : [])),
  );
  const jobs = rides.length + Object.keys(PEOPLE_FILES).length + 1;
  let best = 0;
  manager.onProgress = (_url, loaded) => {
    best = Math.max(best, Math.min(1, loaded / jobs));
    onProgress(best);
  };
  const models = new GLTFLoader(manager).setDRACOLoader(dracoLoader(prefix));
  const address = (file: string) => `${prefix}/assets/${file}?v=${ASSET_VERSION}`;
  const out: Assets = { rides: new Map(), people: new Map(), sky: null };
  const failed = (file: string) => (error: unknown) => console.error(`[assets] ${file} did not load, using the simple shape instead.`, error);

  const work = [
    ...rides.map(({ key, size, file }) =>
      models.loadAsync(address(file)).then((gltf) => {
        keep(gltf.scene);
        out.rides.set(key, { ...out.rides.get(key), [size]: gltf.scene });
      }, failed(file)),
    ),
    ...(Object.entries(PEOPLE_FILES) as Array<[PersonKind, string]>).map(([kind, file]) =>
      models.loadAsync(address(file)).then((gltf) => {
        const names = gltf.animations.map((clip) => clip.name.toLowerCase());
        const missing = CLIPS_NEEDED.filter((name) => !names.includes(name));
        if (missing.length) console.error(`[assets] ${file} is missing these clips: ${missing.join(", ")}`);
        if (!names.includes("idle") && !names.includes("sit")) return;
        keep(gltf.scene);
        out.people.set(kind, { scene: gltf.scene, animations: gltf.animations });
      }, failed(file)),
    ),
    new RGBELoader(manager).loadAsync(address(STREET_SKY)).then((sky) => {
      sky.mapping = THREE.EquirectangularReflectionMapping;
      out.sky = sky;
    }, failed(STREET_SKY)),
  ];
  // A connection that hangs must not hold the start button forever.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<void>((done) => {
    timer = setTimeout(() => {
      console.error("[assets] loading took too long, starting with what arrived.");
      done();
    }, patience);
  });
  await Promise.race([Promise.all(work), late]);
  clearTimeout(timer);
  onProgress(1);
  return out;
}

/** Every copy shares these shapes, so clearing one copy must not free them. */
function keep(root: THREE.Object3D) {
  root.traverse((node) => {
    if (node instanceof THREE.Mesh) node.userData.keepGeometry = true;
  });
}
