import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as Vector3, S as TorusGeometry, _ as PerspectiveCamera, a as CapsuleGeometry, b as Scene, c as DirectionalLight, d as HemisphereLight, f as InstancedMesh, g as Object3D, h as MeshStandardMaterial, i as CanvasTexture, l as Fog, m as Mesh, n as BufferAttribute, o as Color, p as MathUtils, r as BufferGeometry, s as CylinderGeometry, t as BoxGeometry, u as Group, v as PlaneGeometry, w as WebGLRenderer, x as SphereGeometry, y as SRGBColorSpace } from "../_libs/three.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DYCl-kBZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ROAD_HALF = 6.6;
var STEP = 1 / 60;
var STATS = {
	tuktuk: {
		accel: 9.2,
		brake: 16,
		max: 11.2,
		drag: 3.2,
		turn: 1.75,
		radius: 1.2
	},
	bicycle: {
		accel: 11.5,
		brake: 13,
		max: 13.6,
		drag: 2.4,
		turn: 2.35,
		radius: .75
	},
	scooter: {
		accel: 14,
		brake: 18,
		max: 16.2,
		drag: 2.8,
		turn: 2.05,
		radius: .9
	},
	car: {
		accel: 10.4,
		brake: 16,
		max: 19.5,
		drag: 2.1,
		turn: 1.55,
		radius: 1.45
	},
	moto: {
		accel: 13.2,
		brake: 15,
		max: 21.5,
		drag: 2.3,
		turn: 2.15,
		radius: .85
	}
};
var COURSE_KNOTS = [
	{
		x: 0,
		z: 36
	},
	{
		x: 0,
		z: -30
	},
	{
		x: 0,
		z: -120
	},
	{
		x: 36,
		z: -168
	},
	{
		x: 110,
		z: -176
	},
	{
		x: 162,
		z: -132
	},
	{
		x: 170,
		z: -30
	},
	{
		x: 162,
		z: 48
	},
	{
		x: 110,
		z: 86
	},
	{
		x: 28,
		z: 74
	},
	{
		x: 0,
		z: 36
	}
];
function buildCourse() {
	const loop = COURSE_KNOTS.slice(0, -1);
	const n = loop.length;
	const dense = [];
	const steps = 16;
	for (let i = 0; i < n; i++) {
		const p0 = loop[(i - 1 + n) % n];
		const p1 = loop[i];
		const p2 = loop[(i + 1) % n];
		const p3 = loop[(i + 2) % n];
		for (let s = 0; s < steps; s++) {
			const t = s / steps;
			const t2 = t * t;
			const t3 = t2 * t;
			dense.push({
				x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
				z: .5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3)
			});
		}
	}
	const acc = [0];
	for (let i = 1; i < dense.length; i++) acc.push(acc[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].z - dense[i - 1].z));
	const close = Math.hypot(dense[0].x - dense[dense.length - 1].x, dense[0].z - dense[dense.length - 1].z);
	const total = acc[acc.length - 1] + close;
	const samples = [];
	const stride = 3;
	for (let s = 0; s < total - .01; s += stride) {
		let x = 0;
		let z = 0;
		let tx = 0;
		let tz = 0;
		if (s <= acc[acc.length - 1]) {
			let i = 1;
			while (i < acc.length - 1 && acc[i] < s) i++;
			const i0 = i - 1;
			const span = Math.max(1e-4, acc[i] - acc[i0]);
			const u = (s - acc[i0]) / span;
			const a = dense[i0];
			const b = dense[i];
			x = a.x + (b.x - a.x) * u;
			z = a.z + (b.z - a.z) * u;
			const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
			tx = (b.x - a.x) / len;
			tz = (b.z - a.z) / len;
		} else {
			const u = (s - acc[acc.length - 1]) / Math.max(1e-4, close);
			const a = dense[dense.length - 1];
			const b = dense[0];
			x = a.x + (b.x - a.x) * u;
			z = a.z + (b.z - a.z) * u;
			tx = (b.x - a.x) / Math.max(1e-4, close);
			tz = (b.z - a.z) / Math.max(1e-4, close);
		}
		samples.push({
			x,
			z,
			s,
			yaw: Math.atan2(-tx, -tz),
			tx,
			tz,
			rx: -tz,
			rz: tx
		});
	}
	return {
		samples,
		length: total
	};
}
var COURSE = buildCourse();
function sampleAt(distance) {
	const length = COURSE.length;
	let u = distance % length;
	if (u < 0) u += length;
	const samples = COURSE.samples;
	let i = 0;
	while (i < samples.length - 1 && samples[i + 1].s < u) i++;
	const a = samples[i];
	const b = samples[(i + 1) % samples.length];
	const span = b.s > a.s ? b.s - a.s : length - a.s + b.s;
	const t = Math.min(1, Math.max(0, span < .001 ? 0 : (u - a.s) / span));
	return {
		x: a.x + (b.x - a.x) * t,
		z: a.z + (b.z - a.z) * t,
		s: u,
		yaw: a.yaw,
		tx: a.tx,
		tz: a.tz,
		rx: a.rx,
		rz: a.rz
	};
}
function nearestCourse(x, z) {
	let best = 0;
	let bestD = 1e400;
	const samples = COURSE.samples;
	for (let i = 0; i < samples.length; i++) {
		const dx = x - samples[i].x;
		const dz = z - samples[i].z;
		const d = dx * dx + dz * dz;
		if (d < bestD) {
			bestD = d;
			best = i;
		}
	}
	const p = samples[best];
	return {
		...p,
		side: (x - p.x) * p.rx + (z - p.z) * p.rz
	};
}
function advanceAlong(prev, s) {
	const length = COURSE.length;
	let lap = Math.floor(prev / length);
	const d = s - (prev - lap * length);
	if (d > length * .5) lap -= 1;
	else if (d < -length * .5) lap += 1;
	return Math.max(0, lap * length + s);
}
var TRACKS = [
	"يا سلام على السرعة",
	"ليل الحارة",
	"كلاكس وناس",
	"عدّي يا وحش",
	"قهوة على الرصيف",
	"السباق سخن"
];
var PHRASES = [
	"يا سلام على السرعة!",
	"الجمهور قام!",
	"كلاكس يا بطل!",
	"الحارة كلها بتتفرج!",
	"عدّي يا وحش!",
	"خد بالك من الحيط!",
	"اصطدام! ركّز!",
	"يلا بينا!",
	"السباق سخن!"
];
var PLACES = [
	"الأول",
	"الثاني",
	"الثالث",
	"الرابع",
	"الخامس",
	"السادس",
	"السابع",
	"الثامن"
];
var BUILDING_COLORS = [
	0xd7c4a3,
	0xc9845a,
	0xe6d3b3,
	0xb86b4a,
	0xefe2cf,
	0xc9a27a
];
var SIGNS = [
	"بقالة",
	"قهوة",
	"مخبز",
	"حلاق",
	"عطارة",
	"عصير"
];
function mulberry32(seed) {
	let a = seed;
	return () => {
		a |= 0;
		a = a + 0x6d2b79f5 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function clamp(v, a, b) {
	return Math.max(a, Math.min(b, v));
}
function mountRace(host) {
	host.replaceChildren();
	const canvas = document.createElement("canvas");
	const hud = document.createElement("div");
	hud.className = "hud is-hidden";
	hud.innerHTML = "<div class='race-chip'><div><span>المركز</span><strong data-k='place'>—</strong></div><div><span>المسافة</span><strong data-k='dist'>—</strong></div></div><div class='radio'><b>راديو الحارة</b><span data-k='track'>يا سلام على السرعة</span></div><div class='radar-wrap'><canvas data-k='radar' width='180' height='180'></canvas></div><div class='speedo'><strong data-k='speed'>0</strong><span>كم/س</span></div>";
	const streak = document.createElement("div");
	streak.className = "streak";
	const grade = document.createElement("div");
	grade.className = "grade";
	const phrase = document.createElement("div");
	phrase.className = "phrase";
	const touch = document.createElement("div");
	touch.className = "touch is-hidden";
	touch.innerHTML = "<div class='cluster stack'><button type='button' data-act='throttle' aria-label='تسارع'>▲</button><button type='button' data-act='brake' aria-label='فرامل'>▼</button></div><button type='button' class='horn' data-act='horn' aria-label='كلاكس'>بوق</button><div class='cluster steer'><button type='button' data-act='left' aria-label='يسار'>◀</button><button type='button' data-act='right' aria-label='يمين'>▶</button></div>";
	const menu = document.createElement("div");
	menu.className = "menu";
	menu.innerHTML = "<div class='card'><p class='kicker'>مضمار شوارع · ٨ متسابقين</p><h1>سباق الحارة</h1><p class='lede'>اختار عربيتك أو التروسيكل، واسبق السبعة اللي قدامك لفة كاملة في الشوارع.</p><div class='choices'><button type='button' class='choice selected' data-vehicle='tuktuk'><i class='swatch tuk'></i><b>توك توك</b><small>برتقالي وأزرق</small></button><button type='button' class='choice' data-vehicle='bicycle'><i class='swatch bike'></i><b>دراجة</b><small>أحمر وأصفر</small></button><button type='button' class='choice' data-vehicle='scooter'><i class='swatch scoot'></i><b>سكوتر</b><small>أبيض ووردي</small></button><button type='button' class='choice' data-vehicle='car'><i class='swatch car'></i><b>عربية</b><small>سريعة وثقيلة</small></button><button type='button' class='choice' data-vehicle='moto'><i class='swatch trike'></i><b>تروسيكل</b><small>عجلة قدام واتنين ورا</small></button></div><div class='gender'><button type='button' class='choice selected' data-rider='boy'><b>ولد</b><small>السائق</small></button><button type='button' class='choice' data-rider='girl'><b>بنت</b><small>السائقة</small></button></div><button type='button' class='go' data-act='start'>ابدأ السباق</button><p class='hint'>كمبيوتر: W تسارع · S فرامل · A يسار · D يمين · مسافة كلاكس</p><p class='best' data-k='best'></p></div>";
	const sheet = document.createElement("div");
	sheet.className = "sheet is-hidden";
	sheet.innerHTML = "<div class='card'><p class='kicker'>النهاية</p><p class='place' data-k='finish-place'></p><p class='lede' data-k='finish-time'></p><div class='row'><button type='button' data-act='retry'>مرة تانية</button><button type='button' class='ghost' data-act='menu'>القائمة</button></div></div>";
	host.append(canvas, grade, streak, hud, phrase, touch, menu, sheet);
	const placeEl = hud.querySelector("[data-k='place']");
	const distEl = hud.querySelector("[data-k='dist']");
	const speedEl = hud.querySelector("[data-k='speed']");
	const trackEl = hud.querySelector("[data-k='track']");
	const radar = hud.querySelector("[data-k='radar']");
	const radarCtx = radar.getContext("2d");
	const bestEl = menu.querySelector("[data-k='best']");
	const finishPlace = sheet.querySelector("[data-k='finish-place']");
	const finishTime = sheet.querySelector("[data-k='finish-time']");
	let vehicle = "tuktuk";
	let rider = "boy";
	let phase = "menu";
	let phraseTimer = 0;
	let hornCd = 0;
	let shake = 0;
	let raceTime = 0;
	let finishedOnce = false;
	let previewT = 0;
	const keys = /* @__PURE__ */ new Set();
	let probeKeys = null;
	let steerOverride = null;
	const touchState = {
		throttle: 0,
		brake: 0,
		left: false,
		right: false,
		horn: false
	};
	const rand = mulberry32(11);
	const mats = /* @__PURE__ */ new Map();
	const disposables = [];
	function mat(hex, rough = .62, metal = .05) {
		const key = `${hex}-${rough}-${metal}`;
		let material = mats.get(key);
		if (!material) {
			material = new MeshStandardMaterial({
				color: hex,
				roughness: rough,
				metalness: metal
			});
			mats.set(key, material);
			disposables.push(material);
		}
		return material;
	}
	function solidBox(w, h, d, color, rough = .6, metal = .05) {
		const mesh = new Mesh(new BoxGeometry(w, h, d), mat(color, rough, metal));
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		return mesh;
	}
	function tube(a, b, radius, color) {
		const dir = new Vector3().subVectors(b, a);
		const len = Math.max(.05, dir.length());
		const mesh = new Mesh(new CylinderGeometry(radius, radius, len, 7), mat(color, .4, .25));
		mesh.position.copy(a).add(b).multiplyScalar(.5);
		mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
		mesh.castShadow = true;
		return mesh;
	}
	function makeWheel(radius, width, rim, wall = 0, spokes = 0) {
		const pivot = new Group();
		const tire = new Mesh(new CylinderGeometry(radius, radius, width, 22), mat(1710618, .92, .02));
		tire.rotation.z = Math.PI / 2;
		tire.castShadow = true;
		const rimMesh = new Mesh(new CylinderGeometry(radius * .62, radius * .62, width * .62, 16), mat(rim, .32, .62));
		rimMesh.rotation.z = Math.PI / 2;
		pivot.add(tire, rimMesh);
		if (wall) {
			const side = new Mesh(new TorusGeometry(radius * .9, width * .38, 6, 20), mat(wall, .62, .04));
			side.rotation.y = Math.PI / 2;
			pivot.add(side);
		}
		if (spokes > 0) {
			const spokeMat = mat(0xd5dbe3, .3, .7);
			for (let i = 0; i < spokes; i++) {
				const spoke = new Mesh(new BoxGeometry(width * .18, radius * .96, .012), spokeMat);
				spoke.rotation.x = i / spokes * Math.PI;
				pivot.add(spoke);
			}
		}
		return pivot;
	}
	function limb(x, y, color) {
		const pivot = new Group();
		pivot.position.set(x, y, 0);
		const mesh = new Mesh(new CapsuleGeometry(.042, .18, 3, 5), mat(color, .65));
		mesh.position.y = -.13;
		mesh.castShadow = true;
		pivot.add(mesh);
		return pivot;
	}
	function makeRider(kind) {
		const g = new Group();
		const skin = kind === "girl" ? 0xf3c2a5 : 0xd9a57a;
		const shirt = kind === "girl" ? 0xf2c14e : 2381734;
		const pants = kind === "girl" ? 2764083 : 1981023;
		const torso = new Mesh(new CapsuleGeometry(.16, .32, 4, 8), mat(shirt, .7));
		torso.position.y = .42;
		torso.castShadow = true;
		const head = new Mesh(new SphereGeometry(.15, 14, 12), mat(skin, .55));
		head.position.y = .82;
		head.castShadow = true;
		const hair = new Mesh(new SphereGeometry(kind === "girl" ? .17 : .15, 12, 10), mat(kind === "girl" ? 1708557 : 2826520, .8));
		hair.position.y = kind === "girl" ? .9 : .92;
		hair.scale.set(1, kind === "girl" ? 1.3 : .65, 1.05);
		const armL = limb(-.2, .52, skin);
		const armR = limb(.2, .52, skin);
		const legL = limb(-.08, .16, pants);
		const legR = limb(.08, .16, pants);
		g.add(torso, head, hair, armL, armR, legL, legR);
		if (kind === "girl") {
			const scarf = solidBox(.22, .26, .14, 0xc23b5a);
			scarf.position.set(0, .68, .02);
			g.add(scarf);
		}
		return {
			root: g,
			head,
			armL,
			armR,
			legL,
			legR,
			baseY: 0
		};
	}
	function makeSignTexture(text, bg, fg) {
		const c = document.createElement("canvas");
		c.width = 512;
		c.height = 256;
		const g = c.getContext("2d");
		if (!g) return null;
		g.fillStyle = bg;
		g.fillRect(0, 0, 512, 256);
		g.fillStyle = fg;
		g.font = "700 112px 'FreeSerif', 'DejaVu Sans', sans-serif";
		g.textAlign = "center";
		g.textBaseline = "middle";
		g.fillText(text, 256, 136);
		const tex = new CanvasTexture(c);
		tex.colorSpace = SRGBColorSpace;
		disposables.push(tex);
		return tex;
	}
	function sticker(w, h, draw) {
		const board = document.createElement("canvas");
		board.width = 512;
		board.height = 512;
		const g = board.getContext("2d");
		const mesh = new Mesh(new PlaneGeometry(w, h));
		if (!g) return mesh;
		draw(g);
		const tex = new CanvasTexture(board);
		tex.colorSpace = SRGBColorSpace;
		const material = new MeshStandardMaterial({
			map: tex,
			roughness: .48,
			metalness: .04,
			transparent: true,
			depthWrite: false
		});
		disposables.push(tex, material);
		mesh.material = material;
		return mesh;
	}
	function poseRider(person, pose) {
		if (pose === "bicycle") {
			person.root.rotation.x = .48;
			person.armL.rotation.set(-1.05, 0, .2);
			person.armR.rotation.set(-1.05, 0, -.2);
			person.legL.rotation.x = .55;
			person.legR.rotation.x = -.15;
		} else if (pose === "scooter" || pose === "moto") {
			person.root.rotation.x = pose === "moto" ? .18 : 0;
			person.armL.rotation.set(-.95, 0, .38);
			person.armR.rotation.set(-.95, 0, -.38);
			person.legL.rotation.x = .62;
			person.legR.rotation.x = .28;
		} else {
			person.armL.rotation.set(-.55, 0, .42);
			person.armR.rotation.set(-.55, 0, -.42);
			person.legL.rotation.x = 1.15;
			person.legR.rotation.x = 1.15;
		}
	}
	function wheelAt(parent, wheels, x, y, z, r, w, rim, wall = 0, spokes = 0) {
		const pivot = makeWheel(r, w, rim, wall, spokes);
		pivot.position.set(x, y, z);
		parent.add(pivot);
		wheels.push({
			pivot,
			radius: r
		});
	}
	function buildVehicle(kind, who, palette) {
		const root = new Group();
		const visual = new Group();
		root.add(visual);
		const wheels = [];
		const person = makeRider(who);
		const playerKit = palette === "player";
		if (kind === "tuktuk") {
			const body = playerKit ? 0xe36a1c : 0xf3e2c4;
			const trim = playerKit ? 1920649 : 0xf6e6a;
			const roofC = playerKit ? 0xd45312 : 0xe7c98a;
			const skirt = solidBox(1.28, .28, 1.85, trim, .48, .08);
			skirt.position.set(0, .5, .02);
			const nose = solidBox(1.08, .38, .72, body, .42, .12);
			nose.position.set(0, .74, -.72);
			const noseCap = solidBox(.72, .22, .28, body, .42, .12);
			noseCap.position.set(0, .58, -1.08);
			const fender = solidBox(.42, .08, .62, body, .45, .1);
			fender.position.set(0, .58, -1.18);
			const cabin = solidBox(1.22, .16, 1.35, body, .45, .1);
			cabin.position.set(0, .78, .18);
			const sideR = solidBox(.07, .92, 1.2, body, .45, .1);
			sideR.position.set(.6, 1.28, .12);
			const sideL = solidBox(.07, .92, .62, body, .45, .1);
			sideL.position.set(-.6, 1.28, .38);
			const pillar = solidBox(.07, .7, .07, 2764083, .4, .35);
			pillar.position.set(-.5, 1.25, -.28);
			const roof = solidBox(1.34, .07, 1.48, roofC, .5, .08);
			roof.position.set(0, 1.78, .12);
			const header = solidBox(1.22, .16, .1, trim, .45, .1);
			header.position.set(0, 1.62, .82);
			const bench = solidBox(1.02, .12, .46, trim, .72);
			bench.position.set(0, .96, .38);
			const benchBack = solidBox(1.02, .42, .08, trim, .72);
			benchBack.position.set(0, 1.18, .58);
			const driverSeat = solidBox(.42, .1, .4, 1710618, .7);
			driverSeat.position.set(0, .9, -.08);
			const driverBack = solidBox(.4, .46, .07, 1710618, .7);
			driverBack.position.set(0, 1.12, .1);
			const step = solidBox(.34, .06, .42, body, .5, .1);
			step.position.set(-.72, .42, -.05);
			const glassMat = new MeshStandardMaterial({
				color: 0x9fd4ea,
				roughness: .06,
				metalness: .2,
				transparent: true,
				opacity: .42
			});
			disposables.push(glassMat);
			const glass = new Mesh(new PlaneGeometry(1.05, .62), glassMat);
			glass.position.set(0, 1.32, -.55);
			glass.rotation.x = .42;
			const wiper = solidBox(.46, .02, .03, 1118481, .4, .3);
			wiper.position.set(.12, 1.18, -.62);
			wiper.rotation.z = .4;
			const lampMat = new MeshStandardMaterial({
				color: 0xfff6d8,
				roughness: .25,
				metalness: .1,
				emissive: new Color(0xffe7a8),
				emissiveIntensity: .8
			});
			disposables.push(lampMat);
			const lampL = new Mesh(new SphereGeometry(.09, 14, 10), lampMat);
			lampL.position.set(-.32, .7, -1.08);
			const lampR = lampL.clone();
			lampR.position.x = .32;
			const tailMat = new MeshStandardMaterial({
				color: 0xc42828,
				roughness: .35,
				emissive: new Color(9048594),
				emissiveIntensity: .4
			});
			disposables.push(tailMat);
			const tail = new Mesh(new BoxGeometry(.16, .1, .05), tailMat);
			tail.position.set(-.42, .72, .96);
			const tail2 = tail.clone();
			tail2.position.x = .42;
			const mirror = solidBox(.16, .08, .06, 2236962, .3, .5);
			mirror.position.set(.72, 1.35, -.35);
			const rack = [
				solidBox(1.05, .035, .04, 2829099, .4, .55),
				solidBox(1.05, .035, .04, 2829099, .4, .55),
				solidBox(.04, .035, 1.15, 2829099, .4, .55),
				solidBox(.04, .035, 1.15, 2829099, .4, .55)
			];
			rack[0].position.set(0, 1.9, .35);
			rack[1].position.set(0, 1.9, -.15);
			rack[2].position.set(-.42, 1.9, .1);
			rack[3].position.set(.42, 1.9, .1);
			const plate = sticker(.36, .2, (g) => {
				g.fillStyle = "#141414";
				g.fillRect(40, 150, 432, 210);
				g.strokeStyle = "#f2c14e";
				g.lineWidth = 14;
				g.strokeRect(48, 158, 416, 194);
				g.fillStyle = "#f7f1e6";
				g.font = "700 92px sans-serif";
				g.textAlign = "center";
				g.fillText("EGY", 256, 230);
				g.font = "700 78px sans-serif";
				g.fillText(playerKit ? "1987" : "2026", 256, 320);
			});
			plate.position.set(0, .62, -1.2);
			plate.rotation.y = Math.PI;
			const wings = sticker(.7, .28, (g) => {
				g.fillStyle = "#1d4e89";
				g.beginPath();
				g.moveTo(250, 360);
				g.quadraticCurveTo(80, 220, 16, 80);
				g.quadraticCurveTo(150, 180, 250, 250);
				g.fill();
				g.beginPath();
				g.moveTo(262, 360);
				g.quadraticCurveTo(432, 220, 496, 80);
				g.quadraticCurveTo(362, 180, 262, 250);
				g.fill();
				g.fillStyle = "#e6b15a";
				g.beginPath();
				g.arc(256, 300, 58, 0, Math.PI * 2);
				g.fill();
			});
			wings.position.set(0, .9, -1.09);
			wings.rotation.y = Math.PI;
			const pharaoh = sticker(.46, .62, (g) => {
				g.fillStyle = "#1d4e89";
				g.beginPath();
				g.moveTo(256, 36);
				g.lineTo(430, 210);
				g.lineTo(390, 470);
				g.lineTo(122, 470);
				g.lineTo(82, 210);
				g.closePath();
				g.fill();
				g.fillStyle = "#f2c14e";
				for (let i = 0; i < 5; i++) g.fillRect(148 + i * 46, 160, 16, 300);
				g.fillStyle = "#e6b15a";
				g.beginPath();
				g.ellipse(256, 290, 78, 96, 0, 0, Math.PI * 2);
				g.fill();
				g.fillStyle = "#1a120d";
				g.beginPath();
				g.ellipse(224, 278, 16, 9, 0, 0, Math.PI * 2);
				g.ellipse(288, 278, 16, 9, 0, 0, Math.PI * 2);
				g.fill();
			});
			pharaoh.position.set(.66, 1.28, .12);
			pharaoh.rotation.y = Math.PI / 2;
			const badge = sticker(.78, .24, (g) => {
				g.fillStyle = "#163a6b";
				g.fillRect(16, 150, 480, 200);
				g.fillStyle = "#f2c14e";
				g.font = "800 104px sans-serif";
				g.textAlign = "center";
				g.textBaseline = "middle";
				g.fillText("TUK-TUK", 256, 255);
			});
			badge.position.set(0, 1.66, .9);
			const badgeFront = badge.clone();
			badgeFront.position.set(0, 1.95, -.62);
			badgeFront.rotation.y = Math.PI;
			person.root.position.set(0, .74, -.12);
			person.baseY = .74;
			poseRider(person, "tuktuk");
			visual.add(skirt, nose, noseCap, fender, cabin, sideR, sideL, pillar, roof, header, bench, benchBack, driverSeat, driverBack, step, glass, wiper, lampL, lampR, tail, tail2, mirror, ...rack, plate, wings, pharaoh, badge, badgeFront, person.root);
			wheelAt(visual, wheels, 0, .36, -1.16, .36, .18, 2236962);
			wheelAt(visual, wheels, -.64, .36, .78, .36, .18, 3355443);
			wheelAt(visual, wheels, .64, .36, .78, .36, .18, 3355443);
		} else if (kind === "bicycle") {
			const red = playerKit ? 0xd22525 : 0xf4f6f8;
			const blue = playerKit ? 1920936 : 2059082;
			const gold = playerKit ? 0xf0c014 : 0xe07a32;
			const rear = new Vector3(0, .42, .74);
			const front = new Vector3(0, .42, -.78);
			const bb = new Vector3(0, .42, .02);
			const seatP = new Vector3(0, 1.02, .28);
			const head = new Vector3(0, .96, -.52);
			visual.add(tube(rear, bb, .03, blue), tube(bb, head, .034, red), tube(seatP, head, .032, red), tube(rear, seatP, .026, red), tube(head, front, .03, blue), tube(new Vector3(0, .62, -.62), front, .028, gold), tube(new Vector3(0, .42, .28), rear, .024, gold));
			const seat = solidBox(.16, .05, .28, 1447446, .55);
			seat.position.set(0, 1.08, .3);
			const post = solidBox(.04, .22, .04, 2236962, .35, .4);
			post.position.set(0, .96, .26);
			const stem = solidBox(.04, .16, .04, 2236962, .3, .45);
			stem.position.set(0, 1.08, -.52);
			const bar = solidBox(.46, .035, .045, gold, .4, .2);
			bar.position.set(0, 1.16, -.56);
			const dropL = new Mesh(new TorusGeometry(.11, .018, 6, 12, Math.PI), mat(gold, .4, .15));
			dropL.rotation.y = Math.PI / 2;
			dropL.position.set(-.2, 1.05, -.56);
			const dropR = dropL.clone();
			dropR.position.x = .2;
			const crank = new Group();
			crank.position.set(.09, .42, .02);
			const arm = solidBox(.03, .32, .04, 2236962, .35, .5);
			const pedal = solidBox(.1, .03, .05, 1118481, .5, .2);
			pedal.position.y = -.16;
			crank.add(arm, pedal);
			visual.add(crank);
			wheels.push({
				pivot: crank,
				radius: .1
			});
			const chain = tube(new Vector3(.08, .42, .02), new Vector3(.08, .42, .62), .012, 2236962);
			person.root.position.set(0, .86, .12);
			person.baseY = .86;
			poseRider(person, "bicycle");
			visual.add(seat, post, stem, bar, dropL, dropR, chain, person.root);
			wheelAt(visual, wheels, 0, .42, -.78, .42, .07, 2764083, 0xd7b07a, 8);
			wheelAt(visual, wheels, 0, .42, .74, .42, .07, 2764083, 0xd7b07a, 8);
		} else if (kind === "scooter") {
			const shell = playerKit ? 0xf7f7f8 : 2764083;
			const pink = playerKit ? 0xe4378b : 0xc6f135;
			const deck = solidBox(.38, .07, .85, 1842722, .55, .15);
			deck.position.set(0, .46, .02);
			const fairing = solidBox(.46, .62, .42, shell, .32, .18);
			fairing.position.set(0, .86, -.62);
			const nose = solidBox(.34, .28, .22, shell, .32, .18);
			nose.position.set(0, .72, -.86);
			const stripe = solidBox(.5, .08, .36, pink, .4, .12);
			stripe.position.set(0, .78, -.64);
			const belly = solidBox(.42, .22, .7, pink, .4, .12);
			belly.position.set(0, .58, .05);
			const side = solidBox(.5, .28, .85, shell, .35, .16);
			side.position.set(0, .74, .12);
			const seat = solidBox(.32, .12, .62, 1710618, .7);
			seat.position.set(0, .96, .18);
			const hump = solidBox(.28, .1, .28, 1710618, .7);
			hump.position.set(0, 1.04, .38);
			const tail = solidBox(.28, .22, .28, pink, .4, .12);
			tail.position.set(0, .78, .58);
			const stem = solidBox(.05, .42, .05, 2236962, .3, .5);
			stem.position.set(0, 1.12, -.48);
			const bar = solidBox(.62, .04, .05, 1710618, .35, .45);
			bar.position.set(0, 1.32, -.48);
			const mirrorL = solidBox(.12, .06, .05, 2236962, .3, .55);
			mirrorL.position.set(-.34, 1.42, -.42);
			const mirrorR = mirrorL.clone();
			mirrorR.position.x = .34;
			const glassMat = new MeshStandardMaterial({
				color: 1844267,
				roughness: .05,
				metalness: .35,
				transparent: true,
				opacity: .55
			});
			disposables.push(glassMat);
			const screen = new Mesh(new PlaneGeometry(.42, .32), glassMat);
			screen.position.set(0, 1.22, -.58);
			screen.rotation.x = .35;
			const lampMat = new MeshStandardMaterial({
				color: 0xd7ecff,
				emissive: new Color(0x9fd4ff),
				emissiveIntensity: .9,
				roughness: .2
			});
			disposables.push(lampMat);
			const lamp = new Mesh(new BoxGeometry(.28, .06, .04), lampMat);
			lamp.position.set(0, .84, -.98);
			const exhaust = new Mesh(new CylinderGeometry(.06, .07, .42, 10), mat(0xb7bdc4, .3, .7));
			exhaust.rotation.x = Math.PI / 2;
			exhaust.position.set(.28, .42, .48);
			const mark = sticker(.28, .14, (g) => {
				g.fillStyle = playerKit ? "#e4378b" : "#c6f135";
				g.font = "800 150px sans-serif";
				g.textAlign = "center";
				g.textBaseline = "middle";
				g.fillText("R3", 256, 270);
			});
			mark.position.set(.27, .78, -.15);
			mark.rotation.y = Math.PI / 2;
			const fork = tube(new Vector3(0, .7, -.7), new Vector3(0, .36, -.9), .025, 0xc5c9ce);
			person.root.position.set(0, .78, .08);
			person.baseY = .78;
			poseRider(person, "scooter");
			visual.add(deck, fairing, nose, stripe, belly, side, seat, hump, tail, stem, bar, mirrorL, mirrorR, screen, lamp, exhaust, mark, fork, person.root);
			wheelAt(visual, wheels, 0, .34, -.9, .34, .12, pink);
			wheelAt(visual, wheels, 0, .32, .58, .32, .16, 2236962);
		} else if (kind === "car") {
			const paint = playerKit ? 0xf7f7f8 : 0xf0c014;
			const accent = playerKit ? 0xd22525 : 1920649;
			const shell = solidBox(1.72, .38, 3.35, paint, .32, .28);
			shell.position.set(0, .58, 0);
			const skirt = solidBox(1.78, .16, 3.45, 1711136, .55, .2);
			skirt.position.set(0, .36, 0);
			const cabin = solidBox(1.5, .42, 1.45, paint, .3, .25);
			cabin.position.set(0, .95, .05);
			const roof = solidBox(1.35, .08, 1.2, accent, .35, .2);
			roof.position.set(0, 1.2, .02);
			const hood = solidBox(1.5, .1, .9, paint, .28, .35);
			hood.position.set(0, .84, -1.15);
			const stripe = solidBox(.16, .05, 3.4, accent, .4, .15);
			stripe.position.set(0, .8, 0);
			const spoiler = solidBox(1.4, .06, .22, accent, .35, .2);
			spoiler.position.set(0, 1.12, 1.55);
			const legL = solidBox(.06, .16, .06, 2236962, .4, .4);
			legL.position.set(-.48, 1, 1.55);
			const legR = legL.clone();
			legR.position.x = .48;
			const glassMat = new MeshStandardMaterial({
				color: 0x9fd4ea,
				roughness: .05,
				metalness: .25,
				transparent: true,
				opacity: .4
			});
			disposables.push(glassMat);
			const glass = new Mesh(new PlaneGeometry(1.35, .48), glassMat);
			glass.position.set(0, 1.05, -.72);
			glass.rotation.x = .42;
			const lampMat = new MeshStandardMaterial({
				color: 0xfff6d8,
				emissive: new Color(0xffe7a8),
				emissiveIntensity: .9,
				roughness: .2
			});
			disposables.push(lampMat);
			const lampL = new Mesh(new BoxGeometry(.22, .08, .06), lampMat);
			lampL.position.set(-.55, .62, -1.68);
			const lampR = lampL.clone();
			lampR.position.x = .55;
			const tailMat = new MeshStandardMaterial({
				color: 0xc42828,
				emissive: new Color(9048594),
				emissiveIntensity: .55,
				roughness: .35
			});
			disposables.push(tailMat);
			const tailL = new Mesh(new BoxGeometry(.28, .08, .06), tailMat);
			tailL.position.set(-.55, .7, 1.7);
			const tailR = tailL.clone();
			tailR.position.x = .55;
			person.root.position.set(0, .7, .02);
			person.baseY = .7;
			poseRider(person, "car");
			visual.add(shell, skirt, cabin, roof, hood, stripe, spoiler, legL, legR, glass, lampL, lampR, tailL, tailR, person.root);
			wheelAt(visual, wheels, -.78, .34, -1.15, .34, .22, 2236962);
			wheelAt(visual, wheels, .78, .34, -1.15, .34, .22, 2236962);
			wheelAt(visual, wheels, -.78, .34, 1.18, .34, .24, 2236962);
			wheelAt(visual, wheels, .78, .34, 1.18, .34, .24, 2236962);
		} else {
			const frameC = 1710618;
			const tankC = playerKit ? 2067020 : 0xe36a1c;
			const bedC = playerKit ? 0xf2c14e : 1920649;
			const tank = solidBox(.42, .28, .7, tankC, .35, .2);
			tank.position.set(0, .78, -.15);
			const seat = solidBox(.36, .1, .42, 1447446, .6);
			seat.position.set(0, .86, .28);
			const bed = solidBox(.85, .28, .7, bedC, .5, .1);
			bed.position.set(0, .62, .72);
			const rail = solidBox(.08, .28, .7, frameC, .4, .3);
			rail.position.set(-.4, .88, .72);
			const railR = rail.clone();
			railR.position.x = .4;
			const stem = solidBox(.05, .4, .05, frameC, .3, .45);
			stem.position.set(0, .95, -.7);
			const bar = solidBox(.7, .04, .05, frameC, .3, .4);
			bar.position.set(0, 1.16, -.7);
			const fork = tube(new Vector3(0, .85, -.62), new Vector3(0, .36, -1.05), .03, 0xc5c9ce);
			person.root.position.set(0, .78, .12);
			person.baseY = .78;
			poseRider(person, "moto");
			visual.add(tank, seat, bed, rail, railR, stem, bar, fork, person.root);
			wheelAt(visual, wheels, 0, .36, -1.05, .36, .14, tankC);
			wheelAt(visual, wheels, -.4, .34, .7, .34, .16, 2236962);
			wheelAt(visual, wheels, .4, .34, .7, .34, .16, 2236962);
		}
		return {
			root,
			visual,
			wheels,
			rider: person
		};
	}
	const scene = new Scene();
	scene.background = new Color(0xf0a06a);
	scene.fog = new Fog(0xe8b184, 24, 120);
	const camera = new PerspectiveCamera(62, 1, .1, 220);
	camera.position.set(0, 4.2, 16);
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
	renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = 2;
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = 4;
	renderer.toneMappingExposure = 1.14;
	scene.add(new HemisphereLight(0xffc49a, 7030320, .95));
	const sun = new DirectionalLight(0xffb15a, 2.7);
	sun.position.set(-18, 9, 14);
	sun.castShadow = true;
	sun.shadow.mapSize.set(1024, 1024);
	sun.shadow.camera.near = 1;
	sun.shadow.camera.far = 52;
	sun.shadow.camera.left = -18;
	sun.shadow.camera.right = 18;
	sun.shadow.camera.top = 18;
	sun.shadow.camera.bottom = -18;
	sun.shadow.bias = -4e-4;
	scene.add(sun, sun.target);
	const ground = new Mesh(new PlaneGeometry(320, 380), mat(0xd8c4a0, .95));
	ground.rotation.x = -Math.PI / 2;
	ground.position.set(84, -.04, -46);
	ground.receiveShadow = true;
	scene.add(ground);
	function ribbon(half, y, colorHex, rough = .86) {
		const samples = COURSE.samples;
		const count = samples.length;
		const positions = new Float32Array(count * 6);
		const indices = [];
		for (let i = 0; i < count; i++) {
			const point = samples[i];
			positions.set([
				point.x - point.rx * half,
				y,
				point.z - point.rz * half
			], i * 6);
			positions.set([
				point.x + point.rx * half,
				y,
				point.z + point.rz * half
			], i * 6 + 3);
		}
		for (let i = 0; i < count; i++) {
			const j = (i + 1) % count;
			const a = i * 2;
			const b = a + 1;
			const c = j * 2;
			const d = c + 1;
			indices.push(a, c, b, b, c, d);
		}
		const geo = new BufferGeometry();
		geo.setAttribute("position", new BufferAttribute(positions, 3));
		geo.setIndex(indices);
		geo.computeVertexNormals();
		disposables.push(geo);
		const mesh = new Mesh(geo, mat(colorHex, rough, .05));
		mesh.receiveShadow = true;
		return mesh;
	}
	scene.add(ribbon(9.1, .01, 0xcbb892, .96));
	scene.add(ribbon(ROAD_HALF, .035, 3817544, .78));
	const dummy = new Object3D();
	const color = new Color();
	function edgeLine(offset, width, y, colorHex) {
		const lineSamples = COURSE.samples;
		const count = lineSamples.length;
		const positions = new Float32Array(count * 6);
		const indices = [];
		for (let i = 0; i < count; i++) {
			const point = lineSamples[i];
			const cx = point.x + point.rx * offset;
			const cz = point.z + point.rz * offset;
			const half = width * .5;
			positions.set([
				cx - point.rx * half,
				y,
				cz - point.rz * half
			], i * 6);
			positions.set([
				cx + point.rx * half,
				y,
				cz + point.rz * half
			], i * 6 + 3);
		}
		for (let i = 0; i < count; i++) {
			const j = (i + 1) % count;
			const a = i * 2;
			const b = a + 1;
			const c = j * 2;
			const d = c + 1;
			indices.push(a, c, b, b, c, d);
		}
		const geo = new BufferGeometry();
		geo.setAttribute("position", new BufferAttribute(positions, 3));
		geo.setIndex(indices);
		geo.computeVertexNormals();
		disposables.push(geo);
		const mesh = new Mesh(geo, mat(colorHex, .42, .02));
		mesh.receiveShadow = true;
		scene.add(mesh);
	}
	edgeLine(6.279999999999999, .18, .05, 0xf4f7fb);
	edgeLine(-6.279999999999999, .18, .05, 0xf4f7fb);
	function paintDashes(offset, stride, phase, width, length, colorHex) {
		const lineSamples = COURSE.samples;
		const mesh = new InstancedMesh(new BoxGeometry(width, .025, length), mat(colorHex, .4, .02), Math.ceil(lineSamples.length / stride) + 1);
		let n = 0;
		for (let i = phase; i < lineSamples.length; i += stride) {
			const point = lineSamples[i];
			dummy.position.set(point.x + point.rx * offset, .055, point.z + point.rz * offset);
			dummy.rotation.set(0, point.yaw, 0);
			dummy.scale.set(1, 1, 1);
			dummy.updateMatrix();
			mesh.setMatrixAt(n, dummy.matrix);
			n++;
		}
		mesh.count = n;
		mesh.instanceMatrix.needsUpdate = true;
		scene.add(mesh);
	}
	paintDashes(0, 2, 0, .16, 2.15, 0xf7f7f8);
	paintDashes(-2.35, 2, 1, .12, 1.7, 0xf7f7f8);
	paintDashes(2.35, 2, 1, .12, 1.7, 0xf7f7f8);
	const zebraAt = sampleAt(1.5);
	for (let lane = -8; lane <= 8; lane++) {
		const stripe = solidBox(.42, .02, 1.15, lane % 2 === 0 ? 0xf7f7f8 : 2762276, .45);
		stripe.position.set(zebraAt.x + zebraAt.rx * lane * .55, .06, zebraAt.z + zebraAt.rz * lane * .55);
		stripe.rotation.y = zebraAt.yaw;
		scene.add(stripe);
	}
	const buildings = new InstancedMesh(new BoxGeometry(1, 1, 1), mat(0xffffff, .9), 80);
	buildings.receiveShadow = true;
	const windows = new InstancedMesh(new PlaneGeometry(1, 1), mat(0xffffff, .2, .05), 420);
	const persons = [];
	let bi = 0;
	let wi = 0;
	const signColors = [
		"#1d4e89",
		"#8c2f2f",
		"#2f6b3a",
		"#c45512",
		"#3d348b",
		"#1f6b6b"
	];
	const samples = COURSE.samples;
	for (let i = 0; i < samples.length && bi < 80; i += 6) {
		const point = samples[i];
		const ahead = samples[(i + 2) % samples.length];
		if (Math.hypot(point.tx - ahead.tx, point.tz - ahead.tz) > .45) continue;
		for (const side of [-1, 1]) {
			if (bi >= 80) break;
			const h = 6 + rand() * 6;
			const depth = 5.2;
			const width = 7.2;
			const outward = 11;
			dummy.position.set(point.x + point.rx * side * outward, h / 2, point.z + point.rz * side * outward);
			dummy.rotation.set(0, point.yaw, 0);
			dummy.scale.set(depth, h, width);
			dummy.updateMatrix();
			buildings.setMatrixAt(bi, dummy.matrix);
			color.setHex(BUILDING_COLORS[bi % BUILDING_COLORS.length]);
			buildings.setColorAt(bi, color);
			const face = 8.299999999999999;
			const faceYaw = Math.atan2(-side * point.rx, -side * point.rz);
			for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
				const yy = 1.8 + row * 2.1;
				if (yy > h - .8 || wi >= 420) continue;
				const along = (col - .5) * 2.2;
				dummy.position.set(point.x + point.rx * side * face + point.tx * along, yy, point.z + point.rz * side * face + point.tz * along);
				dummy.rotation.set(0, faceYaw, 0);
				dummy.scale.set(.9, 1.15, 1);
				dummy.updateMatrix();
				windows.setMatrixAt(wi, dummy.matrix);
				color.setHex(rand() > .7 ? 0xf3d7a4 : 0xb7d7e6);
				windows.setColorAt(wi, color);
				wi++;
			}
			if (h > 6.4 && persons.length < 120 && bi % 2 === 0) {
				const by = 3.2;
				const slab = solidBox(2.1, .1, .7, 9077112, .85);
				slab.position.set(point.x + point.rx * side * 8.499999999999998, by, point.z + point.rz * side * 8.499999999999998);
				slab.rotation.y = point.yaw;
				scene.add(slab);
				persons.push({
					x: point.x + point.rx * side * face,
					y: 3.62,
					z: point.z + point.rz * side * face,
					phase: rand() * 6,
					yaw: Math.atan2(side * point.rx, side * point.rz),
					spot: "balcony",
					scale: .88 + rand() * .16
				});
			}
			if (bi % 3 === 0) {
				const tex = makeSignTexture(SIGNS[bi % SIGNS.length], signColors[bi % signColors.length], "#f7f1e6");
				if (tex) {
					const signMat = new MeshStandardMaterial({
						map: tex,
						roughness: .6
					});
					disposables.push(signMat);
					const sign = new Mesh(new PlaneGeometry(1.8, .85), signMat);
					sign.position.set(point.x + point.rx * side * 8.45 + point.tx * 2.4, 2.4, point.z + point.rz * side * 8.45 + point.tz * 2.4);
					sign.rotation.y = faceYaw;
					scene.add(sign);
				}
			}
			bi++;
		}
	}
	buildings.count = bi;
	windows.count = wi;
	if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
	if (windows.instanceColor) windows.instanceColor.needsUpdate = true;
	buildings.instanceMatrix.needsUpdate = true;
	windows.instanceMatrix.needsUpdate = true;
	scene.add(buildings, windows);
	for (let i = 0; i < samples.length && persons.length < 360; i += 2) {
		const point = samples[i];
		for (const side of [-1, 1]) for (let k = 0; k < 2 && persons.length < 360; k++) {
			const along = (k - .5) * .9 + (rand() - .5) * .4;
			const out = 7.5 + rand() * .75;
			const scale = rand() > .84 ? .7 + rand() * .1 : .94 + rand() * .2;
			persons.push({
				x: point.x + point.rx * side * out + point.tx * along,
				y: .06 + .31 * scale,
				z: point.z + point.rz * side * out + point.tz * along,
				phase: rand() * 6.28,
				yaw: Math.atan2(side * point.rx, side * point.rz),
				spot: "street",
				scale
			});
		}
	}
	const bodies = new InstancedMesh(new CapsuleGeometry(.14, .34, 3, 6), mat(0xffffff, .7), persons.length);
	const heads = new InstancedMesh(new SphereGeometry(.13, 10, 8), mat(0xf0c2a2, .55), persons.length);
	bodies.castShadow = true;
	heads.castShadow = true;
	const shirtColors = [
		2381734,
		0xc23b5a,
		3107642,
		0xf2c14e,
		7028620,
		0xe07a32
	];
	const armGeo = new CapsuleGeometry(.04, .16, 3, 5);
	const armsL = new InstancedMesh(armGeo, mat(0xffffff, .6), persons.length);
	const armsR = new InstancedMesh(armGeo, mat(0xffffff, .6), persons.length);
	const pants = new InstancedMesh(new CapsuleGeometry(.145, .18, 2, 5), mat(0xffffff, .75), persons.length);
	const hair = new InstancedMesh(new SphereGeometry(.12, 8, 6), mat(0xffffff, .8), persons.length);
	armsL.castShadow = true;
	armsR.castShadow = true;
	pants.castShadow = true;
	const pantsColors = [
		2371652,
		3811874,
		1981023,
		2764083,
		4863016
	];
	const hairColors = [
		1708557,
		2826520,
		3810324,
		1118481,
		5913128
	];
	persons.forEach((_, i) => {
		color.setHex(shirtColors[i % shirtColors.length]);
		bodies.setColorAt(i, color);
		color.setHex(i % 3 === 0 ? 0xd7a57a : 0xf3c2a5);
		heads.setColorAt(i, color);
		armsL.setColorAt(i, color);
		armsR.setColorAt(i, color);
		color.setHex(pantsColors[i % pantsColors.length]);
		pants.setColorAt(i, color);
		color.setHex(hairColors[i % hairColors.length]);
		hair.setColorAt(i, color);
	});
	if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
	if (heads.instanceColor) heads.instanceColor.needsUpdate = true;
	if (armsL.instanceColor) armsL.instanceColor.needsUpdate = true;
	if (armsR.instanceColor) armsR.instanceColor.needsUpdate = true;
	if (pants.instanceColor) pants.instanceColor.needsUpdate = true;
	if (hair.instanceColor) hair.instanceColor.needsUpdate = true;
	scene.add(bodies, heads, armsL, armsR, pants, hair);
	for (let i = 0; i < COURSE.samples.length; i += 14) {
		const point = COURSE.samples[i];
		const side = i % 28 === 0 ? -1 : 1;
		const out = 10;
		const trunk = new Mesh(new CylinderGeometry(.12, .18, 3.1, 6), mat(9067058, .9));
		trunk.position.set(point.x + point.rx * side * out, 1.55, point.z + point.rz * side * out);
		trunk.castShadow = true;
		const leaves = new Mesh(new SphereGeometry(.95, 8, 6), mat(3112262, .85));
		leaves.position.set(point.x + point.rx * side * out, 3.25, point.z + point.rz * side * out);
		leaves.scale.set(1, .45, 1);
		scene.add(trunk, leaves);
	}
	const lampMat = new MeshStandardMaterial({
		color: 0xffe1a8,
		emissive: new Color(0xffb15a),
		emissiveIntensity: 1.4,
		roughness: .35
	});
	disposables.push(lampMat);
	for (let i = 0; i < COURSE.samples.length; i += 8) {
		const point = COURSE.samples[i];
		const side = i % 16 === 0 ? -1 : 1;
		const out = 6.75;
		const pole = new Mesh(new CylinderGeometry(.05, .07, 3.3, 6), mat(2761760, .6, .3));
		pole.position.set(point.x + point.rx * side * out, 1.65, point.z + point.rz * side * out);
		pole.castShadow = true;
		const bulb = new Mesh(new SphereGeometry(.12, 10, 8), lampMat);
		bulb.position.set(point.x + point.rx * side * 6.4, 3.12, point.z + point.rz * side * 6.4);
		scene.add(pole, bulb);
	}
	const motes = [];
	for (let i = 0; i < 14; i++) {
		const mote = new Mesh(new SphereGeometry(.045, 4, 4), mat(0xefd2a4, 1));
		mote.visible = false;
		scene.add(mote);
		motes.push(mote);
	}
	const bannerTex = makeSignTexture("النهاية", "#12141a", "#f2c14e");
	const bannerMat = new MeshStandardMaterial({
		map: bannerTex ?? void 0,
		color: bannerTex ? 0xffffff : 0xf2c14e,
		roughness: .55
	});
	disposables.push(bannerMat);
	const gate = sampleAt(0);
	const banner = new Mesh(new PlaneGeometry(ROAD_HALF * 1.7, 1.15), bannerMat);
	banner.position.set(gate.x, 3.2, gate.z);
	banner.rotation.y = gate.yaw;
	const poleL = new Mesh(new CylinderGeometry(.08, .08, 4.2, 8), mat(0xf2c14e, .4, .35));
	poleL.position.set(gate.x - gate.rx * 6.199999999999999, 2.1, gate.z - gate.rz * 6.199999999999999);
	const poleR = poleL.clone();
	poleR.position.set(gate.x + gate.rx * 6.199999999999999, 2.1, gate.z + gate.rz * 6.199999999999999);
	const bar = solidBox(ROAD_HALF * 2.1, .16, .16, 0xf2c14e, .4, .35);
	bar.position.set(gate.x, 4.15, gate.z);
	bar.rotation.y = gate.yaw;
	scene.add(banner, poleL, poleR, bar);
	let cheer = 0;
	const crowdFocus = {
		x: 0,
		z: 0,
		active: false
	};
	const rig = new Group();
	const pose = new Group();
	const bodyP = new Group();
	const headP = new Group();
	const armLP = new Group();
	const armRP = new Group();
	const armLTip = new Object3D();
	const armRTip = new Object3D();
	const pantsP = new Object3D();
	const hairP = new Object3D();
	armLTip.position.y = -.13;
	armRTip.position.y = -.13;
	pantsP.position.y = -.16;
	hairP.position.set(0, .6, .02);
	armLP.add(armLTip);
	armRP.add(armRTip);
	pose.add(bodyP, headP, armLP, armRP, pantsP, hairP);
	rig.add(pose);
	function layoutPeople() {
		const t = performance.now() * .001;
		const excited = cheer > 0;
		for (let i = 0; i < persons.length; i++) {
			const p = persons[i];
			const step = Math.sin(t * (excited ? 7 : 1.7) + p.phase);
			let bob = 0;
			let lean = 0;
			let sway = 0;
			let swingL = 0;
			let swingR = 0;
			let liftL = .12;
			let liftR = -.12;
			if (p.spot === "balcony") {
				lean = -.22 - (excited ? .16 : 0);
				const flap = Math.sin(t * (excited ? 9 : 2.2) + p.phase);
				liftL = -1.15 - (excited ? .35 : .2) * flap;
				liftR = excited ? 1.05 + .3 * Math.sin(t * 9 + p.phase + 1.2) : .25;
				swingL = flap * (excited ? .45 : .12);
				swingR = excited ? -flap * .35 : .05;
				bob = excited ? Math.abs(flap) * .05 : 0;
			} else {
				bob = Math.abs(step) * (excited ? .07 : .02);
				sway = step * (excited ? .07 : .025);
				swingL = step * (excited ? .85 : .25);
				swingR = -swingL;
				if (crowdFocus.active) {
					if (Math.hypot(p.x - crowdFocus.x, p.z - crowdFocus.z) < 16) {
						lean = .16;
						liftL = p.phase > 3 ? -1.25 : -.35;
						liftR = p.phase > 2 ? 1.2 : .2;
						bob += .03;
					}
				}
				if (excited) {
					liftL = -1.25 - step * .25;
					liftR = 1.25 + step * .25;
				}
				if (crowdFocus.active) {
					const dx = p.x - crowdFocus.x;
					const dz = p.z - crowdFocus.z;
					const near = Math.hypot(dx, dz);
					if (near < 3.6) {
						const push = (3.6 - near) / 3.6;
						bob += push * .12;
						sway += push * .12;
						liftL = -1.15 - push;
						liftR = 1.15 + push;
						rig.position.set(p.x + dx / (near || 1) * push * .9, p.y + bob, p.z + dz / (near || 1) * push * .35);
						rig.scale.set(p.scale, p.scale, p.scale);
						rig.rotation.set(0, p.yaw, sway);
						pose.rotation.x = lean;
						bodyP.position.set(0, 0, 0);
						bodyP.rotation.set(0, 0, 0);
						headP.position.set(0, .48, .02);
						headP.rotation.set(Math.sin(t * 1.3 + p.phase) * .08, Math.sin(t * .6 + p.phase) * .25, 0);
						armLP.position.set(-.18, .4, 0);
						armRP.position.set(.18, .4, 0);
						armLP.rotation.set(swingL, 0, liftL);
						armRP.rotation.set(swingR, 0, liftR);
						rig.updateMatrixWorld(true);
						bodies.setMatrixAt(i, bodyP.matrixWorld);
						heads.setMatrixAt(i, headP.matrixWorld);
						armsL.setMatrixAt(i, armLTip.matrixWorld);
						armsR.setMatrixAt(i, armRTip.matrixWorld);
						pants.setMatrixAt(i, pantsP.matrixWorld);
						hair.setMatrixAt(i, hairP.matrixWorld);
						continue;
					}
				}
			}
			rig.position.set(p.x, p.y + bob, p.z);
			rig.scale.set(p.scale, p.scale, p.scale);
			rig.rotation.set(0, p.yaw, sway);
			pose.rotation.x = lean;
			bodyP.position.set(0, 0, 0);
			bodyP.rotation.set(0, 0, 0);
			headP.position.set(0, .48, .02);
			headP.rotation.set(Math.sin(t * 1.3 + p.phase) * .08 + lean * .15, Math.sin(t * .6 + p.phase) * .18, 0);
			armLP.position.set(-.18, .4, 0);
			armRP.position.set(.18, .4, 0);
			armLP.rotation.set(swingL, 0, liftL);
			armRP.rotation.set(swingR, 0, liftR);
			rig.updateMatrixWorld(true);
			bodies.setMatrixAt(i, bodyP.matrixWorld);
			heads.setMatrixAt(i, headP.matrixWorld);
			armsL.setMatrixAt(i, armLTip.matrixWorld);
			armsR.setMatrixAt(i, armRTip.matrixWorld);
			pants.setMatrixAt(i, pantsP.matrixWorld);
			hair.setMatrixAt(i, hairP.matrixWorld);
		}
		bodies.instanceMatrix.needsUpdate = true;
		heads.instanceMatrix.needsUpdate = true;
		armsL.instanceMatrix.needsUpdate = true;
		armsR.instanceMatrix.needsUpdate = true;
		pants.instanceMatrix.needsUpdate = true;
		hair.instanceMatrix.needsUpdate = true;
	}
	layoutPeople();
	const rivals = [];
	let player = null;
	let showcase = null;
	function dropShowcase() {
		if (!showcase) return;
		const shared = new Set(mats.values());
		showcase.root.traverse((child) => {
			const mesh = child;
			if (!mesh.isMesh) return;
			mesh.geometry?.dispose();
			const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
			for (const material of list) {
				if (!material || shared.has(material)) continue;
				material.map?.dispose();
				material.dispose();
			}
		});
		scene.remove(showcase.root);
		showcase = null;
	}
	function parkShowcase() {
		if (!showcase || showcase.kind !== vehicle || showcase.who !== rider) {
			dropShowcase();
			const built = buildVehicle(vehicle, rider, "player");
			scene.add(built.root);
			showcase = {
				root: built.root,
				wheels: built.wheels,
				kind: vehicle,
				who: rider
			};
		}
		const ahead = new Vector3();
		camera.getWorldDirection(ahead);
		ahead.y = 0;
		if (ahead.lengthSq() < 1e-6) ahead.set(0, 0, -1);
		ahead.normalize();
		const right = new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize();
		const wide = (host.clientWidth || 1) >= 800;
		const dist = wide ? 5.6 : 10.5;
		const side = wide ? -2.05 : .2;
		showcase.root.position.copy(camera.position).addScaledVector(ahead, dist).addScaledVector(right, side);
		showcase.root.position.y = 0;
		const face = Math.atan2(ahead.x, ahead.z);
		showcase.root.rotation.set(0, face + .85, 0);
		showcase.root.scale.setScalar(wide ? 1.25 : 1);
		for (const wheel of showcase.wheels) wheel.pivot.rotation.x = previewT * 2.4;
	}
	function spawnActor(kind, who, palette, x, z, cruise) {
		const built = buildVehicle(kind, who, palette);
		scene.add(built.root);
		return {
			kind,
			radius: STATS[kind].radius,
			x,
			z,
			yaw: 0,
			speed: 0,
			lat: 0,
			root: built.root,
			visual: built.visual,
			wheels: built.wheels,
			rider: built.rider,
			spin: 0,
			baseX: x,
			phase: rand() * Math.PI * 2,
			cruise,
			along: 0,
			done: false,
			hit: false
		};
	}
	function syncActor(actor, dt, steerVisual) {
		actor.root.position.set(actor.x, 0, actor.z);
		actor.root.rotation.set(0, actor.yaw, 0);
		actor.visual.rotation.z = MathUtils.damp(actor.visual.rotation.z, -steerVisual * .22, 5, dt);
		actor.spin -= actor.speed / .36 * dt;
		for (const w of actor.wheels) w.pivot.rotation.x = actor.spin;
		const ride = actor.rider;
		const moving = Math.min(1, Math.abs(actor.speed) / 4);
		const pedal = actor.spin;
		ride.root.position.y = ride.baseY + Math.sin(pedal * 2) * .025 * moving;
		ride.head.rotation.y = MathUtils.damp(ride.head.rotation.y, -steerVisual * .35, 8, dt);
		ride.head.rotation.x = Math.sin(performance.now() * .003 + actor.phase) * .06;
		if (actor.kind === "bicycle") {
			ride.legL.rotation.x = Math.sin(pedal) * .85;
			ride.legR.rotation.x = Math.sin(pedal + Math.PI) * .85;
			ride.armL.rotation.x = -.7;
			ride.armR.rotation.x = -.7;
			ride.armL.rotation.z = .35;
			ride.armR.rotation.z = -.35;
		} else if (actor.kind === "scooter" || actor.kind === "moto") {
			ride.armL.rotation.x = -.9;
			ride.armR.rotation.x = -.9;
			ride.armL.rotation.z = .42 + steerVisual * .12;
			ride.armR.rotation.z = -.42 + steerVisual * .12;
			ride.legL.rotation.x = .6 + Math.sin(pedal) * .1 * moving;
			ride.legR.rotation.x = .25;
		} else {
			ride.armL.rotation.x = -.45 + steerVisual * .25;
			ride.armR.rotation.x = -.45 - steerVisual * .25;
			ride.armL.rotation.z = .5;
			ride.armR.rotation.z = -.5;
			ride.legL.rotation.x = 1.15;
			ride.legR.rotation.x = 1.15;
		}
	}
	function pressed(code) {
		if (probeKeys) return probeKeys.includes(code);
		return keys.has(code);
	}
	function shout(text) {
		phrase.textContent = text ?? PHRASES[Math.floor(Math.random() * PHRASES.length)];
		phrase.classList.add("show");
		phraseTimer = 1.35;
	}
	let audioCtx = null;
	let engineOsc = null;
	let engineOsc2 = null;
	let engineFilter = null;
	let engineGain = null;
	let windGain = null;
	let skidGain = null;
	let crowdGain = null;
	let crowdEnergy = 0;
	function tone(freq, dur, type, volume) {
		if (!audioCtx) return;
		const o = audioCtx.createOscillator();
		const g = audioCtx.createGain();
		o.type = type;
		o.frequency.value = freq;
		const now = audioCtx.currentTime;
		g.gain.setValueAtTime(volume, now);
		g.gain.exponentialRampToValueAtTime(1e-4, now + dur);
		o.connect(g);
		g.connect(audioCtx.destination);
		o.start(now);
		o.stop(now + dur + .02);
	}
	function noiseBurst(dur, volume, freq) {
		if (!audioCtx) return;
		const length = Math.floor(audioCtx.sampleRate * dur);
		const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
		const src = audioCtx.createBufferSource();
		src.buffer = buffer;
		const filter = audioCtx.createBiquadFilter();
		filter.type = "bandpass";
		filter.frequency.value = freq;
		filter.Q.value = .7;
		const g = audioCtx.createGain();
		const now = audioCtx.currentTime;
		g.gain.setValueAtTime(volume, now);
		g.gain.exponentialRampToValueAtTime(1e-4, now + dur);
		src.connect(filter);
		filter.connect(g);
		g.connect(audioCtx.destination);
		src.start(now);
		src.stop(now + dur);
	}
	function ensureAudio() {
		const AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return;
		if (!audioCtx) {
			audioCtx = new AC();
			engineOsc = audioCtx.createOscillator();
			engineOsc2 = audioCtx.createOscillator();
			engineFilter = audioCtx.createBiquadFilter();
			engineGain = audioCtx.createGain();
			engineOsc.type = "sawtooth";
			engineOsc2.type = "triangle";
			engineOsc.frequency.value = 55;
			engineOsc2.frequency.value = 110;
			engineFilter.type = "lowpass";
			engineFilter.frequency.value = 280;
			engineGain.gain.value = 1e-4;
			engineOsc.connect(engineFilter);
			engineOsc2.connect(engineFilter);
			engineFilter.connect(engineGain);
			engineGain.connect(audioCtx.destination);
			engineOsc.start();
			engineOsc2.start();
			const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
			const data = buffer.getChannelData(0);
			let last = 0;
			for (let i = 0; i < data.length; i++) {
				const white = Math.random() * 2 - 1;
				last = last * .98 + white * .02;
				data[i] = last * 4;
			}
			const wind = audioCtx.createBufferSource();
			wind.buffer = buffer;
			wind.loop = true;
			const windFilter = audioCtx.createBiquadFilter();
			windFilter.type = "lowpass";
			windFilter.frequency.value = 500;
			windGain = audioCtx.createGain();
			windGain.gain.value = 1e-4;
			wind.connect(windFilter);
			windFilter.connect(windGain);
			windGain.connect(audioCtx.destination);
			wind.start();
			const skid = audioCtx.createBufferSource();
			skid.buffer = buffer;
			skid.loop = true;
			const skidFilter = audioCtx.createBiquadFilter();
			skidFilter.type = "bandpass";
			skidFilter.frequency.value = 900;
			skidFilter.Q.value = .8;
			skidGain = audioCtx.createGain();
			skidGain.gain.value = 1e-4;
			skid.connect(skidFilter);
			skidFilter.connect(skidGain);
			skidGain.connect(audioCtx.destination);
			skid.start();
			const murmur = audioCtx.createBufferSource();
			murmur.buffer = buffer;
			murmur.loop = true;
			const murmurFilter = audioCtx.createBiquadFilter();
			murmurFilter.type = "bandpass";
			murmurFilter.frequency.value = 1400;
			murmurFilter.Q.value = .6;
			crowdGain = audioCtx.createGain();
			crowdGain.gain.value = 1e-4;
			murmur.connect(murmurFilter);
			murmurFilter.connect(crowdGain);
			crowdGain.connect(audioCtx.destination);
			murmur.start();
		}
		if (audioCtx.state === "suspended") audioCtx.resume();
	}
	function hornSound() {
		if (!audioCtx) return;
		const kind = player?.kind ?? "tuktuk";
		if (kind === "bicycle") {
			tone(880, .09, "sine", .05);
			tone(1320, .14, "sine", .03);
		} else {
			const freq = kind === "car" ? 310 : kind === "moto" ? 540 : kind === "scooter" ? 470 : 390;
			tone(freq, .32, "square", .04);
			tone(freq * 1.5, .32, "sawtooth", .018);
		}
		crowdEnergy = Math.max(crowdEnergy, 1.15);
		tone(620 + Math.random() * 180, .16, "triangle", .025);
	}
	function thud() {
		tone(78, .22, "sine", .07);
		noiseBurst(.16, .05, 180);
		crowdEnergy = Math.max(crowdEnergy, .55);
	}
	function finishCheer() {
		tone(523, .18, "triangle", .04);
		tone(659, .26, "triangle", .04);
		tone(784, .42, "triangle", .045);
		crowdEnergy = 1.4;
	}
	host.addEventListener("pointerdown", () => ensureAudio());
	function readBest() {
		try {
			const n = Number(localStorage.getItem("hara-race-best"));
			return Number.isFinite(n) && n > 0 ? n : null;
		} catch {
			return null;
		}
	}
	function showBest() {
		const best = readBest();
		bestEl.textContent = best ? `أفضل زمن: ${best.toFixed(2)} ث` : "";
	}
	showBest();
	function clearActors() {
		if (player) scene.remove(player.root);
		for (const rival of rivals) scene.remove(rival.root);
		rivals.length = 0;
		player = null;
	}
	function begin() {
		ensureAudio();
		dropShowcase();
		clearActors();
		const startS = 22;
		const start = sampleAt(startS);
		player = spawnActor(vehicle, rider, "player", start.x, start.z, 0);
		player.yaw = start.yaw;
		player.along = startS;
		player.baseX = 0;
		for (const [kind, lane, s, cruise] of [
			[
				"car",
				-3.2,
				40,
				14.4
			],
			[
				"moto",
				3.1,
				40,
				16.6
			],
			[
				"car",
				.1,
				54,
				15.2
			],
			[
				"scooter",
				-2.6,
				66,
				13.5
			],
			[
				"moto",
				2.8,
				66,
				17.1
			],
			[
				"tuktuk",
				-3.5,
				80,
				10.8
			],
			[
				"bicycle",
				1.4,
				80,
				12.6
			]
		]) {
			const spot = sampleAt(s);
			const actor = spawnActor(kind, rider === "boy" ? "girl" : "boy", "rival", spot.x + spot.rx * lane, spot.z + spot.rz * lane, cruise);
			actor.yaw = spot.yaw;
			actor.along = s;
			actor.baseX = lane;
			actor.speed = cruise * .9;
			rivals.push(actor);
		}
		phase = "race";
		raceTime = 0;
		finishedOnce = false;
		shake = 0;
		menu.classList.add("is-hidden");
		sheet.classList.add("is-hidden");
		hud.classList.remove("is-hidden");
		touch.classList.remove("is-hidden");
		camera.position.set(start.x - start.tx * 8, 3.1, start.z - start.tz * 8);
		shout("يلا بينا!");
		tone(240, .1, "square", .03);
		tone(360, .16, "triangle", .025);
	}
	function finishRace() {
		const me = player;
		if (!me || finishedOnce) return;
		finishedOnce = true;
		phase = "done";
		const place = rivals.filter((r) => r.along > me.along).length + 1;
		const best = readBest();
		try {
			localStorage.setItem("hara-race-best", String(best == null ? raceTime : Math.min(best, raceTime)));
		} catch {}
		finishPlace.textContent = `المركز ${PLACES[place - 1] ?? String(place)}`;
		const bestLine = best == null || raceTime <= best ? "زمن جديد محفوظ على الجهاز." : `أفضل زمن: ${best.toFixed(2)} ث`;
		finishTime.textContent = `${raceTime.toFixed(2)} ثانية. ${bestLine}`;
		sheet.classList.remove("is-hidden");
		touch.classList.add("is-hidden");
		showBest();
		if (engineGain) engineGain.gain.value = 1e-4;
		if (windGain) windGain.gain.value = 1e-4;
		if (skidGain) skidGain.gain.value = 1e-4;
		finishCheer();
	}
	const camDesired = new Vector3();
	const look = new Vector3();
	function drawRadar(me) {
		if (!radarCtx) return;
		const ctx = radarCtx;
		const w = radar.width;
		const cx = w / 2;
		const cy = radar.height / 2;
		const scale = 3.15;
		ctx.clearRect(0, 0, w, radar.height);
		ctx.fillStyle = "rgba(16, 12, 10, 0.92)";
		ctx.beginPath();
		ctx.arc(cx, cy, w / 2 - 1, 0, Math.PI * 2);
		ctx.fill();
		const project = (x, z) => {
			const wx = x - me.x;
			const wz = z - me.z;
			const right = wx * Math.cos(me.yaw) - wz * Math.sin(me.yaw);
			const forward = -wx * Math.sin(me.yaw) - wz * Math.cos(me.yaw);
			return {
				x: cx + right * scale,
				y: cy - forward * scale
			};
		};
		ctx.save();
		ctx.beginPath();
		ctx.arc(cx, cy, w / 2 - 3, 0, Math.PI * 2);
		ctx.clip();
		ctx.strokeStyle = "rgba(239, 226, 207, 0.8)";
		ctx.lineWidth = 6;
		ctx.beginPath();
		let pen = false;
		const localS = me.along % COURSE.length;
		for (let i = 0; i < COURSE.samples.length; i += 2) {
			const point = COURSE.samples[i];
			let ds = point.s - localS;
			if (ds > COURSE.length * .5) ds -= COURSE.length;
			if (ds < -COURSE.length * .5) ds += COURSE.length;
			if (Math.abs(ds) > 78) {
				pen = false;
				continue;
			}
			const q = project(point.x, point.z);
			if (!pen) {
				ctx.moveTo(q.x, q.y);
				pen = true;
			} else ctx.lineTo(q.x, q.y);
		}
		ctx.stroke();
		const gate = sampleAt(0);
		const fin = project(gate.x, gate.z);
		ctx.fillStyle = "#f2c14e";
		ctx.fillRect(fin.x - 10, fin.y - 2, 20, 4);
		for (const rival of rivals) {
			const p = project(rival.x, rival.z);
			ctx.fillStyle = rival.kind === "car" ? "#f0c014" : rival.kind === "moto" ? "#1f8a4c" : rival.kind === "scooter" ? "#e4378b" : rival.kind === "bicycle" ? "#d22525" : "#1d4e89";
			ctx.beginPath();
			ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
		ctx.fillStyle = "#f7f1e6";
		ctx.beginPath();
		ctx.moveTo(cx, cy - 9);
		ctx.lineTo(cx + 6, cy + 7);
		ctx.lineTo(cx, cy + 3);
		ctx.lineTo(cx - 6, cy + 7);
		ctx.closePath();
		ctx.fill();
	}
	function tick(dt) {
		cheer = Math.max(0, cheer - dt);
		phraseTimer = Math.max(0, phraseTimer - dt);
		hornCd = Math.max(0, hornCd - dt);
		if (phraseTimer <= 0) phrase.classList.remove("show");
		if (phase === "menu" || !player) {
			previewT += dt;
			const point = sampleAt(previewT * 14);
			camera.up.set(0, 1, 0);
			camera.position.set(point.x - point.tx * 16 + point.rx * 6, 8.5, point.z - point.tz * 16 + point.rz * 6);
			camera.lookAt(point.x + point.tx * 18, 1.1, point.z + point.tz * 18);
			crowdFocus.active = false;
			streak.style.opacity = "0";
			parkShowcase();
			layoutPeople();
			return;
		}
		if (phase === "done") {
			layoutPeople();
			return;
		}
		const stats = STATS[player.kind];
		const me = player;
		let throttle = touchState.throttle;
		let brake = touchState.brake;
		if (pressed("KeyW") || pressed("ArrowUp")) throttle = 1;
		if (pressed("KeyS") || pressed("ArrowDown")) brake = 1;
		let steer = 0;
		if (pressed("KeyA") || pressed("ArrowLeft") || touchState.left) steer += 1;
		if (pressed("KeyD") || pressed("ArrowRight") || touchState.right) steer -= 1;
		if (steerOverride != null) steer = steerOverride;
		steer = clamp(steer, -1, 1);
		const horn = touchState.horn || pressed("Space") || pressed("KeyH");
		if (throttle > 0 && brake === 0) player.speed += stats.accel * dt;
		else if (brake > 0) player.speed -= stats.brake * dt;
		else player.speed -= Math.sign(player.speed) * stats.drag * dt;
		if (Math.abs(player.speed) < .04 && throttle === 0) player.speed = 0;
		player.speed = clamp(player.speed, -4.2, stats.max);
		const speedFactor = clamp(Math.abs(player.speed) / 3.2, 0, 1);
		const reverse = player.speed >= 0 ? 1 : -1;
		player.yaw += steer * stats.turn * speedFactor * reverse * dt;
		player.lat += steer * player.speed * .55 * dt;
		player.lat *= Math.exp(-5.5 * dt);
		const fx = -Math.sin(player.yaw);
		const fz = -Math.cos(player.yaw);
		const rx = Math.cos(player.yaw);
		const rz = -Math.sin(player.yaw);
		player.x += (fx * player.speed + rx * player.lat) * dt;
		player.z += (fz * player.speed + rz * player.lat) * dt;
		const hit = nearestCourse(player.x, player.z);
		if (Math.abs(hit.side) > 6.05) {
			const excess = Math.abs(hit.side) - 6.05;
			const sign = Math.sign(hit.side) || 1;
			player.x -= hit.rx * sign * excess;
			player.z -= hit.rz * sign * excess;
			const intoWall = (-Math.sin(player.yaw) * hit.rx - Math.cos(player.yaw) * hit.rz) * sign;
			if (intoWall > .15) player.speed *= .96;
			player.lat *= .6;
			shake = Math.max(shake, .16);
			if (hornCd <= 0 && intoWall > .25) {
				shout("خد بالك من الحيط!");
				hornCd = .8;
			}
		}
		player.along = advanceAlong(player.along, nearestCourse(player.x, player.z).s);
		if (horn && hornCd <= 0) {
			cheer = 1.8;
			hornCd = .9;
			shout();
			hornSound();
		}
		for (const rival of rivals) {
			if (rival.along >= COURSE.length - 2) {
				rival.done = true;
				rival.speed = 0;
				continue;
			}
			const look = sampleAt(nearestCourse(rival.x, rival.z).s + 16);
			const aimX = look.x + look.rx * rival.baseX - rival.x;
			const aimZ = look.z + look.rz * rival.baseX - rival.z;
			let dy = Math.atan2(-aimX, -aimZ) - rival.yaw;
			while (dy > Math.PI) dy -= Math.PI * 2;
			while (dy < -Math.PI) dy += Math.PI * 2;
			rival.yaw += clamp(dy, -2.4 * dt, 2.4 * dt);
			let block = 1;
			const pack = [player, ...rivals];
			for (const other of pack) {
				if (!other || other === rival) continue;
				const gap = other.along - rival.along;
				if (gap > .4 && gap < 7 && Math.abs(other.x - rival.x) + Math.abs(other.z - rival.z) < 4.2) block = .72;
			}
			rival.speed = MathUtils.damp(rival.speed, rival.cruise * block, 1.3, dt);
			const rfx = -Math.sin(rival.yaw);
			const rfz = -Math.cos(rival.yaw);
			rival.x += rfx * rival.speed * dt;
			rival.z += rfz * rival.speed * dt;
			const held = nearestCourse(rival.x, rival.z);
			const limit = 5.699999999999999;
			if (Math.abs(held.side) > limit) {
				const excess = Math.abs(held.side) - limit;
				const sign = Math.sign(held.side) || 1;
				rival.x -= held.rx * sign * excess;
				rival.z -= held.rz * sign * excess;
			}
			rival.along = advanceAlong(rival.along, nearestCourse(rival.x, rival.z).s);
		}
		const racers = [player, ...rivals];
		for (let i = 0; i < racers.length; i++) for (let j = i + 1; j < racers.length; j++) {
			const a = racers[i];
			const b = racers[j];
			const dx = a.x - b.x;
			const dz = a.z - b.z;
			const dist = Math.hypot(dx, dz) || 1e-4;
			const min = a.radius + b.radius;
			if (dist >= min) continue;
			const nx = dx / dist;
			const nz = dz / dist;
			const overlap = min - dist;
			const aShare = a === player ? .62 : .5;
			a.x += nx * overlap * aShare;
			a.z += nz * overlap * aShare;
			b.x -= nx * overlap * (1 - aShare);
			b.z -= nz * overlap * (1 - aShare);
			if (a === player && !b.hit) {
				a.speed *= .7;
				b.speed *= .82;
				shake = Math.max(shake, .35);
				shout("اصطدام! ركّز!");
				thud();
				b.hit = true;
			}
		}
		for (const rival of rivals) {
			const dx = player.x - rival.x;
			const dz = player.z - rival.z;
			if (Math.hypot(dx, dz) > player.radius + rival.radius + .4) rival.hit = false;
		}
		raceTime += dt;
		syncActor(player, dt, steer);
		for (const rival of rivals) syncActor(rival, dt, 0);
		if (me.along >= COURSE.length - 3) finishRace();
		const ahead = rivals.filter((r) => r.along > me.along + .6).length;
		crowdFocus.active = true;
		crowdFocus.x = me.x;
		crowdFocus.z = me.z;
		placeEl.textContent = String(ahead + 1);
		distEl.textContent = `${Math.max(0, Math.round(me.along))} م`;
		speedEl.textContent = String(Math.round(Math.abs(me.speed) * 3.6));
		trackEl.textContent = TRACKS[Math.floor(raceTime / 7) % TRACKS.length];
		streak.style.opacity = String(clamp((Math.abs(me.speed) - 7) / 12, 0, .55));
		drawRadar(me);
		const dist = 5.15 + Math.min(1.5, Math.abs(me.speed) * .07);
		const shoulder = .95;
		camDesired.set(me.x - fx * dist + rx * shoulder, 1.72, me.z - fz * dist + rz * shoulder);
		camera.position.lerp(camDesired, 1 - Math.exp(-2.8 * dt));
		look.set(me.x + fx * 8.5, 1.02, me.z + fz * 8.5);
		const roll = -steer * .09 * speedFactor;
		camera.up.set(Math.sin(roll), Math.cos(roll), 0);
		camera.lookAt(look);
		const targetFov = 60 + Math.min(16, Math.abs(me.speed) * .85);
		camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-2.5 * dt));
		camera.updateProjectionMatrix();
		if (shake > 0) {
			camera.position.x += (Math.random() - .5) * shake;
			camera.position.y += (Math.random() - .5) * shake * .35;
			shake = Math.max(0, shake - dt);
		}
		if (Math.abs(me.speed) > 6) {
			const mote = motes[Math.floor(raceTime * 30) % motes.length];
			mote.visible = true;
			mote.position.set(me.x - fx * 1.2 + (Math.random() - .5) * 1.4, .15 + Math.random() * .4, me.z - fz * 1.2 + (Math.random() - .5) * 1.4);
		}
		sun.position.set(player.x - 16, 8, player.z + 10);
		sun.target.position.set(player.x, 0, player.z - 6);
		sun.target.updateMatrixWorld();
		crowdEnergy = Math.max(0, crowdEnergy - dt);
		if (engineOsc && engineOsc2 && engineFilter && engineGain && windGain && skidGain && crowdGain) {
			const kind = player.kind;
			const spd = Math.abs(player.speed);
			const base = kind === "car" ? 46 : kind === "moto" ? 82 : kind === "scooter" ? 96 : kind === "tuktuk" ? 62 : 0;
			if (kind === "bicycle") engineGain.gain.value = 1e-4;
			else {
				engineOsc.frequency.value = base + spd * (kind === "car" ? 5.5 : 8);
				engineOsc2.frequency.value = base * 2 + spd * 3.2;
				engineFilter.frequency.value = 220 + spd * 70;
				engineGain.gain.value = .016 + Math.min(.035, spd * .0022);
			}
			windGain.gain.value = Math.min(.028, spd * .0016);
			const skidding = brake > 0 && spd > 3 || Math.abs(steer) > .65 && spd > 8;
			skidGain.gain.value = skidding ? .035 : 1e-4;
			crowdGain.gain.value = .004 + crowdEnergy * .028;
		}
		layoutPeople();
	}
	let acc = 0;
	let last = performance.now();
	let running = true;
	function frame(now) {
		if (!running) return;
		const delta = Math.min(.1, (now - last) / 1e3);
		last = now;
		acc += delta;
		let steps = 0;
		while (acc >= STEP && steps < 5) {
			tick(STEP);
			acc -= STEP;
			steps++;
		}
		renderer.render(scene, camera);
	}
	renderer.setAnimationLoop(frame);
	function resize() {
		const w = host.clientWidth || window.innerWidth;
		const h = host.clientHeight || window.innerHeight;
		camera.aspect = w / Math.max(1, h);
		camera.updateProjectionMatrix();
		renderer.setSize(w, h, false);
	}
	resize();
	const ro = new ResizeObserver(() => resize());
	ro.observe(host);
	function onKeyDown(e) {
		if ([
			"Space",
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight"
		].includes(e.code)) e.preventDefault();
		keys.add(e.code);
	}
	function onKeyUp(e) {
		keys.delete(e.code);
	}
	function onBlur() {
		keys.clear();
		touchState.throttle = 0;
		touchState.brake = 0;
		touchState.left = false;
		touchState.right = false;
		touchState.horn = false;
	}
	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("keyup", onKeyUp);
	window.addEventListener("blur", onBlur);
	function bindHold(button, apply) {
		const down = (e) => {
			e.preventDefault();
			button.setPointerCapture(e.pointerId);
			apply(true);
		};
		const up = (e) => {
			e.preventDefault();
			apply(false);
		};
		button.addEventListener("pointerdown", down);
		button.addEventListener("pointerup", up);
		button.addEventListener("pointercancel", up);
	}
	touch.querySelectorAll("button").forEach((button) => {
		const act = button.dataset.act;
		if (act === "throttle") bindHold(button, (d) => touchState.throttle = d ? 1 : 0);
		if (act === "brake") bindHold(button, (d) => touchState.brake = d ? 1 : 0);
		if (act === "left") bindHold(button, (d) => touchState.left = d);
		if (act === "right") bindHold(button, (d) => touchState.right = d);
		if (act === "horn") bindHold(button, (d) => touchState.horn = d);
	});
	menu.querySelectorAll("[data-vehicle]").forEach((button) => {
		button.addEventListener("click", () => {
			vehicle = button.dataset.vehicle || "tuktuk";
			menu.querySelectorAll("[data-vehicle]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
		});
	});
	menu.querySelectorAll("[data-rider]").forEach((button) => {
		button.addEventListener("click", () => {
			rider = button.dataset.rider || "boy";
			menu.querySelectorAll("[data-rider]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
		});
	});
	menu.querySelector("[data-act='start']")?.addEventListener("click", () => {
		document.activeElement?.blur?.();
		begin();
	});
	sheet.querySelector("[data-act='retry']")?.addEventListener("click", () => begin());
	sheet.querySelector("[data-act='menu']")?.addEventListener("click", () => {
		phase = "menu";
		sheet.classList.add("is-hidden");
		hud.classList.add("is-hidden");
		touch.classList.add("is-hidden");
		menu.classList.remove("is-hidden");
		if (player) player.speed = 0;
	});
	window.__controlsTest = {
		getYaw: () => player?.yaw ?? 0,
		getSpeed: () => player?.speed ?? 0,
		setSteer: (v) => {
			steerOverride = v;
		},
		setKeys: (codes) => {
			probeKeys = codes;
		}
	};
	return { dispose() {
		running = false;
		renderer.setAnimationLoop(null);
		ro.disconnect();
		window.removeEventListener("keydown", onKeyDown);
		window.removeEventListener("keyup", onKeyUp);
		window.removeEventListener("blur", onBlur);
		delete window.__controlsTest;
		try {
			engineOsc?.stop();
			engineOsc2?.stop();
		} catch {}
		audioCtx?.close().catch(() => void 0);
		scene.traverse((obj) => {
			const mesh = obj;
			if (mesh.geometry) mesh.geometry.dispose();
		});
		for (const item of disposables) item.dispose();
		renderer.dispose();
		host.replaceChildren();
	} };
}
function Home() {
	const host = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = host.current;
		if (!el) return;
		const race = mountRace(el);
		return () => race.dispose();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: host,
		className: "game-root"
	});
}
export { Home as component };
