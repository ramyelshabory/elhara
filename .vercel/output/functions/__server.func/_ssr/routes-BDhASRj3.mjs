import { o as __toESM } from "../_runtime.mjs";
import { p as require_jsx_runtime, qt as require_react, u as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as signOut, t as authClient } from "./client-LM-FwMph.mjs";
import { a as hasGateSessionMarker } from "./server-ckEq3wnU.mjs";
import { A as RingGeometry, C as MeshStandardMaterial, D as PlaneGeometry, E as PerspectiveCamera, F as SpriteMaterial, I as TorusGeometry, L as Vector3, M as Scene, N as SphereGeometry, O as PointLight, P as Sprite, R as WebGLRenderer, S as MeshPhysicalMaterial, T as PMREMGenerator, _ as HemisphereLight, a as BoxGeometry, b as Mesh, c as CanvasTexture, d as Color, f as ConeGeometry, g as Group, h as Fog, i as Box3, j as SRGBColorSpace, k as RepeatWrapping, l as CapsuleGeometry, m as DirectionalLight, n as mergeGeometries, o as BufferAttribute, p as CylinderGeometry, r as AmbientLight, s as BufferGeometry, t as GLTFLoader, u as CircleGeometry, v as InstancedMesh, w as Object3D, x as MeshBasicMaterial, y as MathUtils } from "../_libs/three.mjs";
import { a as cleanLinePack, c as hurryLine, d as riderVoice, f as swerveLine, i as boardLine, l as linesFor, m as tripShouldNag, n as applyLinePack, o as driftLine, p as tripIsLate, r as authMiddleware, s as dropLine, t as LINE_BOOK, u as pickupIsLate } from "./rider-lines-CUf0Z0Br.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { n as previewPathPrefix } from "./router-CPnn_CGl.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BDhASRj3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	return useSessionUserState();
}
function useSessionUserState() {
	const { data, isPending } = authClient.useSession();
	const id = data?.user.id;
	const displayName = data?.user.name ?? null;
	const primaryEmail = data?.user.email ?? null;
	const profileImageUrl = data?.user.image ?? null;
	const user = (0, import_react.useMemo)(() => id ? {
		id,
		displayName,
		primaryEmail,
		profileImageUrl,
		isDevFallback: false
	} : null, [
		id,
		displayName,
		primaryEmail,
		profileImageUrl
	]);
	return (0, import_react.useMemo)(() => ({
		user,
		isPending
	}), [user, isPending]);
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var loadRiderLines = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("77923dc0e96a5a1f83c78b18f7993f339df693f1556754ef1a559d3cfbf99ae4"));
var saveRiderLines = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => cleanLinePack(input)).handler(createSsrRpc("b1ea9eec41f7eac6b7e17c45adb2775e56af4a2934a66ab3f72dad490274af7e"));
var VOICE_LABEL = {
	man: "راجل",
	woman: "ست",
	crate: "بضاعة"
};
var GROUPS = [
	{
		title: "وهو بيركب",
		test: (id) => id.startsWith("board-")
	},
	{
		title: "مستعجل في السكة",
		test: (id) => id.startsWith("hurry-")
	},
	{
		title: "وهو بينزل",
		test: (id) => id.startsWith("drop-")
	},
	{
		title: "السواق بيعمل انجراف",
		test: (id) => id.startsWith("drift-")
	},
	{
		title: "السواق بيغيّر الاتجاه بسرعة",
		test: (id) => id.startsWith("swerve-")
	}
];
function LineDesk({ onPack }) {
	const { user, isPending } = useCurrentUserState();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)({});
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const who = user?.id ?? "";
	(0, import_react.useEffect)(() => {
		if (!who) {
			onPack({});
			setDraft({});
			return;
		}
		let gone = false;
		loadRiderLines().then((pack) => {
			if (gone) return;
			onPack(pack);
			const text = {};
			for (const [id, lines] of Object.entries(pack)) text[id] = lines.join("\n");
			setDraft(text);
		}).catch(() => void 0);
		return () => {
			gone = true;
		};
	}, [who, onPack]);
	function textFor(id) {
		return draft[id] ?? linesFor(id).join("\n");
	}
	async function save() {
		if (!who) return;
		setBusy(true);
		setNote("");
		const pack = {};
		for (const card of LINE_BOOK) pack[card.id] = textFor(card.id).split("\n");
		try {
			onPack(await saveRiderLines({ data: pack }));
			setNote("اتحفظت على حسابك");
		} catch {
			setNote("متحفظتش، ادخل الحساب تاني");
		}
		setBusy(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none fixed top-2 left-[5.6rem] z-30 flex max-w-[14rem] flex-col items-start gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "pointer-events-auto rounded-full bg-[#12100e]/85 px-3 py-1 text-sm font-extrabold text-[#f2c14e]",
			onClick: () => setOpen(true),
			children: "الجمل"
		}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-auto rounded-full bg-[#12100e]/85 px-2 py-0.5 text-[#f7f1e6]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
		}) : null]
	}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-40 overflow-y-auto bg-[#12100e]/92 p-3 text-[#f7f1e6]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-lg flex-col gap-3 pb-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-extrabold",
						children: "جمل الزباين"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-full bg-[#f2c14e] px-3 py-1 font-extrabold text-[#12100e]",
						onClick: () => setOpen(false),
						children: "ارجع اللعبة"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#e7d3b0]",
					children: "كل سطر جملة باللهجة المصري. اللي يسجّل حساب يقدر يبدّلها، وتنزل في اللعبة على طول."
				}),
				isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "بنشوف الحساب..." }) : null,
				!isPending && !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "rounded-xl bg-[#f2c14e] px-4 py-2 text-center font-extrabold text-[#12100e]",
					children: "سجّل عشان تغيّر الجمل"
				}) : null,
				GROUPS.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "flex flex-col gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "sticky top-0 z-10 bg-[#12100e]/95 py-1 text-base font-extrabold text-[#f7f1e6]",
						children: group.title
					}), LINE_BOOK.filter((card) => group.test(card.id)).map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block rounded-2xl border border-[#f2c14e]/30 bg-[#1b1714] p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mb-1 flex items-center justify-between gap-2 text-sm font-extrabold text-[#f2c14e]",
							children: [card.situation, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 rounded-full bg-[#12100e] px-2 py-0.5 text-xs text-[#e7d3b0]",
								children: VOICE_LABEL[card.voice]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "min-h-20 w-full rounded-xl bg-[#12100e] p-2 text-sm read-only:opacity-80",
							readOnly: !user,
							value: textFor(card.id),
							onChange: (event) => setDraft((prev) => ({
								...prev,
								[card.id]: event.target.value
							}))
						})]
					}, card.id))]
				}, group.title)),
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy,
					className: "sticky bottom-2 rounded-xl bg-[#2f6b3a] px-4 py-3 font-extrabold",
					onClick: () => void save(),
					children: busy ? "بيتحفظ..." : "احفظ جملتي"
				}) : null,
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#f2c14e]",
					children: note
				}) : null
			]
		})
	}) : null] });
}
/** Finished rivals stay ahead even if a looped track wraps their distance. */
function racePlace(meAlong, rivals, margin = 0) {
	return rivals.filter((rival) => rival.done || rival.along > meAlong + margin).length + 1;
}
function bestStorageKey(trackId, laps, variantId) {
	return `hara-race-best-${trackId}-l${laps}-${variantId}`;
}
/** Rivals pace the player's car, so a clean driver can win on every shape. */
function rivalCruise(playerMax, level, index) {
	const factor = level === "easy" ? .78 : level === "hard" ? .99 : .91;
	const spread = .97 + index % 5 * .008;
	return playerMax * factor * spread;
}
/** Rivals left behind push harder, so the race stays close. `behind` is in meters. */
function chaseBoost(behind, level) {
	if (behind < 6) return 1;
	return 1 + Math.min(level === "easy" ? .02 : level === "hard" ? .09 : .05, (behind - 6) * .004);
}
var PERSONAS = [
	{
		name: "حمادة المتهور",
		grip: 2.15,
		swerve: 1.15,
		block: .6,
		burst: 1.08
	},
	{
		name: "أم علي الحذرة",
		grip: 3.5,
		swerve: .12,
		block: .92,
		burst: .98
	},
	{
		name: "سمير الكلاكس",
		grip: 2.7,
		swerve: .75,
		block: .68,
		burst: 1.03
	},
	{
		name: "نور على الخط",
		grip: 3.3,
		swerve: .05,
		block: .86,
		burst: 1
	},
	{
		name: "شريف المتأخر",
		grip: 2.5,
		swerve: .4,
		block: .78,
		burst: 1.1
	},
	{
		name: "حنان العريضة",
		grip: 2.35,
		swerve: .95,
		block: .64,
		burst: 1.01
	},
	{
		name: "عبده بتاع القطط",
		grip: 3,
		swerve: .55,
		block: .8,
		burst: 1.04
	}
];
function personaAt(index) {
	return PERSONAS[index % PERSONAS.length];
}
function nitroTop(max, boosting) {
	return boosting ? max * 1.22 : max;
}
var STAGE_GOALS = [
	400,
	1200,
	3e3,
	6e3
];
var TUK_LADDER = [
	{
		id: "tuk-balad",
		name: "توك البلد",
		price: 0
	},
	{
		id: "tuk-night",
		name: "توك ليلي",
		price: 300
	},
	{
		id: "tuk-gold",
		name: "توك ذهبي",
		price: 900
	},
	{
		id: "tuk-race",
		name: "توك سباق",
		price: 2200
	}
];
function stageFor(wallet) {
	const index = STAGE_GOALS.findIndex((goal) => wallet < goal);
	if (index === -1) return {
		level: STAGE_GOALS.length,
		goal: STAGE_GOALS[STAGE_GOALS.length - 1],
		done: true
	};
	return {
		level: index + 1,
		goal: STAGE_GOALS[index],
		done: false
	};
}
function crossedStage(before, after) {
	return STAGE_GOALS.some((goal) => before < goal && after >= goal);
}
function fuelUse(speed, dt) {
	return Math.abs(speed) * .09 * dt;
}
function wearUse(speed, dt) {
	return Math.abs(speed) * .018 * dt;
}
function repairCost(condition) {
	return Math.max(8, Math.round((100 - clampPct(condition)) * .4));
}
function fuelCost(fuel) {
	return Math.max(6, Math.round((100 - clampPct(fuel)) * .25));
}
function stageReward(level) {
	return 40 + Math.max(1, level) * 30;
}
/** How much of the tuk's pace is left. Empty tank or a wrecked body slows it down. */
function driveFactor(fuel, condition) {
	return (fuel <= 0 ? .42 : fuel < 18 ? .7 : 1) * (condition < 30 ? .62 : condition < 55 ? .84 : 1);
}
function clampPct(value) {
	return Math.max(0, Math.min(100, value));
}
/** A loaded cargo trike is slow and a car is a little held back, so buying a faster tuk is worth it. */
function jobPace(job, loaded) {
	if (job === "cargo") return loaded ? .68 : .82;
	if (job === "car") return .86;
	return 1;
}
function bumpCombo(combo) {
	return Math.min(3, Math.round((combo + .25) * 100) / 100);
}
function breakCombo() {
	return 1;
}
var RIDERS = [
	{
		name: "أم علي",
		dest: "القهوة",
		color: 0xe07a32,
		perk: "clean",
		ask: "من غير خبطات وهديك بقشيش"
	},
	{
		name: "حمادة",
		dest: "البقالة",
		color: 3107642,
		perk: "hurry",
		ask: "لو وصلت قبل نص الوقت الأجرة دبل"
	},
	{
		name: "نورا",
		dest: "الصيدلية",
		color: 0xc23b5a,
		perk: "drift",
		ask: "كل انجراف بخمسة جنيه يا معلم"
	},
	{
		name: "الحاج سيد",
		dest: "الجامع",
		color: 1920649,
		perk: "quiet",
		ask: "من غير زمارة وهديك بقشيش"
	},
	{
		name: "سلمى",
		dest: "المدرسة",
		color: 0xf2c14e,
		perk: "none",
		ask: "على المدرسة بسرعة يا حبوب"
	},
	{
		name: "عبده",
		dest: "الورشة",
		color: 7028620,
		perk: "none",
		ask: "وديني الورشة يا معلم"
	},
	{
		name: "محمود",
		dest: "البيت",
		color: 4011147,
		perk: "hurry",
		ask: "على البيت بسرعة يا ياسطي"
	},
	{
		name: "فاطمة",
		dest: "السوق",
		color: 0xc45512,
		perk: "clean",
		ask: "من غير خبطات وهديك بقشيش"
	},
	{
		name: "كريم",
		dest: "السنترال",
		color: 2059115,
		perk: "quiet",
		ask: "من غير زمارة وهديك بقشيش"
	},
	{
		name: "دينا",
		dest: "العيادة",
		color: 0xe4378b,
		perk: "drift",
		ask: "كل انجراف بخمسة جنيه يا حبوب"
	}
];
var TIERS = [
	{
		meters: 60,
		clock: 26,
		label: "قريب"
	},
	{
		meters: 120,
		clock: 40,
		label: "متوسط"
	},
	{
		meters: 220,
		clock: 52,
		label: "بعيد"
	}
];
function shuffle(list, seed) {
	const out = list.slice();
	let state = (seed || 1) >>> 0;
	for (let i = out.length - 1; i > 0; i--) {
		state = Math.imul(state, 1664525) + 0x3c6ef35f >>> 0;
		const j = state % (i + 1);
		const swap = out[i];
		out[i] = out[j];
		out[j] = swap;
	}
	return out;
}
function dealOffers(seed) {
	const people = shuffle(RIDERS, seed);
	return shuffle(Array.from({ length: 10 }, (_, index) => TIERS[index % TIERS.length]), seed + 17).map((tier, index) => ({
		...people[index % people.length],
		...tier
	}));
}
function cargoFare(meters) {
	if (meters <= 60) return 22;
	if (meters <= 120) return 64;
	return 102;
}
var CARGO = [
	{
		name: "خضار",
		dest: "السوق",
		color: 3107642,
		perk: "hurry",
		ask: "قبل نص الوقت والأجرة دبل"
	},
	{
		name: "أسمنت",
		dest: "العمارة",
		color: 9077112,
		perk: "clean",
		ask: "من غير خبطات وفي بقشيش"
	},
	{
		name: "أجهزة",
		dest: "المحل",
		color: 1920649,
		perk: "none",
		ask: "وصّل الأجهزة سليمة"
	},
	{
		name: "كراتين",
		dest: "المخزن",
		color: 0xc45512,
		perk: "quiet",
		ask: "من غير كلاكس وفي بقشيش"
	},
	{
		name: "موبيليا",
		dest: "الشقة",
		color: 9198140,
		perk: "clean",
		ask: "من غير خبطات وفي بقشيش"
	},
	{
		name: "مياه",
		dest: "العمارة",
		color: 4030118,
		perk: "hurry",
		ask: "قبل نص الوقت والأجرة دبل"
	},
	{
		name: "حدايد",
		dest: "الموقع",
		color: 6055536,
		perk: "none",
		ask: "وصّل الحدايد سليمة"
	},
	{
		name: "قماش",
		dest: "التجار",
		color: 9187163,
		perk: "quiet",
		ask: "من غير كلاكس وفي بقشيش"
	},
	{
		name: "فراخ",
		dest: "المطعم",
		color: 0xc9845a,
		perk: "hurry",
		ask: "قبل نص الوقت والأجرة دبل"
	},
	{
		name: "كتب",
		dest: "المكتبة",
		color: 3100523,
		perk: "clean",
		ask: "من غير خبطات وفي بقشيش"
	}
];
var CARGO_TIERS = [
	{
		meters: 60,
		clock: 34,
		label: "قريب"
	},
	{
		meters: 120,
		clock: 48,
		label: "متوسط"
	},
	{
		meters: 220,
		clock: 64,
		label: "بعيد"
	}
];
/** Up to ten cargo jobs at once. Near, mid, and far stay in the mix. */
function dealCargo(seed) {
	const loads = shuffle(CARGO, seed);
	return shuffle(Array.from({ length: 10 }, (_, index) => CARGO_TIERS[index % CARGO_TIERS.length]), seed + 17).map((tier, index) => ({
		...loads[index % loads.length],
		meters: tier.meters,
		clock: tier.clock,
		label: tier.label,
		haul: true
	}));
}
function baseFare(meters) {
	if (meters <= 60) return 18;
	if (meters <= 120) return 55;
	return 88;
}
function settleFare(offer, trip, combo) {
	let pay = offer.haul ? cargoFare(offer.meters) : baseFare(offer.meters);
	if (offer.perk === "clean" && trip.hits === 0) pay = Math.round(pay * 1.5);
	if (offer.perk === "hurry" && trip.seconds < offer.clock / 2) pay *= 2;
	if (offer.perk === "drift") pay += trip.drifts * 5;
	if (offer.perk === "quiet" && !trip.horned) pay = Math.round(pay * 1.5);
	return Math.round(pay * combo);
}
function isFastDrop(seconds, clock) {
	return seconds < clock * .65;
}
/** Bonus time cannot push the whole shift, already played plus what is left, past five minutes. */
function grantShift(left, elapsed, fast) {
	if (!fast) return left;
	const room = Math.max(0, 300 - elapsed - left);
	return left + Math.min(8, room);
}
function trafficForStage(level) {
	return 4 + Math.max(1, Math.min(4, Math.round(level)));
}
function closePassPay(gap, speed) {
	if (gap < 1.5 && speed > 9) return 3;
	return 0;
}
/** Rival only takes a fare it reached first, and never one the player is already on. */
function canSteal(rivalGap, playerGap) {
	if (playerGap < 3.2) return false;
	return rivalGap < 2.5 && playerGap > rivalGap;
}
/** The rival races the farthest fare so the nearer ones stay a fair chance for the player. */
function farthestIndex(distances) {
	let index = 0;
	let far = -1e400;
	distances.forEach((distance, i) => {
		if (distance > far) {
			far = distance;
			index = i;
		}
	});
	return index;
}
function mealPrice(kind) {
	return kind === "liver" ? 10 : 6;
}
function perkMark(perk) {
	if (perk === "clean") return "ن";
	if (perk === "hurry") return "د";
	if (perk === "drift") return "ل";
	if (perk === "quiet") return "ه";
	return "ع";
}
function stationMarks(length) {
	const marks = [];
	for (let s = 48; s < length - 24; s += 150) marks.push(s);
	if (!marks.length && length > 60) marks.push(Math.min(48, Math.round(length * .4)));
	return marks;
}
/** Bays of one strip, in meters after the mark. */
var BAY_OFFSETS = [
	0,
	8,
	16
];
/** True where a street cart would stand on a service bay. */
function onServiceBay(s, length, margin = 5) {
	const last = BAY_OFFSETS[BAY_OFFSETS.length - 1];
	return stationMarks(length).some((mark) => s > mark - margin && s < mark + last + margin);
}
/** Index of the next bay in the driving direction. A bay just passed still counts. */
function nextBay(along, bays, length, grace = 6) {
	let index = -1;
	let best = 1e400;
	bays.forEach((s, i) => {
		let ahead = ((s - along) % length + length) % length;
		if (ahead > length - grace) ahead = length - ahead;
		if (ahead < best) {
			best = ahead;
			index = i;
		}
	});
	return index;
}
var SUPPLIES = [
	{
		id: "coffee",
		name: "قهوة",
		price: 12,
		seconds: 10,
		fuel: 0,
		body: 0,
		shout: "قهوة +١٠ ثواني"
	},
	{
		id: "oil",
		name: "زيت",
		price: 18,
		seconds: 0,
		fuel: 0,
		body: 22,
		shout: "زيت +٢٢ حالة"
	},
	{
		id: "tire",
		name: "كاوتش",
		price: 28,
		seconds: 0,
		fuel: 8,
		body: 35,
		shout: "كاوتش جديد"
	}
];
function quoteSupply(rig, id) {
	const item = SUPPLIES.find((entry) => entry.id === id);
	if (!item) return {
		ok: false,
		need: 0,
		shout: "",
		...rig
	};
	if (rig.wallet < item.price) return {
		ok: false,
		need: item.price - rig.wallet,
		shout: "",
		...rig
	};
	const room = Math.max(0, 300 - rig.shiftElapsed - rig.shiftLeft);
	const gained = Math.min(item.seconds, room);
	if (item.seconds > 0 && gained <= 0 && item.fuel === 0 && item.body === 0) return {
		ok: false,
		need: 0,
		shout: "الوقت مكتمل",
		...rig
	};
	return {
		ok: true,
		need: 0,
		shout: item.shout,
		wallet: rig.wallet - item.price,
		shiftLeft: rig.shiftLeft + gained,
		shiftElapsed: rig.shiftElapsed,
		fuel: Math.min(100, rig.fuel + item.fuel),
		condition: Math.min(100, rig.condition + item.body)
	};
}
/**
* Two boxes on the road. `along` and `side` go from the traffic car to the player.
* Returns how far to move the player to get out, or null when they do not touch.
*/
function boxPush(along, side, reachAlong, reachSide) {
	const deepAlong = reachAlong - Math.abs(along);
	const deepSide = reachSide - Math.abs(side);
	if (deepAlong <= 0 || deepSide <= 0) return null;
	if (deepSide < deepAlong) return {
		along: 0,
		side: (side < 0 ? -1 : 1) * deepSide
	};
	return {
		along: (along < 0 ? -1 : 1) * deepAlong,
		side: 0
	};
}
/** Clear air between the two boxes. Zero while they touch. */
function boxGap(along, side, reachAlong, reachSide) {
	return Math.hypot(Math.max(0, Math.abs(along) - reachAlong), Math.max(0, Math.abs(side) - reachSide));
}
/** Meters ahead on a looped course, between minus half a lap and plus half a lap. */
function loopGap(from, to, length) {
	const len = Math.max(1, length);
	let gap = ((to - from) % len + len) % len;
	if (gap > len / 2) gap -= len;
	return gap;
}
/** Imported models clone a material per part, so compare how they look, not which object they are. */
function lookKey(material) {
	const m = material;
	return [
		m.type,
		m.color?.getHex(),
		m.emissive?.getHex(),
		m.emissiveIntensity,
		m.roughness,
		m.metalness,
		m.map?.uuid,
		m.normalMap?.uuid,
		m.vertexColors,
		m.transparent,
		m.opacity,
		m.side,
		m.depthWrite
	].join("|");
}
/**
* Bakes every still mesh under `root` into one mesh per look.
* Sprites, instanced meshes and everything under `moving` stay as they are.
*/
function mergeStatic(root, moving = [], byLook = false) {
	const skip = new Set(moving);
	root.updateMatrixWorld(true);
	const toRoot = root.matrixWorld.clone().invert();
	const groups = /* @__PURE__ */ new Map();
	const visit = (obj) => {
		if (skip.has(obj)) return;
		const mesh = obj;
		if (mesh.isMesh && !mesh.isInstancedMesh && !Array.isArray(mesh.material) && mesh.visible) {
			const geometry = mesh.geometry;
			const layout = `${Object.keys(geometry.attributes).sort().join(",")}/${geometry.index ? "i" : "n"}`;
			const key = `${byLook ? lookKey(mesh.material) : mesh.material.uuid}/${layout}`;
			const list = groups.get(key) ?? [];
			list.push(mesh);
			groups.set(key, list);
		}
		for (const child of obj.children) visit(child);
	};
	visit(root);
	for (const meshes of groups.values()) {
		const flat = meshes.filter((mesh) => mesh.children.length === 0);
		if (flat.length < 2) continue;
		const parts = flat.map((mesh) => mesh.geometry.clone().applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld)));
		const geometry = mergeGeometries(parts, false);
		for (const part of parts) part.dispose();
		if (!geometry) continue;
		const merged = new Mesh(geometry, flat[0].material);
		merged.receiveShadow = flat.some((mesh) => mesh.receiveShadow);
		merged.castShadow = flat.some((mesh) => mesh.castShadow);
		for (const mesh of flat) {
			if (!mesh.userData.keepGeometry) mesh.geometry.dispose();
			mesh.removeFromParent();
		}
		root.add(merged);
	}
}
function shiftStars(money, drops, bestCombo) {
	if (drops <= 0) return 0;
	if (money >= 400 && bestCombo >= 1.5) return 3;
	if (money >= 160 || drops >= 3) return 2;
	return 1;
}
function starText(stars) {
	const full = Math.max(0, Math.min(3, stars));
	return `${"★".repeat(full)}${"☆".repeat(3 - full)}`;
}
/** Speed where this gear pulls hardest. Gear 1 is the crawl, gear 5 is the top. */
function gearSweet(gear) {
	return 3.2 + (Math.max(1, Math.min(5, Math.round(gear))) - 1) * 4.1;
}
/** How hard the engine pulls. Wrong gear bogs the car down. */
function gearFactor(speed, gear) {
	const delta = Math.abs(Math.abs(speed) - gearSweet(gear));
	return Math.max(.22, Math.min(1.12, 1.12 - delta / 7.5));
}
/** A manual gear will not rev past its own band. */
function gearCap(gear, max) {
	return Math.min(max, gearSweet(gear) + 3.4);
}
function autoGear(speed) {
	const v = Math.abs(speed);
	let gear = 1;
	for (let g = 1; g <= 5; g++) if (v >= gearSweet(g) - 1.2) gear = g;
	return gear;
}
function shiftGear(gear, dir) {
	return Math.max(1, Math.min(5, gear + dir));
}
/** Cells of the facade atlas, in pixels from the top left. */
var ATLAS = {
	width: 2048,
	height: 864
};
var SHOPS = [
	"بقالة",
	"قهوة",
	"مخبز",
	"حلاق",
	"عطارة",
	"عصير",
	"خضار",
	"موبايلات"
];
function cellRect(cell) {
	if (cell.kind === "shop") return [
		cell.index % 4 * 512,
		Math.floor(cell.index / 4) * 288,
		512,
		288
	];
	const order = [
		"shutter",
		"ajar",
		"glass",
		"lit",
		"door",
		"screen",
		"rail",
		"stripe"
	];
	if (cell.kind === "plain") return [
		8,
		836,
		24,
		20
	];
	return [
		order.indexOf(cell.kind) * 256,
		576,
		256,
		256
	];
}
var PLASTER = {
	hara: [
		0xe8b98a,
		0xf0d9a0,
		0xe9dcc0,
		0xe3a08a,
		0xf3e6cc,
		0xd9b98c,
		0xf0c49a,
		0xc9cfb4
	],
	corniche: [
		0xf6f1e4,
		0xd5e4ea,
		0xf3e2bd,
		0xf7ede0,
		0xe6d3c4,
		0xcfe0da
	],
	alleys: [
		0xd8a878,
		0xe0c08c,
		0xcf9a74,
		0xe6cfa6,
		0xc99078,
		0xd6c49c
	]
};
var SHUTTERS = [
	4160858,
	8014380,
	3960724,
	5995066,
	9067060
];
var CLOTH = [
	0xf7f7f4,
	0xd3455b,
	3106996,
	0xf2c14e,
	6269050,
	0xe98a4a
];
var AWNINGS = [
	0xc8402f,
	2779811,
	0xe0812f,
	3112267,
	0xd8a81c,
	8014490
];
var PRODUCE = [
	0xd23c2a,
	0xf0a020,
	5216826,
	0xf2d04a,
	9058922
];
var GROUND = 2.75;
var FLOOR = 2.15;
/** Buildings stand at the back edge of the sidewalk. */
var FACE = 2.6;
function mix(index) {
	let a = Math.imul(index + 1, 0x6d2b79f5);
	a = Math.imul(a ^ a >>> 15, 1 | a);
	return ((a ^ a >>> 14) >>> 0) / 4294967296;
}
function pick(list, index) {
	return list[Math.floor(mix(index) * list.length) % list.length];
}
function lotCorners(lot) {
	const out = [];
	for (const a of [-.5, .5]) for (const b of [-.5, .5]) out.push([lot.x + lot.rx * lot.w * a - lot.rz * lot.d * b, lot.z + lot.rz * lot.w * a + lot.rx * lot.d * b]);
	return out;
}
/** Separating-axis test for two turned rectangles. */
function lotsTouch(a, b) {
	if (Math.hypot(a.x - b.x, a.z - b.z) > (a.w + a.d + b.w + b.d) / 2) return false;
	const ca = lotCorners(a);
	const cb = lotCorners(b);
	for (const [ax, az] of [
		[a.rx, a.rz],
		[-a.rz, a.rx],
		[b.rx, b.rz],
		[-b.rz, b.rx]
	]) {
		const pa = ca.map(([x, z]) => x * ax + z * az);
		const pb = cb.map(([x, z]) => x * ax + z * az);
		if (Math.max(...pa) < Math.min(...pb) + .12 || Math.max(...pb) < Math.min(...pa) + .12) return false;
	}
	return true;
}
function buildFacades(samples, roadHalf, theme, adCount, light = false) {
	const kit = {
		walls: [],
		bricks: [],
		boxes: [],
		rounds: [],
		quads: [],
		ads: [],
		people: [],
		gaps: []
	};
	const lots = [];
	const clear = (x, z) => {
		let near = 1e400;
		for (const s of samples) near = Math.min(near, Math.hypot(s.x - x, s.z - z));
		return near;
	};
	let n = 0;
	for (const side of [-1, 1]) {
		const line = samples.map((p) => ({
			x: p.x + p.rx * side * (roadHalf + FACE),
			z: p.z + p.rz * side * (roadHalf + FACE),
			nx: p.rx * side,
			nz: p.rz * side
		}));
		const steps = line.map((p, i) => Math.hypot(line[(i + 1) % line.length].x - p.x, line[(i + 1) % line.length].z - p.z));
		const total = steps.reduce((sum, step) => sum + step, 0);
		const at = (dist) => {
			let left = dist;
			let i = 0;
			while (i < steps.length - 1 && left > steps[i]) left -= steps[i++];
			const a = line[i];
			const b = line[(i + 1) % line.length];
			const t = steps[i] > 0 ? Math.min(1, left / steps[i]) : 0;
			return {
				x: a.x + (b.x - a.x) * t,
				z: a.z + (b.z - a.z) * t,
				nx: a.nx,
				nz: a.nz
			};
		};
		let dist = side > 0 ? 3 : 0;
		let run = 0;
		while (dist < total - 6) {
			const seed = n * 17 + (side > 0 ? 5 : 11);
			const w = 5.8 + mix(seed) * 1.7;
			const a = at(dist);
			const b = at(dist + w);
			const chord = Math.hypot(b.x - a.x, b.z - a.z);
			if (chord < w * .86) {
				dist += 1.5;
				continue;
			}
			const mid = at(dist + w / 2);
			let nx = -(b.z - a.z) / chord;
			let nz = (b.x - a.x) / chord;
			if (nx * mid.nx + nz * mid.nz < 0) {
				nx = -nx;
				nz = -nz;
			}
			const fx = (a.x + b.x) / 2;
			const fz = (a.z + b.z) / 2;
			let lot = null;
			for (const d of [
				4.8,
				3,
				1.4
			]) {
				const tryLot = {
					x: fx + nx * d / 2,
					z: fz + nz * d / 2,
					rx: -nz,
					rz: nx,
					w: chord - .06,
					d
				};
				if ([
					...lotCorners(tryLot),
					[fx, fz],
					[tryLot.x, tryLot.z]
				].every(([x, z]) => clear(x, z) > roadHalf + 1.75) && !lots.some((other) => lotsTouch(other, tryLot))) {
					lot = tryLot;
					break;
				}
			}
			if (!lot) {
				dist += 1.5;
				continue;
			}
			lots.push(lot);
			raise(kit, lot, {
				fx,
				fz,
				nx,
				nz
			}, theme, seed, n, adCount, light);
			n++;
			run++;
			dist += w;
			if (run % 7 === 0) {
				const gap = at(dist + 1.6);
				kit.gaps.push({
					x: gap.x + gap.nx * .6,
					z: gap.z + gap.nz * .6
				});
				dist += 3.2;
			}
		}
	}
	if (theme !== "corniche") hangBunting(kit, samples, roadHalf);
	return kit;
}
function raise(kit, lot, face, theme, seed, n, adCount, light) {
	const { fx, fz, nx, nz } = face;
	const rx = -nz;
	const rz = nx;
	const w = lot.w;
	const yaw = Math.atan2(-rz, rx);
	const floors = theme === "corniche" ? 4 + Math.floor(mix(seed + 1) * (light ? 2 : 4)) : theme === "alleys" ? 2 + Math.floor(mix(seed + 1) * 3) : 2 + Math.floor(mix(seed + 1) * 4);
	const height = GROUND + floors * FLOOR + .35;
	const brick = theme !== "corniche" && n % 5 === 3;
	const wall = pick(PLASTER[theme], seed + 2);
	const shutter = pick(SHUTTERS, seed + 3);
	const shop = n % SHOPS.length;
	const hasAd = adCount > 0 && n % 4 === 1 && floors >= 2;
	const spot = (r, y, o) => [
		fx + rx * r - nx * o,
		y,
		fz + rz * r - nz * o
	];
	const box = (r, y, o, sx, sy, sz, tint) => {
		const [x, yy, z] = spot(r, y, o);
		kit.boxes.push({
			x,
			y: yy,
			z,
			yaw,
			sx,
			sy,
			sz,
			tint
		});
	};
	const pane = (r0, r1, y0, y1, o, cell, tint = 0xffffff) => {
		kit.quads.push({
			corners: [
				spot(r0, y0, o),
				spot(r1, y0, o),
				spot(r1, y1, o),
				spot(r0, y1, o)
			],
			cell,
			tint
		});
	};
	(brick ? kit.bricks : kit.walls).push({
		x: lot.x,
		y: height / 2,
		z: lot.z,
		yaw,
		sx: w,
		sy: height,
		sz: lot.d,
		tint: brick ? 0xffffff : wall
	});
	box(0, height + .04, .02, w + .1, .26, .3, brick ? 0xb9b2a6 : 0xf4ecdd);
	box(0, 2.87, .05, w, .16, .18, brick ? 0xb9b2a6 : 0xf4ecdd);
	pane(-w * .47, w * .47, .1, GROUND, .03, {
		kind: "shop",
		index: shop
	});
	const cloth = AWNINGS[(n + shop) % AWNINGS.length];
	const reach = 1.05;
	kit.quads.push({
		corners: [
			spot(-w * .46, 1.72, reach),
			spot(w * .46, 1.72, reach),
			spot(w * .46, 2.12, .06),
			spot(-w * .46, 2.12, .06)
		],
		cell: { kind: "stripe" },
		tint: cloth
	});
	pane(-w * .46, w * .46, 1.56, 1.73, reach, { kind: "stripe" }, cloth);
	stockShop(shop, w, seed, box, light);
	const cols = w > 6.6 ? [
		-.32,
		0,
		.32
	] : [-.25, .25];
	for (let floor = 0; floor < floors; floor++) {
		const base = 2.95 + floor * FLOOR;
		if (hasAd && floor === 0) continue;
		const terrace = floor % 2 === n % 2 && theme !== "alleys" ? -1 : floor === 1 ? n % cols.length : -1;
		const wide = floor % 2 === n % 2 && theme !== "alleys";
		cols.forEach((share, col) => {
			const r = share * w;
			const roll = mix(seed + floor * 13 + col * 7);
			const balcony = wide ? col !== cols.length - 1 || cols.length === 2 : terrace === col;
			if (balcony) pane(r - .42, r + .42, base + .02, base + 1.66, .03, { kind: "door" }, shutter);
			else {
				const kind = theme === "alleys" && roll > .72 ? "screen" : roll < .4 ? "shutter" : roll < .68 ? "ajar" : roll < .86 ? "glass" : "lit";
				const tint = kind === "shutter" || kind === "ajar" || kind === "screen" ? kind === "screen" ? 9067060 : shutter : 0xffffff;
				pane(r - .42, r + .42, base + .45, base + 1.6, .03, { kind }, tint);
				if (!light) box(r, base + .4, .08, 1, .08, .2, 0xe9dfcd);
				if (kind === "screen") box(r, base + 1.68, .16, 1.04, .1, .36, 7029798);
			}
			if (!balcony && !light && roll > .3 && roll < .62) {
				box(r + .66, base + .72, .17, .5, .36, .28, 0xdfe3e6);
				box(r + .66, base + .72, .32, .24, .24, .02, 7173500);
			}
		});
		if (wide) {
			const span = cols.length === 2 ? w * .84 : w * .62;
			balconyAt(kit, spot, pane, box, cols.length === 2 ? 0 : -w * .16, span, base, seed + floor, light);
		} else if (terrace >= 0) balconyAt(kit, spot, pane, box, cols[terrace] * w, 1.7, base, seed + floor, light);
	}
	if (hasAd) {
		const y0 = 3.0300000000000002;
		const half = Math.min(2.1, w * .36);
		box(0, y0 + half * .5, .06, half * 2 + .2, half + .18, .1, 2827810);
		kit.ads.push({
			corners: [
				spot(-half, y0, .13),
				spot(half, y0, .13),
				spot(half, y0 + half, .13),
				spot(-half, y0 + half, .13)
			],
			cell: { kind: "plain" },
			tint: 0xffffff,
			ad: (n - 1) / 4 % adCount
		});
	}
	if (n % 3 !== 2) {
		const [x, , z] = spot(-w * .24, 0, -.9);
		kit.rounds.push({
			x,
			y: height + .62,
			z,
			yaw: 0,
			sx: .8,
			sy: .95,
			sz: .8,
			tint: n % 2 ? 3108767 : 0xd9d4c8
		});
	}
	if (n % 2 === 0) {
		const [x, , z] = spot(w * .22, 0, -.5);
		kit.boxes.push({
			x,
			y: height + .45,
			z,
			yaw: yaw + .5,
			sx: .06,
			sy: .7,
			sz: .06,
			tint: 5988195
		});
		kit.boxes.push({
			x,
			y: height + .85,
			z,
			yaw: yaw + .5,
			sx: .72,
			sy: .6,
			sz: .06,
			tint: 0xd5d9dc
		});
	}
	if (brick) for (const r of [-.42, .42]) box(r * w, height + .5, -.25, .16, .9, .16, 0xa9a297);
}
function balconyAt(kit, spot, pane, box, r, span, base, seed, light) {
	const out = .78;
	const left = r - span / 2;
	const right = r + span / 2;
	box(r, base - .04, out / 2, span, .12, out, 0xd9cdb8);
	const parts = Math.max(1, Math.round(span / 1.7));
	for (let i = 0; i < parts; i++) pane(left + span * i / parts, left + span * (i + 1) / parts, base + .02, base + .66, .75, { kind: "rail" }, 2763822);
	for (const edge of [left + .02, right - .02]) kit.quads.push({
		corners: [
			spot(edge, base + .02, .02),
			spot(edge, base + .02, .75),
			spot(edge, base + .66, .75),
			spot(edge, base + .66, .02)
		],
		cell: { kind: "rail" },
		tint: 2763822
	});
	if (mix(seed + 31) > .45) {
		const count = Math.min(5, Math.max(2, Math.floor(span / .55)));
		for (let i = 0; i < count; i++) {
			const at = left + .3 + i * .5;
			const drop = .42 + mix(seed + i * 3) * .3;
			pane(at, at + .38, base + .6 - drop, base + .6, .8300000000000001, { kind: "plain" }, CLOTH[Math.floor(mix(seed + i) * CLOTH.length)]);
		}
	}
	if (!light && mix(seed + 47) > .6) {
		box(right - .25, base + .16, .56, .26, .24, .26, 0xb5653a);
		box(right - .25, base + .42, .56, .34, .32, .34, 4164168);
	}
	if (mix(seed + 59) > .55) {
		const [x, y, z] = spot(r - .1, base + .42, .42);
		const [ox, , oz] = spot(r - .1, 0, 1.42);
		kit.people.push({
			x,
			y,
			z,
			yaw: Math.atan2(-(ox - x), -(oz - z)),
			phase: mix(seed) * 6,
			scale: .9,
			spot: "balcony"
		});
	}
}
function stockShop(shop, w, seed, box, light) {
	const crates = (from, count, tints) => {
		for (let i = 0; i < count; i++) {
			const r = from + i * .62;
			box(r, .34, .5, .54, .28, .46, 0xb98350);
			box(r, .52, .5, .46, .12, .38, tints[(i + seed) % tints.length]);
		}
	};
	if (shop === 1) for (const r of light ? [-w * .22] : [-w * .28, w * .2]) {
		box(r, .52, .72, .5, .05, .5, 0xd8d2c4);
		box(r, .32, .72, .07, .38, .07, 4866104);
		for (const chair of [-.5, .5]) {
			box(r + chair, .3, .72, .28, .06, .28, 8014380);
			box(r + chair * 1.26, .48, .72, .05, .36, .28, 8014380);
		}
	}
	else if (shop === 6 || shop === 5) crates(-w * .38, light ? 3 : 5, PRODUCE);
	else if (shop === 0) crates(-w * .38, light ? 2 : 3, [
		3963576,
		0xd23c2a,
		0xf2d04a
	]);
	else if (shop === 4) crates(w * .08, light ? 2 : 3, [
		0xc77a24,
		9062946,
		0xb8a13a
	]);
	else if (shop === 2) box(-w * .26, .5, .45, 1.5, .6, .4, 0xe0b878);
}
/** Paper flags on a sagging line across the street. */
function hangBunting(kit, samples, roadHalf) {
	const reach = roadHalf + FACE - .1;
	for (let i = 9; i < samples.length - 4; i += 15) {
		const p = samples[i];
		const flags = 18;
		for (let k = 0; k < flags; k++) {
			const place = (t) => {
				const o = (t * 2 - 1) * reach;
				return [
					p.x + p.rx * o,
					5.7 - Math.sin(t * Math.PI) * .9,
					p.z + p.rz * o
				];
			};
			const a = place(k / flags);
			const b = place((k + .72) / flags);
			const m = [
				(a[0] + b[0]) / 2,
				(a[1] + b[1]) / 2 - .46,
				(a[2] + b[2]) / 2
			];
			kit.quads.push({
				corners: [
					m,
					m,
					b,
					a
				],
				cell: { kind: "plain" },
				tint: CLOTH[(k + i) % CLOTH.length]
			});
		}
	}
}
var FONT = "Cairo, 'Noto Naskh Arabic', 'Geeza Pro', Tahoma, sans-serif";
var SIGN_INK = [
	["#1f5c3a", "#fff4d8"],
	["#4a2a18", "#f2c14e"],
	["#c4742a", "#fff8ea"],
	["#23466e", "#ffffff"],
	["#7a3f1c", "#ffe9b8"],
	["#d9622b", "#fff6df"],
	["#2f7d3b", "#fffbe6"],
	["#1c2430", "#5fd0e8"]
];
var GOODS = [
	"#c8402f",
	"#f0b429",
	"#2f6fb0",
	"#3f9a52",
	"#f4efe2",
	"#8a4a9a",
	"#e4803a"
];
function seeded(seed) {
	let a = seed;
	return () => {
		a = a + 0x6d2b79f5 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function board(width, height, scale) {
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(width * scale);
	canvas.height = Math.round(height * scale);
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	ctx.scale(scale, scale);
	return {
		canvas,
		ctx
	};
}
function paintShop(g, glow, index) {
	const [x, y, w, h] = cellRect({
		kind: "shop",
		index
	});
	const rnd = seeded(index * 97 + 3);
	g.save();
	g.beginPath();
	g.rect(x, y, w, h);
	g.clip();
	g.translate(x, y);
	g.fillStyle = "#cbb795";
	g.fillRect(0, 0, w, h);
	g.fillStyle = "rgba(70,50,30,0.35)";
	g.fillRect(0, h - 26, w, 26);
	const inside = g.createLinearGradient(0, 74, 0, h);
	inside.addColorStop(0, "#f0cf94");
	inside.addColorStop(1, "#8a6038");
	g.fillStyle = inside;
	g.fillRect(18, 74, w - 36, h - 84);
	for (let row = 0; row < 3; row++) {
		const top = 92 + row * 50;
		g.fillStyle = "#5e3d22";
		g.fillRect(24, top + 38, w - 48, 6);
		let at = 30;
		while (at < w - 48) {
			const wide = 10 + rnd() * 20;
			const tall = 16 + rnd() * 20;
			g.fillStyle = index === 1 ? [
				"#7a4a2c",
				"#e8d8b8",
				"#b5803f"
			][Math.floor(rnd() * 3)] : GOODS[Math.floor(rnd() * GOODS.length)];
			if (index === 5 || index === 6) {
				g.beginPath();
				g.arc(at + wide / 2, top + 38 - wide / 2, wide / 2, 0, Math.PI * 2);
				g.fill();
			} else if (index === 2) {
				g.fillStyle = [
					"#d99a4e",
					"#c17f35",
					"#e8b56c"
				][Math.floor(rnd() * 3)];
				g.beginPath();
				g.ellipse(at + wide / 2, top + 30, wide / 2 + 3, 9, 0, 0, Math.PI * 2);
				g.fill();
			} else g.fillRect(at, top + 38 - tall, wide, tall);
			at += wide + 4;
		}
	}
	const door = index % 2 ? 60 : w - 172;
	g.fillStyle = "#2c1d14";
	g.fillRect(door, 96, 112, h - 106);
	g.fillStyle = "rgba(255,206,130,0.3)";
	g.fillRect(door + 8, 104, 96, h - 114);
	if (index === 3 || index === 7) {
		const glass = index === 3 ? 40 : 200;
		g.fillStyle = "rgba(160,215,230,0.55)";
		g.fillRect(glass, 100, 190, h - 130);
		g.fillStyle = "rgba(255,255,255,0.4)";
		g.beginPath();
		g.moveTo(glass + 30, 100);
		g.lineTo(glass + 66, 100);
		g.lineTo(glass + 20, h - 30);
		g.lineTo(glass, h - 30);
		g.lineTo(glass, 190);
		g.fill();
	}
	g.fillStyle = "#6b4a30";
	for (const post of [
		14,
		w / 2 - 4,
		w - 22
	]) g.fillRect(post, 70, 8, h - 78);
	const [bg, ink] = SIGN_INK[index];
	g.fillStyle = bg;
	g.fillRect(6, 4, w - 12, 66);
	g.strokeStyle = ink;
	g.lineWidth = 3;
	g.strokeRect(12, 9, w - 24, 56);
	g.fillStyle = ink;
	g.font = `800 50px ${FONT}`;
	g.textAlign = "center";
	g.textBaseline = "middle";
	g.direction = "rtl";
	g.fillText(SHOPS[index], w / 2, 39);
	g.restore();
	glow.fillStyle = "#5e401e";
	glow.fillRect(x + 18, y + 74, w - 36, h - 92);
	glow.save();
	glow.fillStyle = ink;
	glow.font = `800 50px ${FONT}`;
	glow.textAlign = "center";
	glow.textBaseline = "middle";
	glow.direction = "rtl";
	glow.fillText(SHOPS[index], x + w / 2, y + 39);
	glow.restore();
}
function louvers(g, x, y, w, h) {
	g.fillStyle = "#ffffff";
	g.fillRect(x, y, w, h);
	g.fillStyle = "rgba(0,0,0,0.38)";
	for (let line = y + 12; line < y + h - 8; line += 13) g.fillRect(x + 9, line, w - 18, 5);
	g.strokeStyle = "rgba(0,0,0,0.45)";
	g.lineWidth = 5;
	g.strokeRect(x + 3, y + 3, w - 6, h - 6);
}
function paintCells(g, glow) {
	const at = (kind) => cellRect({ kind });
	{
		const [x, y, w, h] = at("shutter");
		louvers(g, x, y, w / 2, h);
		louvers(g, x + w / 2, y, w / 2, h);
	}
	{
		const [x, y, w, h] = at("ajar");
		g.fillStyle = "#4a5a60";
		g.fillRect(x, y, w, h);
		g.fillStyle = "#93aab0";
		g.fillRect(x + 78, y + 12, 100, h - 24);
		louvers(g, x, y, 74, h);
		louvers(g, x + w - 74, y, 74, h);
		glow.fillStyle = "#6a4a20";
		glow.fillRect(x + 78, y + 12, 100, h - 24);
	}
	for (const kind of ["glass", "lit"]) {
		const [x, y, w, h] = at(kind);
		g.fillStyle = "#f2eadb";
		g.fillRect(x, y, w, h);
		g.fillStyle = kind === "lit" ? "#f3cf86" : "#7fa6b6";
		g.fillRect(x + 16, y + 16, w - 32, h - 32);
		g.fillStyle = kind === "lit" ? "rgba(200,90,60,0.55)" : "rgba(240,240,235,0.6)";
		for (const [cx, sign] of [[x + 16, 1], [x + w - 16, -1]]) {
			g.beginPath();
			g.moveTo(cx, y + 16);
			g.lineTo(cx + sign * 86, y + 16);
			g.quadraticCurveTo(cx + sign * 40, y + 120, cx + sign * 24, y + h - 16);
			g.lineTo(cx, y + h - 16);
			g.fill();
		}
		g.fillStyle = "#f2eadb";
		g.fillRect(x + w / 2 - 6, y + 10, 12, h - 20);
		g.fillRect(x + 10, y + h * .42, w - 20, 9);
		if (kind === "lit") {
			glow.fillStyle = "#ffbf66";
			glow.fillRect(x + 16, y + 16, w - 32, h - 32);
		} else {
			glow.fillStyle = "#3a3020";
			glow.fillRect(x + 16, y + 16, w - 32, h - 32);
		}
	}
	{
		const [x, y, w, h] = at("door");
		g.fillStyle = "#3a3f42";
		g.fillRect(x, y, w, h);
		g.fillStyle = "#7d97a0";
		g.fillRect(x + 90, y + 10, 76, h - 14);
		louvers(g, x, y, 86, h);
		louvers(g, x + w - 86, y, 86, h);
		glow.fillStyle = "#8a6028";
		glow.fillRect(x + 90, y + 10, 76, h - 14);
	}
	{
		const [x, y, w, h] = at("screen");
		g.fillStyle = "#4a3a30";
		g.fillRect(x, y, w, h);
		g.save();
		g.beginPath();
		g.rect(x + 14, y + 14, w - 28, h - 28);
		g.clip();
		g.strokeStyle = "#ffffff";
		g.lineWidth = 7;
		for (let k = -h; k < w; k += 24) {
			g.beginPath();
			g.moveTo(x + k, y);
			g.lineTo(x + k + h, y + h);
			g.moveTo(x + k + h, y);
			g.lineTo(x + k, y + h);
			g.stroke();
		}
		g.restore();
		g.strokeStyle = "#ffffff";
		g.lineWidth = 16;
		g.strokeRect(x + 8, y + 8, w - 16, h - 16);
		g.fillStyle = "#ffffff";
		g.fillRect(x + w / 2 - 7, y, 14, h);
		glow.fillStyle = "#4a3214";
		glow.fillRect(x + 16, y + 16, w - 32, h - 32);
	}
	{
		const [x, y, w, h] = at("rail");
		g.fillStyle = "#ffffff";
		g.fillRect(x, y, w, 26);
		g.fillRect(x, y + h - 24, w, 24);
		for (let bar = 0; bar < 8; bar++) g.fillRect(x + 8 + bar * 32, y, 13, h);
		g.strokeStyle = "#ffffff";
		g.lineWidth = 9;
		for (let ringAt = 0; ringAt < 4; ringAt++) {
			g.beginPath();
			g.arc(x + 31 + ringAt * 64, y + h / 2, 21, 0, Math.PI * 2);
			g.stroke();
		}
	}
	{
		const [x, y, w, h] = at("stripe");
		for (let band = 0; band < 8; band++) {
			g.fillStyle = band % 2 ? "#ffffff" : "#8f8f8f";
			g.fillRect(x + band * 32, y, 32, h);
		}
	}
	g.fillStyle = "#ffffff";
	g.fillRect(0, 832, 64, 32);
}
function paintAtlas(scale) {
	const main = board(ATLAS.width, ATLAS.height, scale);
	const light = board(ATLAS.width, ATLAS.height, scale / 2);
	if (!main || !light) return null;
	light.ctx.fillStyle = "#000000";
	light.ctx.fillRect(0, 0, ATLAS.width, ATLAS.height);
	for (let index = 0; index < SHOPS.length; index++) paintShop(main.ctx, light.ctx, index);
	paintCells(main.ctx, light.ctx);
	return {
		map: main.canvas,
		glow: light.canvas
	};
}
/** Whole-wall plaster in near-white, so each building's own color shows through. */
function paintPlaster(size) {
	const made = board(size, size, 1);
	if (!made) return null;
	const g = made.ctx;
	const rnd = seeded(21);
	g.fillStyle = "#f1eee8";
	g.fillRect(0, 0, size, size);
	for (let i = 0; i < 26; i++) {
		const x = rnd() * size;
		const y = rnd() * size;
		const r = size * (.05 + rnd() * .16);
		const spot = g.createRadialGradient(x, y, 0, x, y, r);
		const dark = rnd() > .45;
		spot.addColorStop(0, dark ? "rgba(120,96,70,0.2)" : "rgba(255,255,255,0.35)");
		spot.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = spot;
		g.fillRect(x - r, y - r, r * 2, r * 2);
	}
	for (let i = 0; i < 34; i++) {
		const x = rnd() * size;
		const y = i % 3 === 0 ? 0 : rnd() * size * .7;
		const len = size * (.06 + rnd() * .2);
		const run = g.createLinearGradient(0, y, 0, y + len);
		run.addColorStop(0, "rgba(84,66,48,0.32)");
		run.addColorStop(1, "rgba(84,66,48,0)");
		g.fillStyle = run;
		g.fillRect(x, y, size * (.006 + rnd() * .02), len);
	}
	for (let i = 0; i < 2; i++) {
		const x = rnd() * size * .86;
		const y = size * (.35 + rnd() * .5);
		g.fillStyle = "#cba48e";
		g.beginPath();
		for (let k = 0; k < 9; k++) {
			const turn = k / 9 * Math.PI * 2;
			const r = size * (.018 + rnd() * .03);
			g.lineTo(x + Math.cos(turn) * r * 1.6, y + Math.sin(turn) * r);
		}
		g.fill();
	}
	const damp = g.createLinearGradient(0, size, 0, size * .8);
	damp.addColorStop(0, "rgba(92,74,54,0.45)");
	damp.addColorStop(1, "rgba(92,74,54,0)");
	g.fillStyle = damp;
	g.fillRect(0, size * .8, size, size * .2);
	for (let i = 0; i < size * 14; i++) {
		g.fillStyle = rnd() > .5 ? "rgba(255,255,255,0.16)" : "rgba(70,56,40,0.1)";
		g.fillRect(rnd() * size, rnd() * size, 1.6, 1.6);
	}
	return made.canvas;
}
/** Bare red brick between concrete beams. */
function paintBrick(size) {
	const made = board(size, size, 1);
	if (!made) return null;
	const g = made.ctx;
	const rnd = seeded(5);
	g.fillStyle = "#b9a48e";
	g.fillRect(0, 0, size, size);
	const rows = 44;
	const cols = 15;
	const bh = size / rows;
	const bw = size / cols;
	for (let row = 0; row < rows; row++) for (let col = -1; col <= cols; col++) {
		const tone = rnd();
		g.fillStyle = `rgb(${168 + tone * 34},${88 + tone * 26},${62 + tone * 20})`;
		g.fillRect(col * bw + (row % 2 ? bw / 2 : 0) + 1, row * bh + 1, bw - 2, bh - 2);
	}
	g.fillStyle = "#b3aca0";
	for (let beam = 0; beam < 5; beam++) g.fillRect(0, beam * size / 4.6, size, size * .028);
	for (const post of [
		0,
		.485,
		.965
	]) g.fillRect(size * post, 0, size * .035, size);
	return made.canvas;
}
var VARIANTS = [
	{
		id: "tuk-balad",
		family: "tuktuk",
		name: "توك البلد",
		paint: 0xe36a1c,
		accent: 0xd45312,
		trim: 1920649,
		sx: 1,
		sy: 1,
		sz: 1,
		spoiler: false,
		stats: {
			accel: 8.4,
			brake: 15,
			max: 10.2,
			drag: 3.3,
			turn: 1.7,
			radius: 1.2
		}
	},
	{
		id: "tuk-race",
		family: "tuktuk",
		name: "توك سباق",
		paint: 0xf0c014,
		accent: 1711136,
		trim: 0xc23b5a,
		sx: .96,
		sy: .9,
		sz: 1.12,
		spoiler: false,
		stats: {
			accel: 10.6,
			brake: 16,
			max: 13.4,
			drag: 2.8,
			turn: 1.85,
			radius: 1.15
		}
	},
	{
		id: "tuk-night",
		family: "tuktuk",
		name: "توك ليلي",
		paint: 2371652,
		accent: 8308963,
		trim: 0xf2c14e,
		sx: 1.04,
		sy: 1.08,
		sz: .96,
		spoiler: false,
		stats: {
			accel: 9.1,
			brake: 16,
			max: 11.6,
			drag: 3,
			turn: 1.95,
			radius: 1.2
		}
	},
	{
		id: "tuk-load",
		family: "tuktuk",
		name: "توك شحن",
		paint: 3107642,
		accent: 0xe7c98a,
		trim: 1711136,
		sx: 1.14,
		sy: 1.02,
		sz: 1.08,
		spoiler: false,
		stats: {
			accel: 7.2,
			brake: 14,
			max: 9.2,
			drag: 3.6,
			turn: 1.45,
			radius: 1.3
		}
	},
	{
		id: "tuk-gold",
		family: "tuktuk",
		name: "توك ذهبي",
		paint: 0xe7c98a,
		accent: 9187119,
		trim: 1920649,
		sx: .98,
		sy: 1.12,
		sz: 1.02,
		spoiler: false,
		stats: {
			accel: 9.8,
			brake: 15,
			max: 12.4,
			drag: 3,
			turn: 1.6,
			radius: 1.22
		}
	},
	{
		id: "bike-hara",
		family: "bicycle",
		name: "دراجة الحارة",
		paint: 0xd22525,
		accent: 1920936,
		trim: 0xf0c014,
		sx: 1,
		sy: 1,
		sz: 1,
		spoiler: false,
		stats: {
			accel: 10.4,
			brake: 12,
			max: 12.8,
			drag: 2.5,
			turn: 2.3,
			radius: .75
		}
	},
	{
		id: "bike-road",
		family: "bicycle",
		name: "دراجة طريق",
		paint: 0xf4f6f8,
		accent: 1711136,
		trim: 0xc23b5a,
		sx: .92,
		sy: .96,
		sz: 1.14,
		spoiler: false,
		stats: {
			accel: 11.8,
			brake: 13,
			max: 15.2,
			drag: 2.2,
			turn: 2.15,
			radius: .72
		}
	},
	{
		id: "bike-hill",
		family: "bicycle",
		name: "دراجة جبل",
		paint: 3107642,
		accent: 0xf0c014,
		trim: 1711136,
		sx: 1.08,
		sy: 1.06,
		sz: .94,
		spoiler: false,
		stats: {
			accel: 9.6,
			brake: 14,
			max: 11.8,
			drag: 2.6,
			turn: 2.55,
			radius: .8
		}
	},
	{
		id: "bike-race",
		family: "bicycle",
		name: "دراجة سباق",
		paint: 0xf0c014,
		accent: 1920649,
		trim: 0xd22525,
		sx: .9,
		sy: .88,
		sz: 1.16,
		spoiler: false,
		stats: {
			accel: 12.4,
			brake: 13,
			max: 16.4,
			drag: 2.1,
			turn: 2.2,
			radius: .7
		}
	},
	{
		id: "bike-drop",
		family: "bicycle",
		name: "دراجة توصيل",
		paint: 0xe07a32,
		accent: 2371652,
		trim: 0xf4f6f8,
		sx: 1.02,
		sy: 1,
		sz: 1.04,
		spoiler: false,
		stats: {
			accel: 10.8,
			brake: 13,
			max: 13.6,
			drag: 2.4,
			turn: 2.25,
			radius: .78
		}
	},
	{
		id: "scoot-pink",
		family: "scooter",
		name: "سكوتر وردي",
		paint: 0xf7f7f8,
		accent: 0xe4378b,
		trim: 1711136,
		sx: 1,
		sy: 1,
		sz: 1,
		spoiler: false,
		stats: {
			accel: 12.6,
			brake: 17,
			max: 15.4,
			drag: 2.8,
			turn: 2,
			radius: .9
		}
	},
	{
		id: "scoot-sport",
		family: "scooter",
		name: "سكوتر رياضي",
		paint: 1920649,
		accent: 0xf0c014,
		trim: 0xf7f7f8,
		sx: .94,
		sy: .9,
		sz: 1.14,
		spoiler: true,
		stats: {
			accel: 14.8,
			brake: 18,
			max: 17.8,
			drag: 2.5,
			turn: 2.05,
			radius: .88
		}
	},
	{
		id: "scoot-classic",
		family: "scooter",
		name: "سكوتر كلاسيك",
		paint: 0xe7c98a,
		accent: 9187119,
		trim: 2371652,
		sx: 1.08,
		sy: 1.06,
		sz: .96,
		spoiler: false,
		stats: {
			accel: 11.4,
			brake: 16,
			max: 14.2,
			drag: 3,
			turn: 1.9,
			radius: .92
		}
	},
	{
		id: "scoot-night",
		family: "scooter",
		name: "سكوتر ليلي",
		paint: 1711136,
		accent: 8308963,
		trim: 0xc6f135,
		sx: 1,
		sy: .94,
		sz: 1.08,
		spoiler: false,
		stats: {
			accel: 13.6,
			brake: 17,
			max: 16.8,
			drag: 2.6,
			turn: 2.1,
			radius: .9
		}
	},
	{
		id: "scoot-light",
		family: "scooter",
		name: "سكوتر خفيف",
		paint: 0xc6f135,
		accent: 1711136,
		trim: 0xf7f7f8,
		sx: .88,
		sy: .92,
		sz: .94,
		spoiler: false,
		stats: {
			accel: 15.2,
			brake: 16,
			max: 18.6,
			drag: 2.3,
			turn: 2.2,
			radius: .82
		}
	},
	{
		id: "car-city",
		family: "car",
		name: "عربية مدينة",
		paint: 0xf7f7f8,
		accent: 0xd22525,
		trim: 1711136,
		sx: 1,
		sy: 1,
		sz: 1,
		spoiler: false,
		stats: {
			accel: 9.2,
			brake: 15,
			max: 17.2,
			drag: 2.3,
			turn: 1.45,
			radius: 1.45
		}
	},
	{
		id: "car-race",
		family: "car",
		name: "عربية سباق",
		paint: 0xd22525,
		accent: 0xf0c014,
		trim: 1711136,
		sx: 1.06,
		sy: .86,
		sz: 1.12,
		spoiler: true,
		stats: {
			accel: 11.4,
			brake: 17,
			max: 21.2,
			drag: 2,
			turn: 1.55,
			radius: 1.42
		}
	},
	{
		id: "car-muscle",
		family: "car",
		name: "عربية عضلات",
		paint: 1920649,
		accent: 0xf4f6f8,
		trim: 0xf0c014,
		sx: 1.16,
		sy: .96,
		sz: 1.08,
		spoiler: true,
		stats: {
			accel: 10.2,
			brake: 14,
			max: 19.4,
			drag: 2.2,
			turn: 1.28,
			radius: 1.55
		}
	},
	{
		id: "car-taxi",
		family: "car",
		name: "عربية تاكسي",
		paint: 0xf0c014,
		accent: 1711136,
		trim: 0xf7f7f8,
		sx: 1.02,
		sy: 1.08,
		sz: 1.04,
		spoiler: false,
		stats: {
			accel: 8.6,
			brake: 16,
			max: 16.2,
			drag: 2.4,
			turn: 1.4,
			radius: 1.48
		}
	},
	{
		id: "car-super",
		family: "car",
		name: "عربية سوبر",
		paint: 1118481,
		accent: 0xe4378b,
		trim: 0xf0c014,
		sx: 1.08,
		sy: .8,
		sz: 1.18,
		spoiler: true,
		stats: {
			accel: 12.2,
			brake: 18,
			max: 23.4,
			drag: 1.9,
			turn: 1.48,
			radius: 1.4
		}
	},
	{
		id: "moto-work",
		family: "moto",
		name: "تروسيكل شغل",
		paint: 2067020,
		accent: 0xf2c14e,
		trim: 1710618,
		sx: 1.08,
		sy: 1,
		sz: 1.06,
		spoiler: false,
		stats: {
			accel: 11.2,
			brake: 14,
			max: 17.6,
			drag: 2.5,
			turn: 1.9,
			radius: .95
		}
	},
	{
		id: "moto-race",
		family: "moto",
		name: "تروسيكل سباق",
		paint: 0xe36a1c,
		accent: 1920649,
		trim: 1710618,
		sx: .94,
		sy: .9,
		sz: 1.12,
		spoiler: true,
		stats: {
			accel: 14.2,
			brake: 16,
			max: 22.2,
			drag: 2.1,
			turn: 2.15,
			radius: .84
		}
	},
	{
		id: "moto-green",
		family: "moto",
		name: "تروسيكل أخضر",
		paint: 0xc6f135,
		accent: 2371652,
		trim: 0xf7f7f8,
		sx: 1,
		sy: 1.04,
		sz: 1,
		spoiler: false,
		stats: {
			accel: 12.8,
			brake: 15,
			max: 19.6,
			drag: 2.3,
			turn: 2.05,
			radius: .88
		}
	},
	{
		id: "moto-light",
		family: "moto",
		name: "تروسيكل خفيف",
		paint: 0xf4f6f8,
		accent: 0xd22525,
		trim: 1710618,
		sx: .86,
		sy: .92,
		sz: .94,
		spoiler: false,
		stats: {
			accel: 15,
			brake: 15,
			max: 23.6,
			drag: 2,
			turn: 2.25,
			radius: .78
		}
	},
	{
		id: "moto-heavy",
		family: "moto",
		name: "تروسيكل ثقيل",
		paint: 4860954,
		accent: 0xf0c014,
		trim: 1710618,
		sx: 1.16,
		sy: 1.08,
		sz: 1.1,
		spoiler: false,
		stats: {
			accel: 10.4,
			brake: 16,
			max: 16.4,
			drag: 2.7,
			turn: 1.7,
			radius: 1.05
		}
	}
];
function variantsOf(family) {
	return VARIANTS.filter((item) => item.family === family);
}
function variantById(id) {
	return VARIANTS.find((item) => item.id === id) ?? VARIANTS[0];
}
var RACE_TRACKS = [
	{
		id: "hara",
		name: "حارة وسط",
		detail: "لفة المدينة",
		half: 6.6,
		knots: [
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
		]
	},
	{
		id: "corniche",
		name: "الكورنيش",
		detail: "أعرض وأسرع",
		half: 8.6,
		knots: [
			{
				x: 0,
				z: 10
			},
			{
				x: 0,
				z: -90
			},
			{
				x: 70,
				z: -160
			},
			{
				x: 190,
				z: -170
			},
			{
				x: 270,
				z: -110
			},
			{
				x: 280,
				z: 10
			},
			{
				x: 210,
				z: 80
			},
			{
				x: 80,
				z: 70
			},
			{
				x: 0,
				z: 10
			}
		]
	},
	{
		id: "alleys",
		name: "أزقة النزلة",
		detail: "قصيرة وضيقة",
		half: 5.15,
		knots: [
			{
				x: 0,
				z: 16
			},
			{
				x: 0,
				z: -36
			},
			{
				x: 28,
				z: -62
			},
			{
				x: 58,
				z: -28
			},
			{
				x: 36,
				z: 8
			},
			{
				x: 62,
				z: 36
			},
			{
				x: 18,
				z: 42
			},
			{
				x: 0,
				z: 16
			}
		]
	}
];
var ROAD_HALF = RACE_TRACKS[0].half;
var STEP = 1 / 60;
VARIANTS.find((item) => item.family === "tuktuk").stats, VARIANTS.find((item) => item.family === "bicycle").stats, VARIANTS.find((item) => item.family === "scooter").stats, VARIANTS.find((item) => item.family === "car").stats, VARIANTS.find((item) => item.family === "moto").stats;
function buildCourse(knots) {
	const loop = knots.slice(0, -1);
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
var COURSE = buildCourse(RACE_TRACKS[0].knots);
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
function nearestCourse(x, z, hint) {
	const samples = COURSE.samples;
	const length = COURSE.length;
	let best = 0;
	let bestD = 1e400;
	const local = hint == null ? null : hint % length;
	for (let i = 0; i < samples.length; i++) {
		if (local != null) {
			let ds = samples[i].s - local;
			if (ds > length * .5) ds -= length;
			if (ds < -length * .5) ds += length;
			if (Math.abs(ds) > 26) continue;
		}
		const dx = x - samples[i].x;
		const dz = z - samples[i].z;
		const d = dx * dx + dz * dz;
		if (d < bestD) {
			bestD = d;
			best = i;
		}
	}
	if (bestD === 1e400) return nearestCourse(x, z);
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
	"يا سلام على السرعة يا معلم!",
	"الناس كلها قامت!",
	"زمّر يا بطل!",
	"الحارة كلها بتتفرج عليك!",
	"عدّي يا وحش!",
	"خد بالك من الحيطة!",
	"خبطت! ركّز يا معلم!",
	"يلا بينا!",
	"السباق سخن أوي!"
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
	hud.innerHTML = "<div class='race-chip'><div><span data-k='place-label'>المركز</span><strong data-k='place'>—</strong></div><div><span data-k='dist-label'>المسافة</span><strong data-k='dist'>—</strong></div></div><button type='button' class='pause-btn' data-act='pause'>إيقاف</button><div class='radio'><b>راديو الحارة</b><span data-k='track'>يا سلام على السرعة</span></div><div class='fare-chip is-hidden'><b data-k='fare-who'>زبون</b><span data-k='fare-where'></span></div><div class='radar-wrap'><canvas data-k='radar' width='180' height='180'></canvas></div><div class='speedo'><strong data-k='speed'>0</strong><span>كم/س</span></div><div class='nitro-meter'><span>نيترو</span><i><b data-k='nitro'></b></i></div><div class='taxi-bars is-hidden'><b data-k='shift'>٢:٠٠</b><b data-k='combo'>x1</b><div><span>بنزين</span><i><b data-k='fuel'></b></i></div><div><span data-k='body-label'>حالة التوك</span><i><b data-k='body'></b></i></div></div>";
	const streak = document.createElement("div");
	streak.className = "streak";
	const grade = document.createElement("div");
	grade.className = "grade";
	const phrase = document.createElement("div");
	phrase.className = "phrase";
	const touch = document.createElement("div");
	touch.className = "touch is-hidden";
	touch.innerHTML = "<div class='pedals'><button type='button' class='pedal brake' data-act='brake' aria-label='فرامل'><b>فرامل</b></button><button type='button' class='pedal gas' data-act='throttle' aria-label='بنزين'><b>بنزين</b></button></div><button type='button' class='horn' data-act='horn' aria-label='كلاكس'>كلاكس</button><button type='button' class='nitro-btn' data-act='nitro' aria-label='نيترو'>نيترو</button><div class='cluster steer'><button type='button' data-act='left' aria-label='يسار'>◀</button><button type='button' data-act='right' aria-label='يمين'>▶</button></div><div class='gears is-hidden'><button type='button' data-act='gear-down' aria-label='غيار أنزل'>−</button><b data-k='gear'>أ١</b><button type='button' data-act='gear-up' aria-label='غيار أطلع'>+</button></div>";
	const menu = document.createElement("div");
	menu.className = "menu";
	menu.innerHTML = "<div class='card'><p class='kicker'>مضمار شوارع · ٨ متسابقين</p><h1>سباق الحارة</h1><p class='lede'>سباق، أو كريزي توك: استقبل الزبون ووصّله وخد فلوس.</p><div class='choices rules'><button type='button' class='choice selected' data-mode='race'><b>سباق</b><small>٨ متسابقين</small></button><button type='button' class='choice' data-mode='taxi'><b>كريزي توك</b><small>أوردر وتوصيل</small></button></div><div id='jobs' class='is-hidden'><p class='label'>شغل الوردية</p><div class='choices rules'><button type='button' class='choice selected' data-job='tuk'><b>توك توك</b><small>توصيل زباين</small></button><button type='button' class='choice' data-job='car'><b>عربية</b><small>تاكسي المدينة</small></button><button type='button' class='choice' data-job='cargo'><b>تروسيكل</b><small>نقل بضاعة</small></button></div><p class='hint'>البنزينة على يمين الطريق كل ١٥٠ متر. ادخل الحارة اليمين وقف، أو دوس فولّي، والوردية تكمل.</p></div><p class='label'>الطريق</p><div class='choices tracks' id='tracks'></div><p class='label'>شروط السباق</p><div class='choices times'><button type='button' class='choice selected' data-time='day'><b>نهار</b><small>سما صافية</small></button><button type='button' class='choice' data-time='sunset'><b>غروب</b><small>الضوء الدافي</small></button><button type='button' class='choice' data-time='night'><b>ليل</b><small>قمر وأعمدة</small></button></div><div class='choices rules'><button type='button' class='choice' data-gfx='low'><b>رسوم خفيفة</b><small>موبايل</small></button><button type='button' class='choice' data-gfx='medium'><b>رسوم وسط</b><small>متوازنة</small></button><button type='button' class='choice' data-gfx='high'><b>رسوم عالية</b><small>تفاصيل</small></button></div><div class='choices rules'><button type='button' class='choice selected' data-laps='1'><b>لفة</b><small>سريعة</small></button><button type='button' class='choice' data-laps='2'><b>لفتين</b><small>أطول</small></button><button type='button' class='choice' data-laps='3'><b>٣ لفات</b><small>بطولة</small></button></div><div class='choices rules'><button type='button' class='choice' data-ai='easy'><b>منافس هادي</b><small>أبطأ منك</small></button><button type='button' class='choice selected' data-ai='normal'><b>منافس عادي</b><small>منافسة</small></button><button type='button' class='choice' data-ai='hard'><b>منافس شرس</b><small>بيزق</small></button></div><div class='choices'><button type='button' class='choice selected' data-vehicle='tuktuk'><i class='swatch tuk'></i><b>توك توك</b><small>برتقالي وأزرق</small></button><button type='button' class='choice' data-vehicle='bicycle'><i class='swatch bike'></i><b>دراجة</b><small>أحمر وأصفر</small></button><button type='button' class='choice' data-vehicle='scooter'><i class='swatch scoot'></i><b>سكوتر</b><small>أبيض ووردي</small></button><button type='button' class='choice' data-vehicle='car'><i class='swatch car'></i><b>عربية</b><small>سريعة وثقيلة</small></button><button type='button' class='choice' data-vehicle='moto'><i class='swatch trike'></i><b>تروسيكل</b><small>عجلة قدام واتنين ورا</small></button></div><div id='gearbox' class='is-hidden'><p class='label'>ناقل العربية</p><div class='choices rules'><button type='button' class='choice selected' data-box='auto'><b>أوتوماتيك</b><small>الغيار لوحده</small></button><button type='button' class='choice' data-box='manual'><b>مانيوال</b><small>أنت اللي تغيّر</small></button></div></div><p class='label'>الشكل والسرعة</p><div class='choices variants' id='variants'></div><div id='garage' class='is-hidden'><p class='label'>تحديث التوكتوك · بعد التارجت جائزة وبعدين الورشة والبنزينة</p><div class='choices variants' id='garage-list'></div></div><div class='gender'><button type='button' class='choice selected' data-rider='boy'><b>ولد</b><small>السائق</small></button><button type='button' class='choice' data-rider='girl'><b>بنت</b><small>السائقة</small></button></div><button type='button' class='go' data-act='start'>ابدأ السباق</button><p class='hint'>W بنزين · S فرامل · A D دوران · Shift نيترو · فرامل وأنت لفّ تعمل انجراف</p><p class='hint'>موديلات: Vinish.dev · CC BY 4.0</p><p class='best' data-k='best'></p></div>";
	const sheet = document.createElement("div");
	sheet.className = "sheet is-hidden";
	sheet.innerHTML = "<div class='card'><p class='kicker'>النهاية</p><p class='place' data-k='finish-place'></p><p class='lede' data-k='finish-time'></p><div class='choices' id='finish-garage'></div><div class='row'><button type='button' data-act='retry'>مرة تانية</button><button type='button' class='ghost' data-act='menu'>القائمة</button></div></div>";
	const pauseSheet = document.createElement("div");
	pauseSheet.className = "sheet is-hidden";
	pauseSheet.innerHTML = "<div class='card'><p class='kicker'>متوقف</p><p class='lede'>السباق واقف لحد ما تكمّل.</p><div class='row'><button type='button' data-act='resume'>كمّل</button><button type='button' class='ghost' data-act='quit'>خروج</button></div></div>";
	host.append(canvas, grade, streak, hud, phrase, touch, menu, sheet, pauseSheet);
	const pitCard = document.createElement("div");
	pitCard.className = "pit-card is-hidden";
	pitCard.innerHTML = "<button type='button' class='fill is-hidden' data-act='fill'><b>فولّي</b><small>ادفع وكمل</small></button><button type='button' data-supply='coffee'><b>قهوة</b><small>١٢ج · +١٠ ث</small></button><button type='button' data-supply='oil'><b>زيت</b><small>١٨ج · حالة</small></button><button type='button' data-supply='tire'><b>كاوتش</b><small>٢٨ج · بنزين</small></button>";
	host.append(pitCard);
	const fillBtn = pitCard.querySelector("[data-act='fill']");
	const supplyBtns = [...pitCard.querySelectorAll("[data-supply]")];
	const perf = document.createElement("div");
	perf.className = "perf is-hidden";
	host.append(perf);
	let showPerf = false;
	const downloadChip = document.createElement("a");
	downloadChip.className = "download-chip";
	downloadChip.textContent = "نزّل اللعبة";
	downloadChip.download = "سباق-الحارة.html";
	host.append(downloadChip);
	const downloadHref = `${typeof window === "undefined" ? "" : previewPathPrefix(window.location.hostname, window.location.pathname) ?? ""}/hara-race.html`;
	for (const link of [downloadChip]) {
		link.href = downloadHref;
		if (location.protocol === "file:") link.classList.add("is-hidden");
	}
	const menuDownload = menu.querySelector("[data-k='download']");
	if (menuDownload) {
		menuDownload.href = downloadHref;
		if (location.protocol === "file:") menuDownload.classList.add("is-hidden");
	}
	const placeEl = hud.querySelector("[data-k='place']");
	const placeLabel = hud.querySelector("[data-k='place-label']");
	const distEl = hud.querySelector("[data-k='dist']");
	const distLabel = hud.querySelector("[data-k='dist-label']");
	const fareChip = hud.querySelector(".fare-chip");
	const fareWho = hud.querySelector("[data-k='fare-who']");
	const fareWhere = hud.querySelector("[data-k='fare-where']");
	const taxiBars = hud.querySelector(".taxi-bars");
	const fuelFill = hud.querySelector("[data-k='fuel']");
	const bodyFill = hud.querySelector("[data-k='body']");
	const bodyLabel = hud.querySelector("[data-k='body-label']");
	const shiftEl = hud.querySelector("[data-k='shift']");
	const comboEl = hud.querySelector("[data-k='combo']");
	const gearEl = touch.querySelector("[data-k='gear']");
	const gearBox = touch.querySelector(".gears");
	const hornBtn = touch.querySelector("[data-act='horn']");
	const speedEl = hud.querySelector("[data-k='speed']");
	const nitroFill = hud.querySelector("[data-k='nitro']");
	const trackEl = hud.querySelector("[data-k='track']");
	const radar = hud.querySelector("[data-k='radar']");
	const radarCtx = radar.getContext("2d");
	const bestEl = menu.querySelector("[data-k='best']");
	const finishPlace = sheet.querySelector("[data-k='finish-place']");
	const finishTime = sheet.querySelector("[data-k='finish-time']");
	let vehicle = "tuktuk";
	let variantId = "tuk-balad";
	let trackId = "hara";
	let rider = "boy";
	let timeOfDay = "day";
	let quality = window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4 ? "low" : (navigator.hardwareConcurrency || 8) <= 6 ? "medium" : "high";
	let laps = 1;
	let aiLevel = "normal";
	let playMode = "race";
	let job = "tuk";
	let gearbox = "auto";
	let gear = 1;
	let taxiClock = 0;
	let shiftLeft = 120;
	let shiftElapsed = 0;
	let hungerAt = 70;
	let hungry = false;
	let hungerNag = 0;
	let mealLatch = "";
	let combo = 1;
	let bestCombo = 1;
	let tripHits = 0;
	let tripDrifts = 0;
	let tripHorned = false;
	let driftHeld = false;
	let steerFlipCd = 0;
	let prevSteer = 0;
	let offerSeed = 1;
	let lives = [];
	let active = null;
	let taxiMoney = 0;
	let taxiDrops = 0;
	let fareAge = 0;
	let taxiStep = "choose";
	let farePop = 0;
	let wallet = 0;
	let earned = 0;
	let fuel = 100;
	let condition = 100;
	try {
		wallet = Number(localStorage.getItem("hara-wallet")) || 0;
		earned = Number(localStorage.getItem("hara-earned")) || wallet;
		const savedFuel = localStorage.getItem("hara-fuel");
		const savedBody = localStorage.getItem("hara-body");
		if (savedFuel != null) fuel = Math.max(0, Math.min(100, Number(savedFuel)));
		if (savedBody != null) condition = Math.max(0, Math.min(100, Number(savedBody)));
	} catch {
		wallet = 0;
		earned = 0;
	}
	let phase = "menu";
	let countdown = 0;
	let countShown = 0;
	let launchGrace = 0;
	let phraseTimer = 0;
	let hornCd = 0;
	let hornLatch = false;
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
		horn: false,
		nitro: false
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
	const paints = /* @__PURE__ */ new Map();
	function paintMat(hex) {
		let material = paints.get(hex);
		if (!material) {
			material = new MeshPhysicalMaterial({
				color: hex,
				roughness: .3,
				metalness: .64,
				clearcoat: .78,
				clearcoatRoughness: .16,
				envMapIntensity: 1.2
			});
			paints.set(hex, material);
			disposables.push(material);
		}
		return material;
	}
	function shinePaint(root, colors) {
		const wanted = new Set(colors);
		root.traverse((obj) => {
			const mesh = obj;
			if (!mesh.isMesh || !mesh.material || Array.isArray(mesh.material)) return;
			const current = mesh.material;
			if (!current.color || !wanted.has(current.color.getHex())) return;
			mesh.material = paintMat(current.color.getHex());
		});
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
		const torso = new Mesh(new CapsuleGeometry(.18, .3, 4, 8), mat(shirt, .86));
		torso.position.y = .42;
		torso.castShadow = true;
		const shoulders = solidBox(.44, .1, .2, shirt, .86);
		shoulders.position.y = .58;
		const head = new Mesh(new SphereGeometry(.155, 14, 12), mat(skin, .58));
		head.position.y = .84;
		head.castShadow = true;
		const helmet = new Mesh(new SphereGeometry(.175, 14, 12), mat(kind === "girl" ? 0xc23b5a : 1920649, .32, .45));
		helmet.position.y = .9;
		helmet.scale.set(1.02, .62, 1.08);
		helmet.castShadow = true;
		const hair = new Mesh(new SphereGeometry(.12, 10, 8), mat(kind === "girl" ? 1708557 : 2826520, .9));
		hair.position.set(0, kind === "girl" ? .78 : .96, kind === "girl" ? .08 : 0);
		hair.scale.set(1, kind === "girl" ? .7 : .45, 1);
		const armL = limb(-.22, .52, skin);
		const armR = limb(.22, .52, skin);
		const legL = limb(-.08, .16, pants);
		const legR = limb(.08, .16, pants);
		g.add(torso, shoulders, head, helmet, hair, armL, armR, legL, legR);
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
	const ADS = [
		{
			src: "/ads/elyoum.png",
			brand: "اليوم مباشر"
		},
		{
			src: "/ads/era.png",
			brand: "إيرا للتنمية"
		},
		{
			src: "/ads/quiz.png",
			brand: "مسابقة الإسلام"
		},
		{
			src: "/ads/san3a-shop.jpg",
			brand: "صانع في مصر"
		},
		{
			src: "/ads/san3a-machines.jpg",
			brand: "ورش الصانع"
		},
		{
			src: "/ads/san3a-tee.jpg",
			brand: "تيشيرت الصانع"
		},
		{
			src: "/ads/san3a-hoodie.jpg",
			brand: "هودي الصانع"
		},
		{
			src: "/ads/san3a-work2.jpg",
			brand: "ورشة الصانع"
		}
	];
	const adImages = ADS.map(() => null);
	const adCanvases = [];
	const adTextures = [];
	function paintAdCanvas(index) {
		const canvas = adCanvases[index];
		const ad = ADS[index];
		if (!canvas || !ad) return;
		const g = canvas.getContext("2d");
		if (!g) return;
		g.fillStyle = "#14110e";
		g.fillRect(0, 0, 1024, 512);
		const img = adImages[index];
		if (img && img.naturalWidth > 0) {
			const scale = Math.max(1024 / img.naturalWidth, 400 / img.naturalHeight);
			const w = img.naturalWidth * scale;
			const h = img.naturalHeight * scale;
			g.drawImage(img, (1024 - w) / 2, (400 - h) / 2, w, h);
		}
		g.fillStyle = "rgba(18,16,14,0.82)";
		g.fillRect(0, 400, 1024, 112);
		g.fillStyle = "#f2c14e";
		g.font = "700 58px Cairo, Noto Naskh Arabic, sans-serif";
		g.textAlign = "right";
		g.direction = "rtl";
		g.fillText(ad.brand, 980, 472);
		const tex = adTextures[index];
		if (tex) tex.needsUpdate = true;
	}
	function makeAdTexture(ad) {
		const index = ADS.indexOf(ad);
		const canvas = document.createElement("canvas");
		canvas.width = 1024;
		canvas.height = 512;
		adCanvases[index] = canvas;
		paintAdCanvas(index);
		const tex = new CanvasTexture(canvas);
		tex.colorSpace = SRGBColorSpace;
		adTextures[index] = tex;
		disposables.push(tex);
		return tex;
	}
	ADS.forEach((ad, index) => {
		const img = new Image();
		img.onload = () => {
			adImages[index] = img;
			paintAdCanvas(index);
		};
		const file = ad.src.split("/").pop() ?? "";
		const prefix = previewPathPrefix(window.location.hostname, window.location.pathname) ?? "";
		img.src = window.HARA_ADS?.[file] ?? `${prefix}${ad.src}`;
	});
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
	const MODEL_FILES = {
		"car-city": "sedan.glb",
		"car-race": "race.glb",
		"car-muscle": "sports.glb",
		"car-taxi": "taxi.glb",
		"car-super": "hatch.glb",
		"bike-hara": "city-bike.glb",
		"bike-road": "road-bike.glb",
		"bike-hill": "mountain-bike.glb",
		"bike-race": "bmx-bike.glb",
		"bike-drop": "cruiser-bike.glb",
		"scoot-pink": "scooter.glb",
		"scoot-sport": "offroad-scooter.glb",
		"scoot-classic": "moped.glb",
		"scoot-night": "seated-scooter.glb",
		"scoot-light": "rental-scooter.glb",
		"moto-work": "box-trike.glb",
		"moto-race": "cruiser-trike.glb",
		"moto-green": "dog-trike.glb",
		"moto-light": "market-trike.glb",
		"moto-heavy": "coffee-trike.glb",
		"tuk-balad": "tuk.glb",
		"tuk-race": "tuk.glb",
		"tuk-night": "tuk.glb",
		"tuk-load": "tuk.glb",
		"tuk-gold": "tuk.glb"
	};
	const modelTemplates = /* @__PURE__ */ new Map();
	const gltfLoader = new GLTFLoader();
	function modelUrl(file) {
		return `${typeof window === "undefined" ? "" : previewPathPrefix(window.location.hostname, window.location.pathname) ?? ""}/models/${file}`;
	}
	function tintImported(model, kit) {
		model.traverse((obj) => {
			const mesh = obj;
			if (!mesh.isMesh) return;
			mesh.castShadow = true;
			mesh.receiveShadow = true;
			mesh.userData.keepGeometry = true;
			const source = mesh.material;
			if (!source || Array.isArray(source)) return;
			if (source.name === "Paint" || source.name === "Mat") mesh.material = new MeshPhysicalMaterial({
				color: kit.paint,
				roughness: .3,
				metalness: .62,
				clearcoat: .78,
				clearcoatRoughness: .16,
				envMapIntensity: 1.2
			});
			else if (source.name === "Stripe") {
				const stripe = source.clone();
				stripe.color.setHex(kit.accent);
				stripe.roughness = .4;
				mesh.material = stripe;
			} else if (source.name === "Glass") {
				const glass = source.clone();
				glass.color.set(0xb7e4f5);
				glass.transparent = true;
				glass.opacity = .42;
				glass.roughness = .04;
				glass.metalness = .7;
				glass.envMapIntensity = 1.4;
				mesh.material = glass;
			}
		});
	}
	function buildImportedCar(kit, who, template) {
		const root = new Group();
		const visual = new Group();
		root.add(visual);
		const fit = .8;
		visual.scale.set((.94 + (kit.sx - 1) * .4) * fit, (.96 + (kit.sy - 1) * .28) * fit, (.94 + (kit.sz - 1) * .4) * fit);
		const model = template.clone(true);
		tintImported(model, kit);
		const turn = new Group();
		turn.rotation.y = Math.PI;
		turn.add(model);
		visual.add(turn);
		const wheels = [];
		for (const wheelName of [
			"Wheel_FL",
			"Wheel_FR",
			"Wheel_RL",
			"Wheel_RR"
		]) {
			const pivot = model.getObjectByName(wheelName);
			if (pivot) wheels.push({
				pivot,
				radius: .32
			});
		}
		const person = makeRider(who);
		person.root.position.set(0, .2, .12);
		person.root.scale.setScalar(.7);
		person.baseY = .2;
		poseRider(person, "car");
		visual.add(person.root);
		const blob = new Mesh(new CircleGeometry(1.35, 18), contactMat);
		blob.rotation.x = -Math.PI / 2;
		blob.position.y = .03;
		root.add(blob);
		return {
			root,
			visual,
			wheels,
			rider: person
		};
	}
	function centerModel(model) {
		const box = new Box3().setFromObject(model);
		const center = box.getCenter(new Vector3());
		model.position.x -= center.x;
		model.position.z -= center.z;
		model.position.y -= box.min.y;
		return box.getSize(new Vector3());
	}
	function collectWheels(model) {
		const wheels = [];
		model.traverse((obj) => {
			if (/^Wheel_/i.test(obj.name)) wheels.push({
				pivot: obj,
				radius: .3
			});
		});
		return wheels;
	}
	function buildImportedRide(kit, who, template) {
		const root = new Group();
		const visual = new Group();
		root.add(visual);
		const model = template.clone(true);
		tintImported(model, kit);
		const size = centerModel(model);
		const length = Math.max(size.x, size.z);
		const fit = (kit.family === "tuktuk" ? 1.9 : kit.family === "bicycle" ? 1.75 : kit.family === "scooter" ? 1.65 : 2.05) / Math.max(length, .5);
		visual.scale.set(fit * (.96 + (kit.sx - 1) * .35), fit * (.98 + (kit.sy - 1) * .25), fit * (.96 + (kit.sz - 1) * .35));
		const turn = new Group();
		turn.rotation.y = Math.PI;
		turn.add(model);
		visual.add(turn);
		const wheels = collectWheels(model);
		if (!wheels.length && kit.family === "tuktuk") {
			const radius = Math.max(.16, Math.min(.32, size.y * .11));
			const ground = -model.position.y;
			const tireMat = new MeshStandardMaterial({
				color: 1710618,
				roughness: .92
			});
			const spots = [
				[
					0,
					ground + radius,
					size.z * .36
				],
				[
					size.x * .36,
					ground + radius,
					-size.z * .3
				],
				[
					-size.x * .36,
					ground + radius,
					-size.z * .3
				]
			];
			for (const [x, y, z] of spots) {
				const pivot = new Group();
				const tire = new Mesh(new CylinderGeometry(radius, radius, radius * .55, 14), tireMat);
				tire.rotation.z = Math.PI / 2;
				pivot.add(tire);
				pivot.position.set(x, y, z);
				model.add(pivot);
				wheels.push({
					pivot,
					radius
				});
			}
		}
		const seat = kit.family === "bicycle" ? .58 : kit.family === "tuktuk" ? .48 : .52;
		const person = makeRider(who);
		person.root.position.set(0, seat, kit.family === "tuktuk" ? .08 : -.02);
		person.root.scale.setScalar(kit.family === "bicycle" ? .62 : .68);
		person.baseY = seat;
		poseRider(person, kit.family);
		visual.add(person.root);
		const blob = new Mesh(new CircleGeometry(kit.family === "tuktuk" ? 1.05 : .85, 16), contactMat);
		blob.rotation.x = -Math.PI / 2;
		blob.position.y = .03;
		root.add(blob);
		return {
			root,
			visual,
			wheels,
			rider: person
		};
	}
	function buildVehicle(kind, who, kit) {
		const file = MODEL_FILES[kit.id];
		const imported = file ? modelTemplates.get(file) : void 0;
		if (imported && kind === "car") return buildImportedCar(kit, who, imported);
		if (imported) return buildImportedRide(kit, who, imported);
		const root = new Group();
		const visual = new Group();
		root.add(visual);
		visual.scale.set(kit.sx, kit.sy, kit.sz);
		const wheels = [];
		const person = makeRider(who);
		const kitPaint = kit.paint;
		const kitAccent = kit.accent;
		const kitTrim = kit.trim;
		if (kind === "tuktuk") {
			const body = kitPaint;
			const trim = kitTrim;
			const roofC = kitAccent;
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
				color: 0xb7e4f5,
				roughness: .04,
				metalness: .72,
				transparent: true,
				opacity: .46,
				envMapIntensity: 1.45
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
				g.fillText(kit.name.slice(0, 4), 256, 320);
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
			const red = kitPaint;
			const blue = kitAccent;
			const gold = kitTrim;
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
			const shell = kitPaint;
			const pink = kitAccent;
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
				roughness: .04,
				metalness: .7,
				transparent: true,
				opacity: .5,
				envMapIntensity: 1.4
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
				g.fillStyle = "#" + kitAccent.toString(16).padStart(6, "0");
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
			const paint = kitPaint;
			const accent = kitAccent;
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
			spoiler.visible = kit.spoiler;
			legL.visible = kit.spoiler;
			legR.visible = kit.spoiler;
			const glassMat = new MeshStandardMaterial({
				color: 0xb7e4f5,
				roughness: .04,
				metalness: .7,
				transparent: true,
				opacity: .42,
				envMapIntensity: 1.45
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
			const tankC = kitPaint;
			const bedC = kitAccent;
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
		shinePaint(visual, [kitPaint, kitAccent]);
		const rearZ = kind === "car" ? 1.72 : kind === "tuktuk" ? .98 : kind === "bicycle" ? .78 : kind === "scooter" ? .7 : .95;
		const rearY = kind === "car" ? .78 : kind === "bicycle" ? .62 : .72;
		const rearBar = new Mesh(new BoxGeometry(kind === "car" ? 1.15 : kind === "tuktuk" ? .9 : kind === "bicycle" ? .12 : .42, .07, .045), rearGlowMat);
		rearBar.position.set(0, rearY, rearZ);
		visual.add(rearBar);
		const blob = new Mesh(new CircleGeometry(kind === "car" ? 1.45 : kind === "tuktuk" ? 1.05 : .72, 18), contactMat);
		blob.rotation.x = -Math.PI / 2;
		blob.position.y = .025;
		root.add(blob);
		return {
			root,
			visual,
			wheels,
			rider: person
		};
	}
	const scene = new Scene();
	scene.background = new Color(0xe08958);
	scene.fog = new Fog(0xd9a27c, 34, 130);
	const camera = new PerspectiveCamera(62, 1, .1, 240);
	camera.position.set(0, 4.2, 16);
	const renderer = new WebGLRenderer({
		canvas,
		antialias: quality === "high"
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === "low" ? 1 : quality === "medium" ? 1.25 : 1.5));
	renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = 2;
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = 4;
	renderer.toneMappingExposure = 1.02;
	const hemi = new HemisphereLight(0xffd7b8, 4085096, .68);
	scene.add(hemi);
	const sun = new DirectionalLight(0xffc27a, 2.35);
	sun.position.set(-14, 16, 10);
	sun.castShadow = quality !== "low";
	sun.shadow.mapSize.set(quality === "high" ? 2048 : 1024, quality === "high" ? 2048 : 1024);
	sun.shadow.camera.near = 1;
	sun.shadow.camera.far = 70;
	sun.shadow.camera.left = -26;
	sun.shadow.camera.right = 26;
	sun.shadow.camera.top = 26;
	sun.shadow.camera.bottom = -26;
	sun.shadow.bias = -35e-5;
	scene.add(sun, sun.target);
	const fill = new DirectionalLight(9417944, .4);
	fill.position.set(16, 9, -12);
	scene.add(fill);
	const contactMat = new MeshBasicMaterial({
		color: 1185306,
		transparent: true,
		opacity: .4,
		depthWrite: false
	});
	const rearGlowMat = new MeshStandardMaterial({
		color: 0xff2a2a,
		emissive: new Color(0xff1c1c),
		emissiveIntensity: 1.7,
		roughness: .28
	});
	disposables.push(contactMat, rearGlowMat);
	function makeEnv(stops, ground, skyColor, sunColor) {
		const pmrem = new PMREMGenerator(renderer);
		const envScene = new Scene();
		const board = document.createElement("canvas");
		board.width = 16;
		board.height = 256;
		const ctx = board.getContext("2d");
		if (ctx) {
			const grad = ctx.createLinearGradient(0, 0, 0, 256);
			stops.forEach((stop, index) => grad.addColorStop(index / Math.max(1, stops.length - 1), stop));
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, 16, 256);
		}
		const tex = new CanvasTexture(board);
		tex.colorSpace = SRGBColorSpace;
		const dome = new Mesh(new SphereGeometry(30, 24, 16), new MeshBasicMaterial({
			map: tex,
			side: 1
		}));
		const deck = new Mesh(new CircleGeometry(30, 24), new MeshBasicMaterial({ color: ground }));
		deck.rotation.x = -Math.PI / 2;
		envScene.add(dome, deck);
		envScene.add(new AmbientLight(skyColor, .7));
		const key = new DirectionalLight(sunColor, 2.2);
		key.position.set(-6, 8, 4);
		envScene.add(key);
		const envMap = pmrem.fromScene(envScene, .04).texture;
		pmrem.dispose();
		dome.geometry.dispose();
		dome.material.dispose();
		deck.geometry.dispose();
		deck.material.dispose();
		tex.dispose();
		return envMap;
	}
	const envMaps = {
		day: makeEnv([
			"#7ec8ef",
			"#d7eeff",
			"#f7fbff",
			"#b7c9a4"
		], 0x9aaf98, 0xd6ecff, 0xfff4dd),
		sunset: makeEnv([
			"#6eafd4",
			"#f2b48a",
			"#e07a3a",
			"#5c4034"
		], 2896184, 0xffd8c0, 0xffc08a),
		night: makeEnv([
			"#05070e",
			"#15203a",
			"#24345c",
			"#070b14"
		], 790552, 2372700, 0xb7c6e4)
	};
	scene.environment = envMaps.day;
	scene.environmentIntensity = 1.05;
	disposables.push(envMaps.day, envMaps.sunset, envMaps.night);
	function makeAsphaltMap() {
		const size = quality === "low" ? 512 : 1024;
		const board = document.createElement("canvas");
		board.width = size;
		board.height = size;
		const ctx = board.getContext("2d");
		if (!ctx) return null;
		const rnd = mulberry32(7);
		const px = size / 1024;
		ctx.fillStyle = "#5b5c5e";
		ctx.fillRect(0, 0, size, size);
		const wear = ctx.createLinearGradient(0, 0, size, 0);
		wear.addColorStop(0, "rgba(196,168,120,0.5)");
		wear.addColorStop(.07, "rgba(150,132,104,0.12)");
		wear.addColorStop(.24, "rgba(34,35,38,0.26)");
		wear.addColorStop(.36, "rgba(110,110,112,0.08)");
		wear.addColorStop(.5, "rgba(120,120,122,0.1)");
		wear.addColorStop(.64, "rgba(110,110,112,0.08)");
		wear.addColorStop(.76, "rgba(34,35,38,0.26)");
		wear.addColorStop(.93, "rgba(150,132,104,0.12)");
		wear.addColorStop(1, "rgba(196,168,120,0.5)");
		ctx.fillStyle = wear;
		ctx.fillRect(0, 0, size, size);
		for (let i = 0; i < 6; i++) {
			const w = (90 + rnd() * 150) * px;
			const h = (70 + rnd() * 170) * px;
			const x = rnd() * (size - w);
			const y = rnd() * (size - h);
			ctx.fillStyle = i % 2 ? "rgba(48,49,52,0.55)" : "rgba(122,121,118,0.32)";
			ctx.fillRect(x, y, w, h);
			ctx.strokeStyle = "rgba(28,28,30,0.5)";
			ctx.lineWidth = 3 * px;
			ctx.strokeRect(x, y, w, h);
		}
		const grains = quality === "low" ? 9e3 : 26e3;
		for (let i = 0; i < grains; i++) {
			const shade = rnd() < .55 ? 40 + rnd() * 40 : 120 + rnd() * 60;
			ctx.fillStyle = `rgba(${shade},${shade},${shade - 2},${.18 + rnd() * .3})`;
			const dot = (1 + rnd() * 2.2) * px;
			ctx.fillRect(rnd() * size, rnd() * size, dot, dot);
		}
		ctx.strokeStyle = "rgba(24,24,26,0.72)";
		for (let i = 0; i < 9; i++) {
			let x = rnd() * size;
			let y = rnd() * size;
			let turn = rnd() * Math.PI * 2;
			ctx.lineWidth = (1.4 + rnd() * 2) * px;
			ctx.beginPath();
			ctx.moveTo(x, y);
			for (let k = 0; k < 12; k++) {
				turn += (rnd() - .5) * 1.3;
				x += Math.cos(turn) * 26 * px;
				y += Math.sin(turn) * 26 * px;
				ctx.lineTo(x, y);
			}
			ctx.stroke();
		}
		for (let i = 0; i < 5; i++) {
			const x = (.2 + rnd() * .6) * size;
			const y = (.1 + rnd() * .8) * size;
			const radius = (18 + rnd() * 34) * px;
			const oil = ctx.createRadialGradient(x, y, 0, x, y, radius);
			oil.addColorStop(0, "rgba(22,22,24,0.5)");
			oil.addColorStop(1, "rgba(22,22,24,0)");
			ctx.fillStyle = oil;
			ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
		}
		const tex = new CanvasTexture(board);
		tex.colorSpace = SRGBColorSpace;
		tex.wrapS = RepeatWrapping;
		tex.wrapT = RepeatWrapping;
		tex.anisotropy = 8;
		disposables.push(tex);
		return tex;
	}
	const asphaltMap = makeAsphaltMap();
	const roadMat = new MeshStandardMaterial({
		map: asphaltMap ?? void 0,
		color: 0xa8a8aa,
		roughness: .96,
		metalness: 0,
		envMapIntensity: .35
	});
	const sidewalkMat = new MeshStandardMaterial({
		color: 0xe6d8c6,
		roughness: .94,
		metalness: 0
	});
	const groundMat = new MeshStandardMaterial({
		color: 0xc6a36a,
		roughness: 1,
		metalness: 0
	});
	const lineMat = new MeshStandardMaterial({
		color: 0xd8d3c4,
		roughness: .9,
		metalness: 0,
		envMapIntensity: .4
	});
	disposables.push(roadMat, sidewalkMat, groundMat, lineMat);
	let skyCtx = null;
	const skyBoard = document.createElement("canvas");
	skyBoard.width = 8;
	skyBoard.height = 256;
	const skyCtxLocal = skyBoard.getContext("2d");
	skyCtx = skyCtxLocal;
	if (skyCtxLocal) {
		const skyGrad = skyCtxLocal.createLinearGradient(0, 0, 0, 256);
		skyGrad.addColorStop(0, "#8ec4e6");
		skyGrad.addColorStop(.42, "#f2b48a");
		skyGrad.addColorStop(.7, "#e07a45");
		skyGrad.addColorStop(1, "#c45b32");
		skyCtxLocal.fillStyle = skyGrad;
		skyCtxLocal.fillRect(0, 0, 8, 256);
	}
	const skyMap = new CanvasTexture(skyBoard);
	skyMap.colorSpace = SRGBColorSpace;
	disposables.push(skyMap);
	const sky = new Mesh(new SphereGeometry(420, 28, 18), new MeshBasicMaterial({
		map: skyMap,
		side: 1,
		depthWrite: false,
		fog: false
	}));
	scene.add(sky);
	const city = new Group();
	scene.add(city);
	let persons = [];
	let bodies;
	let heads;
	let armsL;
	let armsR;
	let pants;
	let hair;
	let motes = [];
	let windowGlow = null;
	let lampGlow = null;
	let streetLights = [];
	function paintSky() {
		if (!skyCtx) return;
		const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 256);
		if (timeOfDay === "night") {
			skyGrad.addColorStop(0, "#05070e");
			skyGrad.addColorStop(.35, "#15203c");
			skyGrad.addColorStop(.72, "#2a3d68");
			skyGrad.addColorStop(1, "#0c1018");
			skyCtx.fillStyle = skyGrad;
			skyCtx.fillRect(0, 0, 8, 256);
			skyCtx.fillStyle = "#f4f7ff";
			for (let i = 0; i < 28; i++) skyCtx.fillRect(i * 37 % 8, 12 + i * 53 % 150, 1, 1);
		} else if (timeOfDay === "sunset") {
			skyGrad.addColorStop(0, "#8ec4e6");
			skyGrad.addColorStop(.42, "#f2b48a");
			skyGrad.addColorStop(.7, "#e07a45");
			skyGrad.addColorStop(1, "#c45b32");
			skyCtx.fillStyle = skyGrad;
			skyCtx.fillRect(0, 0, 8, 256);
		} else {
			skyGrad.addColorStop(0, "#5eb4e6");
			skyGrad.addColorStop(.55, "#b9e2f8");
			skyGrad.addColorStop(.82, "#f3f7fb");
			skyGrad.addColorStop(1, "#d5e3c8");
			skyCtx.fillStyle = skyGrad;
			skyCtx.fillRect(0, 0, 8, 256);
		}
		skyMap.needsUpdate = true;
	}
	const poolMat = new MeshBasicMaterial({
		color: 0xffc56a,
		transparent: true,
		opacity: 0,
		depthWrite: false
	});
	disposables.push(poolMat);
	function applyAtmosphere() {
		const night = timeOfDay === "night";
		const sunset = timeOfDay === "sunset";
		paintSky();
		scene.environment = envMaps[timeOfDay];
		scene.environmentIntensity = night ? .95 : sunset ? 1.05 : 1.15;
		scene.background = new Color(night ? 1054764 : sunset ? 0xe08958 : 9359346);
		scene.fog = new Fog(night ? 1713988 : sunset ? 0xd9a27c : 0xc5dff0, night ? 28 : 40, night ? 120 : sunset ? 130 : 150);
		hemi.color.set(night ? 0x9eb4de : sunset ? 0xffd7b8 : 0xd7eeff);
		hemi.groundColor.set(night ? 4864556 : sunset ? 4085096 : 9280106);
		hemi.intensity = night ? 1.9 : sunset ? .68 : .85;
		sun.color.set(night ? 0xd5def2 : sunset ? 0xffc27a : 0xfff6e4);
		sun.intensity = night ? .85 : sunset ? 2.35 : 2.55;
		sun.position.set(night ? 18 : sunset ? -14 : 8, night ? 28 : sunset ? 16 : 32, night ? -6 : sunset ? 10 : 6);
		fill.color.set(night ? 9347268 : sunset ? 9417944 : 0xc5d7ef);
		fill.intensity = night ? .22 : sunset ? .4 : .55;
		renderer.toneMappingExposure = night ? .95 : sunset ? 1.02 : 1.06;
		if (lampGlow) lampGlow.emissiveIntensity = night ? 4.2 : sunset ? .35 : .05;
		if (windowGlow) windowGlow.emissiveIntensity = night ? 1.7 : sunset ? .28 : .08;
		poolMat.opacity = night ? .3 : 0;
		let kept = 0;
		for (const light of streetLights) {
			const on = night && kept < 2;
			light.intensity = on ? 8 : 0;
			if (on) kept += 1;
		}
	}
	function canvasTexture(source) {
		if (!source) return null;
		const tex = new CanvasTexture(source);
		tex.colorSpace = SRGBColorSpace;
		tex.anisotropy = 4;
		disposables.push(tex);
		return tex;
	}
	const atlas = paintAtlas(quality === "low" ? .5 : 1);
	const atlasMap = canvasTexture(atlas?.map);
	const facadeMat = new MeshStandardMaterial({
		map: atlasMap,
		vertexColors: true,
		alphaTest: .45,
		side: 2,
		roughness: .82,
		metalness: 0,
		envMapIntensity: .6,
		emissive: new Color(0xffffff),
		emissiveMap: canvasTexture(atlas?.glow),
		emissiveIntensity: .08
	});
	windowGlow = facadeMat;
	const wallSize = quality === "low" ? 256 : 512;
	const plasterMat = new MeshStandardMaterial({
		map: canvasTexture(paintPlaster(wallSize)),
		roughness: .95,
		metalness: 0,
		envMapIntensity: .6
	});
	const brickMat = new MeshStandardMaterial({
		map: canvasTexture(paintBrick(wallSize)),
		roughness: .95,
		metalness: 0,
		envMapIntensity: .6
	});
	disposables.push(facadeMat, plasterMat, brickMat);
	function quadMesh(list, material, wholeImage = false) {
		const positions = new Float32Array(list.length * 12);
		const uvs = new Float32Array(list.length * 8);
		const colors = new Float32Array(list.length * 12);
		const indices = [];
		const tint = new Color();
		list.forEach((quad, i) => {
			quad.corners.forEach((corner, k) => positions.set(corner, i * 12 + k * 3));
			const [x, y, w, h] = wholeImage ? [
				0,
				0,
				ATLAS.width,
				ATLAS.height
			] : cellRect(quad.cell);
			const pad = wholeImage ? 0 : 1.5;
			const u0 = (x + pad) / ATLAS.width;
			const u1 = (x + w - pad) / ATLAS.width;
			const v0 = 1 - (y + h - pad) / ATLAS.height;
			const v1 = 1 - (y + pad) / ATLAS.height;
			uvs.set([
				u0,
				v0,
				u1,
				v0,
				u1,
				v1,
				u0,
				v1
			], i * 8);
			tint.setHex(quad.tint);
			for (let k = 0; k < 4; k++) colors.set([
				tint.r,
				tint.g,
				tint.b
			], i * 12 + k * 3);
			const at = i * 4;
			indices.push(at, at + 1, at + 2, at, at + 2, at + 3);
		});
		const geo = new BufferGeometry();
		geo.setAttribute("position", new BufferAttribute(positions, 3));
		geo.setAttribute("uv", new BufferAttribute(uvs, 2));
		if (!wholeImage) geo.setAttribute("color", new BufferAttribute(colors, 3));
		geo.setIndex(indices);
		geo.computeVertexNormals();
		const mesh = new Mesh(geo, material);
		mesh.receiveShadow = true;
		return mesh;
	}
	function placeFacades(kit, adMaterials) {
		const dummy = new Object3D();
		const color = new Color();
		const fill = (geo, list, material) => {
			if (!list.length) return;
			const mesh = new InstancedMesh(geo, material, list.length);
			list.forEach((item, index) => {
				dummy.position.set(item.x, item.y, item.z);
				dummy.rotation.set(0, item.yaw, 0);
				dummy.scale.set(item.sx, item.sy, item.sz);
				dummy.updateMatrix();
				mesh.setMatrixAt(index, dummy.matrix);
				mesh.setColorAt(index, color.setHex(item.tint));
			});
			mesh.instanceMatrix.needsUpdate = true;
			if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
			mesh.castShadow = quality !== "low";
			mesh.receiveShadow = true;
			city.add(mesh);
		};
		fill(new BoxGeometry(1, 1, 1), kit.walls, plasterMat);
		fill(new BoxGeometry(1, 1, 1), kit.bricks, brickMat);
		fill(new BoxGeometry(1, 1, 1), kit.boxes, mat(0xffffff, .9));
		fill(new CylinderGeometry(.5, .5, 1, 8), kit.rounds, mat(0xffffff, .9));
		if (kit.quads.length) city.add(quadMesh(kit.quads, facadeMat));
		adMaterials.forEach((material, index) => {
			const list = kit.ads.filter((ad) => ad.ad === index);
			if (list.length) city.add(quadMesh(list, material, true));
		});
	}
	let cityOwned = [];
	let hazards = [];
	function buildCity() {
		for (const item of cityOwned) item.dispose();
		cityOwned = [];
		hazards = [];
		mat(0xf0c014, .55);
		mat(1710618, .7);
		mat(3107642, .72);
		mat(0xc0392b, .5);
		mat(0xe07a32, .55);
		mat(0xd7a57a, .65);
		mat(0xf3c2a5, .6);
		mat(0xffffff, .9);
		const cityMark = disposables.length;
		city.traverse((obj) => {
			const mesh = obj;
			if (mesh.geometry) mesh.geometry.dispose();
		});
		city.clear();
		persons = [];
		motes = [];
		streetLights = [];
		let minX = 1e400;
		let maxX = -1e400;
		let minZ = 1e400;
		let maxZ = -1e400;
		for (const point of COURSE.samples) {
			minX = Math.min(minX, point.x);
			maxX = Math.max(maxX, point.x);
			minZ = Math.min(minZ, point.z);
			maxZ = Math.max(maxZ, point.z);
		}
		const ground = new Mesh(new PlaneGeometry(maxX - minX + 90, maxZ - minZ + 90), groundMat);
		ground.rotation.x = -Math.PI / 2;
		ground.position.set((minX + maxX) / 2, -.04, (minZ + maxZ) / 2);
		ground.receiveShadow = true;
		city.add(ground);
		function ribbon(half, y, colorHex, rough = .86) {
			const samples = COURSE.samples;
			const count = samples.length;
			const positions = new Float32Array(count * 6);
			const uvs = new Float32Array(count * 4);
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
				const v = point.s * .08;
				uvs.set([0, v], i * 4);
				uvs.set([1, v], i * 4 + 2);
			}
			for (let i = 0; i < count; i++) {
				const j = (i + 1) % count;
				const a = i * 2;
				const b = a + 1;
				const c = j * 2;
				const d = c + 1;
				indices.push(a, b, c, b, d, c);
			}
			const geo = new BufferGeometry();
			geo.setAttribute("position", new BufferAttribute(positions, 3));
			geo.setAttribute("uv", new BufferAttribute(uvs, 2));
			geo.setIndex(indices);
			geo.computeVertexNormals();
			disposables.push(geo);
			const mesh = new Mesh(geo, mat(colorHex, rough, .05));
			mesh.receiveShadow = true;
			return mesh;
		}
		function band(a, b, y, material) {
			const samples = COURSE.samples;
			const count = samples.length;
			const positions = new Float32Array(count * 6);
			const indices = [];
			for (let i = 0; i < count; i++) {
				const point = samples[i];
				positions.set([
					point.x + point.rx * a,
					y,
					point.z + point.rz * a
				], i * 6);
				positions.set([
					point.x + point.rx * b,
					y,
					point.z + point.rz * b
				], i * 6 + 3);
			}
			for (let i = 0; i < count; i++) {
				const j = (i + 1) % count;
				const ia = i * 2;
				const ib = ia + 1;
				const ja = j * 2;
				const jb = ja + 1;
				if (b < a) indices.push(ia, ja, ib, ib, ja, jb);
				else indices.push(ia, ib, ja, ib, jb, ja);
			}
			const geo = new BufferGeometry();
			geo.setAttribute("position", new BufferAttribute(positions, 3));
			geo.setIndex(indices);
			geo.computeVertexNormals();
			disposables.push(geo);
			const mesh = new Mesh(geo, material);
			mesh.receiveShadow = true;
			return mesh;
		}
		const shoulder = ribbon(ROAD_HALF + 2.7, 0, 0xa8a39b, .98);
		const roadMesh = ribbon(ROAD_HALF, .055, 0xffffff, .94);
		shoulder.material = groundMat;
		roadMesh.material = roadMat;
		const walkIn = ROAD_HALF + .2;
		const walkOut = ROAD_HALF + 2.55;
		city.add(shoulder, roadMesh, band(walkIn, walkOut, .12, sidewalkMat), band(-walkIn, -walkOut, .12, sidewalkMat));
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
				indices.push(a, b, c, b, d, c);
			}
			const geo = new BufferGeometry();
			geo.setAttribute("position", new BufferAttribute(positions, 3));
			geo.setIndex(indices);
			geo.computeVertexNormals();
			disposables.push(geo);
			const mesh = new Mesh(geo, lineMat);
			mesh.receiveShadow = true;
			city.add(mesh);
		}
		edgeLine(ROAD_HALF - .32, .28, .09, 0xffffff);
		edgeLine(-(ROAD_HALF - .32), .28, .09, 0xffffff);
		function paintDashes(offset, stride, phase, width, length, colorHex) {
			const lineSamples = COURSE.samples;
			const mesh = new InstancedMesh(new BoxGeometry(width, .02, length), lineMat, Math.ceil(lineSamples.length / stride) + 1);
			let n = 0;
			for (let i = phase; i < lineSamples.length; i += stride) {
				const point = lineSamples[i];
				dummy.position.set(point.x + point.rx * offset, .1, point.z + point.rz * offset);
				dummy.rotation.set(0, point.yaw, 0);
				dummy.scale.set(1, 1, 1);
				dummy.updateMatrix();
				mesh.setMatrixAt(n, dummy.matrix);
				n++;
			}
			mesh.count = n;
			mesh.instanceMatrix.needsUpdate = true;
			city.add(mesh);
		}
		paintDashes(0, 2, 0, .22, 2.6, 0xffffff);
		if (ROAD_HALF > 5.4) {
			paintDashes(-2.4, 2, 1, .14, 1.8, 0xffffff);
			paintDashes(2.4, 2, 1, .14, 1.8, 0xffffff);
		}
		const zebraAt = sampleAt(1.5);
		for (let lane = -8; lane <= 8; lane++) {
			const stripe = solidBox(.42, .02, 1.15, lane % 2 === 0 ? 0xf7f7f8 : 2762276, .45);
			stripe.position.set(zebraAt.x + zebraAt.rx * lane * .55, .06, zebraAt.z + zebraAt.rz * lane * .55);
			stripe.rotation.y = zebraAt.yaw;
			city.add(stripe);
		}
		persons = [];
		const samples = COURSE.samples;
		const adMaterials = ADS.map((ad) => {
			const tex = makeAdTexture(ad);
			const material = new MeshStandardMaterial({
				map: tex ?? void 0,
				color: tex ? 0xffffff : 0xf2c14e,
				roughness: .42,
				metalness: .04,
				emissive: new Color(0xffffff),
				emissiveMap: tex ?? null,
				emissiveIntensity: .22
			});
			disposables.push(material);
			return material;
		});
		const kit = buildFacades(samples, ROAD_HALF, trackId === "corniche" ? "corniche" : trackId === "alleys" ? "alleys" : "hara", adMaterials.length, quality === "low");
		placeFacades(kit, adMaterials);
		const room = quality === "low" ? 20 : 40;
		for (const person of kit.people) {
			if (persons.length >= room) break;
			persons.push(person);
		}
		const crowdCap = quality === "low" ? 72 : quality === "high" ? 180 : 120;
		const crowdStep = quality === "low" ? 6 : 3;
		for (let i = 0; i < samples.length && persons.length < crowdCap; i += crowdStep) {
			const point = samples[i];
			for (const side of [-1, 1]) {
				if (persons.length >= crowdCap) break;
				const along = (rand() - .5) * 1.4;
				const out = ROAD_HALF + 1.25 + rand() * .7;
				const scale = 1.05 + rand() * .22;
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
		const clothMat = new MeshStandardMaterial({
			color: 0xffffff,
			roughness: .94,
			metalness: 0
		});
		disposables.push(clothMat);
		bodies = new InstancedMesh(new CapsuleGeometry(.16, .36, 2, 6), clothMat, persons.length);
		heads = new InstancedMesh(new SphereGeometry(.145, 8, 5), mat(0xf0c2a2, .62), persons.length);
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
		const armGeo = new CapsuleGeometry(.045, .18, 1, 4);
		armsL = new InstancedMesh(armGeo, clothMat, persons.length);
		armsR = new InstancedMesh(armGeo, clothMat, persons.length);
		pants = new InstancedMesh(new CapsuleGeometry(.15, .2, 1, 5), clothMat, persons.length);
		hair = new InstancedMesh(new SphereGeometry(.135, 6, 4), clothMat, persons.length);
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
		city.add(bodies, heads, armsL, armsR, pants, hair);
		const trunks = new InstancedMesh(new CylinderGeometry(.12, .18, 3.1, 5), mat(9067058, .9), 40);
		const crowns = new InstancedMesh(new SphereGeometry(.95, 6, 5), mat(3112262, .85), 40);
		let palms = 0;
		for (const gap of kit.gaps) {
			if (palms >= 40) break;
			dummy.position.set(gap.x, 1.55, gap.z);
			dummy.rotation.set(0, 0, 0);
			dummy.scale.set(1, 1, 1);
			dummy.updateMatrix();
			trunks.setMatrixAt(palms, dummy.matrix);
			dummy.position.y = 3.25;
			dummy.scale.set(1, .7, 1);
			dummy.updateMatrix();
			crowns.setMatrixAt(palms, dummy.matrix);
			palms++;
		}
		trunks.count = palms;
		crowns.count = palms;
		trunks.instanceMatrix.needsUpdate = true;
		crowns.instanceMatrix.needsUpdate = true;
		city.add(trunks, crowns);
		const lampMat = new MeshStandardMaterial({
			color: 0xfff1cc,
			emissive: new Color(0xffc56a),
			emissiveIntensity: .25,
			roughness: .3
		});
		lampGlow = lampMat;
		disposables.push(lampMat);
		const pools = new InstancedMesh(new CircleGeometry(2.8, 10), poolMat, 24);
		const poleMesh = new InstancedMesh(new CylinderGeometry(.05, .07, 3.3, 5), mat(2761760, .6, .3), 48);
		const bulbMesh = new InstancedMesh(new SphereGeometry(.12, 6, 5), lampMat, 48);
		let lampCount = 0;
		for (let i = 0; i < COURSE.samples.length && lampCount < 48; i += quality === "low" ? 16 : 10) {
			const point = COURSE.samples[i];
			const side = i % 20 === 0 ? -1 : 1;
			const out = ROAD_HALF + .15;
			dummy.position.set(point.x + point.rx * side * out, 1.65, point.z + point.rz * side * out);
			dummy.rotation.set(0, 0, 0);
			dummy.scale.set(1, 1, 1);
			dummy.updateMatrix();
			poleMesh.setMatrixAt(lampCount, dummy.matrix);
			const bx = point.x + point.rx * side * (out - .35);
			const bz = point.z + point.rz * side * (out - .35);
			dummy.position.set(bx, 3.12, bz);
			dummy.updateMatrix();
			bulbMesh.setMatrixAt(lampCount, dummy.matrix);
			if (lampCount < 24) {
				dummy.position.set(bx, .08, bz);
				dummy.rotation.set(-Math.PI / 2, 0, 0);
				dummy.updateMatrix();
				pools.setMatrixAt(lampCount, dummy.matrix);
			}
			if (streetLights.length < 2) {
				const lamp = new PointLight(0xffc57a, 0, 14, 2);
				lamp.position.set(bx, 3.12, bz);
				city.add(lamp);
				streetLights.push(lamp);
			}
			lampCount++;
		}
		poleMesh.count = lampCount;
		bulbMesh.count = lampCount;
		pools.count = Math.min(lampCount, 24);
		poleMesh.instanceMatrix.needsUpdate = true;
		bulbMesh.instanceMatrix.needsUpdate = true;
		pools.instanceMatrix.needsUpdate = true;
		city.add(poleMesh, bulbMesh, pools);
		motes = [];
		for (let i = 0; i < 14; i++) {
			const mote = new Mesh(new SphereGeometry(.045, 4, 4), mat(0xefd2a4, 1));
			mote.visible = false;
			city.add(mote);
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
		poleL.position.set(gate.x - gate.rx * (ROAD_HALF - .4), 2.1, gate.z - gate.rz * (ROAD_HALF - .4));
		const poleR = poleL.clone();
		poleR.position.set(gate.x + gate.rx * (ROAD_HALF - .4), 2.1, gate.z + gate.rz * (ROAD_HALF - .4));
		const bar = solidBox(ROAD_HALF * 2.1, .16, .16, 0xf2c14e, .4, .35);
		bar.position.set(gate.x, 4.15, gate.z);
		bar.rotation.y = gate.yaw;
		city.add(banner, poleL, poleR, bar);
		const kinds = ["bump", "cat"];
		let hazardNo = 0;
		for (let s = 42; s < COURSE.length - 28; s += 70) {
			const kind = kinds[hazardNo % 2];
			hazardNo++;
			const point = sampleAt(s);
			const side = (hazardNo % 5 - 2) * ROAD_HALF * .22;
			const group = new Group();
			if (kind === "bump") {
				const stripe = new Mesh(new BoxGeometry(1.8, .14, .55), mat(0xf0c014, .55));
				stripe.position.y = .07;
				const band = new Mesh(new BoxGeometry(1.8, .16, .16), mat(1710618, .7));
				band.position.y = .1;
				group.add(stripe, band);
			} else {
				const fur = mat(0xd7a57a, .65);
				const body = new Mesh(new CapsuleGeometry(.11, .26, 3, 6), fur);
				body.rotation.z = Math.PI / 2;
				body.position.y = .16;
				const head = new Mesh(new SphereGeometry(.11, 8, 6), mat(0xf3c2a5, .6));
				head.position.set(.22, .22, 0);
				const tail = new Mesh(new CylinderGeometry(.02, .02, .26, 4), fur);
				tail.position.set(-.3, .24, 0);
				tail.rotation.z = .6;
				group.add(body, head, tail);
			}
			const x = point.x + point.rx * side;
			const z = point.z + point.rz * side;
			group.position.set(x, 0, z);
			group.rotation.y = point.yaw;
			city.add(group);
			hazards.push({
				kind,
				x,
				z,
				yaw: point.yaw,
				radius: kind === "cat" ? .42 : .85,
				side,
				s,
				mesh: group,
				hitCd: 0,
				flee: 0
			});
		}
		const foodBoard = (label, ink) => {
			const board = document.createElement("canvas");
			board.width = 256;
			board.height = 128;
			const ctx = board.getContext("2d");
			if (ctx) {
				ctx.fillStyle = ink;
				ctx.fillRect(0, 0, 256, 128);
				ctx.fillStyle = "#f7f1e6";
				ctx.textAlign = "center";
				ctx.direction = "rtl";
				ctx.font = "700 72px Cairo, Noto Naskh Arabic, sans-serif";
				ctx.fillText(label, 128, 88);
			}
			const map = new CanvasTexture(board);
			disposables.push(map);
			const material = new SpriteMaterial({
				map,
				transparent: true,
				depthWrite: false
			});
			disposables.push(material);
			return material;
		};
		const foulMat = foodBoard("فول", "#2f6b3a");
		const liverMat = foodBoard("كبدة", "#6b2430");
		const placeFood = (kind, cartS, sideSign) => {
			if (onServiceBay(cartS, COURSE.length)) return;
			const point = sampleAt(cartS);
			const side = sideSign * (ROAD_HALF - 1.2);
			const group = new Group();
			const body = kind === "liver" ? 7021616 : 3107642;
			const cart = new Mesh(new BoxGeometry(1.15, .78, 1.85), mat(body, .7));
			cart.position.y = .5;
			const pot = new Mesh(new CylinderGeometry(.32, .24, .38, 10), mat(kind === "liver" ? 2760984 : 0xc0392b, .48));
			pot.position.set(0, 1.05, .2);
			const lid = new Mesh(new CylinderGeometry(.34, .34, .06, 10), mat(kind === "liver" ? 0xc9845a : 0xe7c98a, .4, .4));
			lid.position.set(0, 1.26, .2);
			const canopy = new Mesh(new BoxGeometry(1.45, .08, 2.05), mat(kind === "liver" ? 9187119 : 0xe07a32, .55));
			canopy.position.y = 1.72;
			const pole = new Mesh(new CylinderGeometry(.04, .04, 1.15, 6), mat(1710618, .6));
			pole.position.set(.45, 1.15, -.7);
			const wheelL = new Mesh(new CylinderGeometry(.18, .18, .12, 8), mat(1710618, .7));
			wheelL.rotation.z = Math.PI / 2;
			wheelL.position.set(-.48, .18, .45);
			const wheelR = wheelL.clone();
			wheelR.position.z = -.55;
			const sign = new Sprite(kind === "liver" ? liverMat : foulMat);
			sign.position.set(0, 2.15, 0);
			sign.scale.set(2.2, 1.1, 1);
			group.add(cart, pot, lid, canopy, pole, wheelL, wheelR, sign);
			const x = point.x + point.rx * side;
			const z = point.z + point.rz * side;
			group.position.set(x, 0, z);
			group.rotation.y = point.yaw + sideSign * .15;
			city.add(group);
			hazards.push({
				kind,
				x,
				z,
				yaw: point.yaw,
				radius: .95,
				side,
				s: point.s,
				mesh: group,
				hitCd: 0,
				flee: 0
			});
		};
		for (let s = 30; s < COURSE.length - 18; s += 56) {
			placeFood("foul", s, -1);
			placeFood("liver", s + 24, 1);
		}
		mergeStatic(city, [...motes, ...hazards.filter((hazard) => hazard.kind !== "foul" && hazard.kind !== "liver").map((hazard) => hazard.mesh)]);
		cityOwned = disposables.splice(cityMark);
		applyAtmosphere();
	}
	buildCity();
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
	const traffic = [];
	let poacher = null;
	let poachIndex = 0;
	let poachCd = 0;
	let poacherHitCd = 0;
	const TRAFFIC_IDS = [
		"car-city",
		"car-taxi",
		"moto-work"
	];
	let showcase = null;
	function dropShowcase() {
		if (!showcase) return;
		const shared = new Set(mats.values());
		showcase.root.traverse((child) => {
			const mesh = child;
			if (!mesh.isMesh) return;
			if (!mesh.userData.keepGeometry) mesh.geometry?.dispose();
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
		const kit = variantById(variantId);
		if (!showcase || showcase.kind !== kit.family || showcase.who !== rider || showcase.variant !== kit.id) {
			dropShowcase();
			const built = buildVehicle(kit.family, rider, kit);
			scene.add(built.root);
			showcase = {
				root: built.root,
				wheels: built.wheels,
				kind: kit.family,
				who: rider,
				variant: kit.id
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
	function spawnActor(variant, who, x, z, cruise) {
		const built = buildVehicle(variant.family, who, variant);
		for (const wheel of built.wheels) mergeStatic(wheel.pivot, [], true);
		scene.add(built.root);
		return {
			kind: variant.family,
			radius: variant.stats.radius,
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
			stats: variant.stats,
			along: 0,
			done: false,
			hit: false,
			stuck: 0,
			hop: 0,
			name: "",
			persona: personaAt(0)
		};
	}
	function syncActor(actor, dt, steerVisual) {
		actor.root.position.set(actor.x, actor.hop, actor.z);
		actor.hop = Math.max(0, actor.hop - dt * 1.6);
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
	function say(text, hold = 1.35) {
		if (sayCd > 0) return;
		sayCd = 1.7;
		shout(text, hold);
		try {
			if (typeof speechSynthesis === "undefined") return;
			const voice = new SpeechSynthesisUtterance(text);
			voice.lang = "ar-EG";
			voice.rate = 1.05;
			speechSynthesis.cancel();
			speechSynthesis.speak(voice);
		} catch {}
	}
	function shout(text, hold = 1.35) {
		phrase.classList.remove("count", "talk");
		phrase.textContent = text ?? PHRASES[Math.floor(Math.random() * PHRASES.length)];
		phrase.classList.add("show");
		phraseTimer = hold;
	}
	function speakPassenger(text, voice, hold = 1.7, mood = "talk") {
		shout(text, hold);
		phrase.classList.add("talk");
		if (voice === "crate") {
			tone(mood === "mad" ? 140 : 220, .12, "square", .04);
			return;
		}
		try {
			if (typeof speechSynthesis === "undefined") return;
			const uttered = new SpeechSynthesisUtterance(text);
			uttered.lang = "ar-EG";
			const woman = voice === "woman";
			uttered.pitch = woman ? mood === "mad" ? 1.7 : 1.48 : mood === "mad" ? .62 : .76;
			uttered.rate = mood === "rush" || mood === "mad" ? 1.14 : woman ? 1.05 : .98;
			const voices = speechSynthesis.getVoices();
			const arabic = voices.filter((item) => /ar/i.test(item.lang));
			const pool = arabic.length ? arabic : voices;
			const picked = woman ? pool.find((item) => /female|woman|sara|salma|laila|zeina|hoda|amirah/i.test(item.name)) : pool.find((item) => /male|man|tarik|maged|hamed|shakir/i.test(`${item.name} ${item.voiceURI}`));
			if (picked) uttered.voice = picked;
			speechSynthesis.cancel();
			speechSynthesis.speak(uttered);
		} catch {}
	}
	let audioCtx = null;
	let engineOsc = null;
	let engineOsc2 = null;
	let engineFilter = null;
	let engineGain = null;
	let windGain = null;
	let skidGain = null;
	let crowdGain = null;
	let radioOsc = null;
	let radioGain = null;
	let radioBass = null;
	let radioBassGain = null;
	let radioAt = 0;
	let sayCd = 0;
	let nitro = 1;
	let boosting = false;
	let lastPlace = 8;
	let boostFlame = null;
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
			radioGain = audioCtx.createGain();
			radioGain.gain.value = 1e-4;
			radioOsc = audioCtx.createOscillator();
			radioOsc.type = "triangle";
			radioOsc.frequency.value = 294;
			radioOsc.connect(radioGain);
			radioGain.connect(audioCtx.destination);
			radioOsc.start();
			radioBass = audioCtx.createOscillator();
			radioBass.type = "sine";
			radioBass.frequency.value = 147;
			radioBassGain = audioCtx.createGain();
			radioBassGain.gain.value = 1e-4;
			radioBass.connect(radioBassGain);
			radioBassGain.connect(audioCtx.destination);
			radioBass.start();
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
		ensureAudio();
		if (!audioCtx) return;
		const kind = player?.kind ?? "tuktuk";
		if (kind === "bicycle") {
			tone(880, .12, "sine", .16);
			tone(1320, .18, "sine", .1);
		} else {
			const freq = kind === "car" ? 280 : kind === "moto" ? 520 : kind === "scooter" ? 460 : 370;
			tone(freq, .34, "square", .16);
			tone(freq * .5, .34, "sawtooth", .08);
		}
		crowdEnergy = Math.max(crowdEnergy, 1.15);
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
	const TUNES = [
		[
			262,
			311,
			349,
			392,
			466,
			392,
			349,
			311
		],
		[
			294,
			349,
			440,
			392,
			349,
			330,
			294,
			262
		],
		[
			247,
			294,
			311,
			370,
			349,
			311,
			294,
			247
		]
	];
	function playRadio() {
		if (!audioCtx || !radioOsc || !radioGain) return;
		if (phase !== "race" || playMode === "taxi") {
			radioGain.gain.value = 1e-4;
			if (radioBassGain) radioBassGain.gain.value = 1e-4;
			return;
		}
		const now = audioCtx.currentTime;
		if (now < radioAt) return;
		const tune = TUNES[Math.floor(raceTime / 7) % TUNES.length];
		const note = tune[Math.floor(radioAt * 2) % tune.length];
		radioOsc.frequency.setValueAtTime(note, now);
		if (radioBass && radioBassGain) {
			radioBass.frequency.setValueAtTime(note / 2, now);
			radioBassGain.gain.cancelScheduledValues(now);
			radioBassGain.gain.setValueAtTime(1e-4, now);
			radioBassGain.gain.linearRampToValueAtTime(.02, now + .05);
			radioBassGain.gain.exponentialRampToValueAtTime(1e-4, now + .46);
		}
		radioGain.gain.cancelScheduledValues(now);
		radioGain.gain.setValueAtTime(1e-4, now);
		radioGain.gain.linearRampToValueAtTime(.028, now + .04);
		radioGain.gain.exponentialRampToValueAtTime(1e-4, now + .42);
		radioAt = now + .5;
	}
	function returnToMenu() {
		phase = "menu";
		pauseSheet.classList.add("is-hidden");
		sheet.classList.add("is-hidden");
		hud.classList.add("is-hidden");
		hud.classList.remove("is-taxi");
		touch.classList.add("is-hidden");
		gearBox.classList.add("is-hidden");
		menu.classList.remove("is-hidden");
		if (location.protocol !== "file:") downloadChip.classList.remove("is-hidden");
		hideTaxi();
		if (player) player.speed = 0;
		if (radioGain) radioGain.gain.value = 1e-4;
		showBest();
	}
	let pausedFrom = "race";
	function togglePause() {
		if (phase === "paused") {
			phase = pausedFrom;
			pauseSheet.classList.add("is-hidden");
			return;
		}
		if (phase !== "race" && phase !== "grid") return;
		pausedFrom = phase;
		phase = "paused";
		pauseSheet.classList.remove("is-hidden");
		if (radioGain) radioGain.gain.value = 1e-4;
		if (engineGain) engineGain.gain.value = 1e-4;
		if (windGain) windGain.gain.value = 1e-4;
		if (skidGain) skidGain.gain.value = 1e-4;
	}
	function bestKey() {
		return bestStorageKey(trackId, laps, variantId);
	}
	function readBest() {
		try {
			const n = Number(localStorage.getItem(bestKey()));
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
	function releaseRoot(root) {
		const shared = new Set(mats.values());
		root.traverse((child) => {
			const mesh = child;
			if (!mesh.isMesh) return;
			if (!mesh.userData.keepGeometry) mesh.geometry?.dispose();
			const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
			for (const material of list) {
				if (!material || shared.has(material)) continue;
				material.dispose();
			}
		});
		scene.remove(root);
	}
	function clearActors() {
		parkPassenger();
		if (player) releaseRoot(player.root);
		for (const rival of rivals) releaseRoot(rival.root);
		rivals.length = 0;
		player = null;
		clearTraffic();
		clearPoacher();
	}
	function clearTraffic() {
		for (const car of traffic) releaseRoot(car.root);
		traffic.length = 0;
	}
	function clearPoacher() {
		if (!poacher) return;
		releaseRoot(poacher.root);
		poacher = null;
	}
	function paintSign(index, offer) {
		const stand = stands[index];
		if (!stand) return;
		const ctx = stand.board.getContext("2d");
		if (!ctx) return;
		const fare = offer.haul ? cargoFare(offer.meters) : baseFare(offer.meters);
		stand.label = `${offer.name} ${offer.meters}م ${fare}ج ${perkMark(offer.perk)}`;
		ctx.clearRect(0, 0, 512, 256);
		ctx.fillStyle = "rgba(18,16,14,0.92)";
		ctx.fillRect(8, 8, 496, 240);
		ctx.strokeStyle = "#f2c14e";
		ctx.lineWidth = 10;
		ctx.strokeRect(8, 8, 496, 240);
		ctx.fillStyle = "#f2c14e";
		ctx.textAlign = "center";
		ctx.direction = "rtl";
		ctx.font = "700 78px Cairo, Noto Naskh Arabic, sans-serif";
		ctx.fillText(offer.name, 230, 108);
		ctx.fillStyle = "#f7f1e6";
		ctx.font = "700 52px Cairo, Noto Naskh Arabic, sans-serif";
		ctx.fillText(`${offer.meters} م   ${fare} ج`, 230, 190);
		ctx.fillStyle = "#" + offer.color.toString(16).padStart(6, "0");
		ctx.beginPath();
		ctx.arc(430, 78, 46, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#12100e";
		ctx.font = "700 54px Cairo, sans-serif";
		ctx.fillText(perkMark(offer.perk), 430, 96);
		stand.signMap.needsUpdate = true;
	}
	function tintGroup(group, hex) {
		group.traverse((obj) => {
			const mesh = obj;
			const material = mesh.material;
			if (mesh.isMesh && material && !Array.isArray(material) && material.color) material.color.setHex(hex);
		});
	}
	function makeBeacon() {
		const group = new Group();
		const ring = new Mesh(new RingGeometry(.9, 1.25, 22), new MeshBasicMaterial({
			color: 0xf2c14e,
			side: 2,
			depthWrite: false
		}));
		ring.rotation.x = -Math.PI / 2;
		ring.position.y = .1;
		const pole = new Mesh(new CylinderGeometry(.08, .08, 3.6, 6), new MeshBasicMaterial({
			color: 0xf2c14e,
			transparent: true,
			opacity: .9
		}));
		pole.position.y = 1.9;
		group.add(ring, pole);
		group.visible = false;
		scene.add(group);
		return group;
	}
	const pickPad = makeBeacon();
	const dropPad = makeBeacon();
	const shopPad = makeBeacon();
	const gasPad = makeBeacon();
	const taxiArrow = new Mesh(new ConeGeometry(.26, .95, 4), new MeshBasicMaterial({ color: 0xf2c14e }));
	taxiArrow.visible = false;
	scene.add(taxiArrow);
	const hungerBoard = document.createElement("canvas");
	hungerBoard.width = 256;
	hungerBoard.height = 128;
	const hungerCtx = hungerBoard.getContext("2d");
	if (hungerCtx) {
		hungerCtx.fillStyle = "#f2c14e";
		hungerCtx.fillRect(0, 0, 256, 128);
		hungerCtx.fillStyle = "#12100e";
		hungerCtx.textAlign = "center";
		hungerCtx.direction = "rtl";
		hungerCtx.font = "800 78px Cairo, Noto Naskh Arabic, sans-serif";
		hungerCtx.fillText("جعان", 128, 90);
	}
	const hungerMap = new CanvasTexture(hungerBoard);
	disposables.push(hungerMap);
	const hungerSign = new Sprite(new SpriteMaterial({
		map: hungerMap,
		transparent: true,
		depthWrite: false
	}));
	hungerSign.scale.set(2.1, 1.05, 1);
	hungerSign.visible = false;
	scene.add(hungerSign);
	const customer = new Group();
	const customerBody = new Mesh(new CapsuleGeometry(.18, .42, 4, 8), new MeshStandardMaterial({
		color: 0xf2c14e,
		roughness: .6
	}));
	customerBody.position.y = .72;
	const customerHead = new Mesh(new SphereGeometry(.16, 10, 8), new MeshStandardMaterial({
		color: 0xf3c2a5,
		roughness: .55
	}));
	customerHead.position.y = 1.28;
	const customerArm = new Mesh(new CapsuleGeometry(.05, .28, 3, 4), customerBody.material);
	customerArm.position.set(.24, .95, 0);
	const customerHair = new Mesh(new SphereGeometry(.15, 10, 8), new MeshStandardMaterial({
		color: 1708557,
		roughness: .85
	}));
	customerHair.position.set(0, 1.38, .02);
	const customerSkirt = new Mesh(new CylinderGeometry(.2, .26, .32, 8), new MeshStandardMaterial({
		color: 0xc23b5a,
		roughness: .7
	}));
	customerSkirt.position.y = .46;
	customerSkirt.visible = false;
	const customerCrate = new Mesh(new BoxGeometry(.62, .46, .62), mat(0xc9845a, .7).clone());
	customerCrate.position.y = .36;
	customerCrate.visible = false;
	customer.add(customerBody, customerHead, customerArm, customerHair, customerSkirt, customerCrate);
	customer.visible = false;
	scene.add(customer);
	let passenger = null;
	let alightNext = "offers";
	const passengerFrom = new Vector3();
	const passengerDoor = new Vector3();
	function parkPassenger() {
		if (customer.parent && customer.parent !== scene) scene.attach(customer);
		customer.visible = false;
		customer.scale.setScalar(1);
		passenger = null;
	}
	function seatLocal(out) {
		const kind = player?.kind;
		if (passenger?.voice === "crate") out.set(0, .78, .55);
		else if (kind === "car") out.set(.42, .72, .22);
		else if (kind === "bicycle" || kind === "scooter") out.set(.22, .78, .36);
		else out.set(.46, 1.05, .42);
		return out;
	}
	function dressPassenger(offer) {
		const voice = riderVoice(offer.name, !!offer.haul);
		const woman = voice === "woman";
		const person = voice !== "crate";
		customerBody.visible = person;
		customerHead.visible = person;
		customerArm.visible = person;
		customerHair.visible = person;
		customerSkirt.visible = woman;
		customerCrate.visible = !person;
		if (person) {
			customerBody.material.color.setHex(offer.color);
			customerHair.scale.set(1, woman ? .9 : .42, woman ? 1.05 : .8);
			customerHair.position.y = woman ? 1.36 : 1.44;
			if (woman) customerSkirt.material.color.setHex(offer.color);
		} else customerCrate.material.color.setHex(offer.color);
		return voice;
	}
	function updatePassenger(dt) {
		if (!passenger || !player) return;
		if (passenger.phase === "board") {
			passenger.t += dt / 1.15;
			const u = Math.min(1, passenger.t);
			seatLocal(passengerDoor);
			player.visual.localToWorld(passengerDoor);
			customer.position.lerpVectors(passengerFrom, passengerDoor, u);
			customer.position.y += Math.sin(u * Math.PI) * .55;
			customer.rotation.y = player.yaw + Math.sin(u * 8) * .25;
			customer.scale.setScalar(1.08 + -.28 * u);
			customerArm.rotation.z = Math.sin(raceTime * 14) * .95;
			customerArm.rotation.x = -.4;
			if (u < 1) return;
			player.visual.attach(customer);
			customer.position.copy(seatLocal(passengerDoor));
			customer.rotation.set(0, 0, 0);
			customer.scale.setScalar(.8);
			passenger.phase = "sit";
			passenger.t = 0;
			return;
		}
		if (passenger.phase === "sit") {
			const seat = seatLocal(passengerDoor);
			const bob = Math.sin(raceTime * 8) * .025 * Math.min(1, Math.abs(player.speed) / 5);
			customer.position.set(seat.x, seat.y + bob, seat.z);
			customer.rotation.set(0, 0, 0);
			customer.scale.setScalar(.8);
			const nagging = !!active && tripShouldNag(fareAge, active.clock);
			customerArm.rotation.x = nagging ? -1.05 : -.25;
			customerArm.rotation.z = nagging ? .2 + Math.sin(raceTime * 12) * .75 : .35;
			customerHead.rotation.y = nagging ? Math.sin(raceTime * 7) * .45 : Math.sin(raceTime * 2) * .08;
			return;
		}
		passenger.t += dt / 1.25;
		const u = Math.min(1, passenger.t);
		const curb = nearestCourse(player.x, player.z, player.along);
		const side = curb.side >= 0 ? 2.35 : -2.35;
		passengerDoor.set(curb.x + curb.rx * side, 0, curb.z + curb.rz * side);
		customer.position.lerpVectors(passengerFrom, passengerDoor, u);
		customer.position.y += Math.sin(u * Math.PI) * .28;
		customer.rotation.y = Math.atan2(passengerDoor.x - passengerFrom.x, passengerDoor.z - passengerFrom.z);
		customer.scale.setScalar(.8 + .28 * u);
		customerArm.rotation.z = passenger.voice === "woman" ? Math.sin(u * 10) * .4 : Math.sin(raceTime * 16) * .8;
	}
	function makeStand() {
		const pad = makeBeacon();
		const group = new Group();
		const body = new Mesh(new CapsuleGeometry(.18, .42, 4, 8), new MeshStandardMaterial({
			color: 0xf2c14e,
			roughness: .6
		}));
		body.position.y = .72;
		const head = new Mesh(new SphereGeometry(.16, 10, 8), new MeshStandardMaterial({
			color: 0xf3c2a5,
			roughness: .55
		}));
		head.position.y = 1.28;
		const arm = new Mesh(new CapsuleGeometry(.05, .28, 3, 4), body.material);
		arm.position.set(.24, .95, 0);
		const crateMat = mat(0xc9845a, .7).clone();
		disposables.push(crateMat);
		const crate = new Mesh(new BoxGeometry(.74, .52, .74), crateMat);
		crate.position.y = .4;
		crate.visible = false;
		const board = document.createElement("canvas");
		board.width = 512;
		board.height = 256;
		const signMap = new CanvasTexture(board);
		const sign = new Sprite(new SpriteMaterial({
			map: signMap,
			transparent: true,
			depthWrite: false
		}));
		sign.position.set(0, 2.5, 0);
		sign.scale.set(3.2, 1.6, 1);
		group.add(body, head, arm, crate, sign);
		group.visible = false;
		scene.add(group);
		return {
			pad,
			group,
			body,
			head,
			arm,
			crate,
			board,
			signMap,
			sign,
			label: ""
		};
	}
	const stands = Array.from({ length: 10 }, () => makeStand());
	const arrowDir = new Vector3();
	const arrowUp = new Vector3(0, 1, 0);
	const gasAim = new Vector3();
	function hideTaxi() {
		taxiArrow.visible = false;
		hungerSign.visible = false;
		pickPad.visible = false;
		dropPad.visible = false;
		shopPad.visible = false;
		gasPad.visible = false;
		parkPassenger();
		for (const stand of stands) {
			stand.pad.visible = false;
			stand.group.visible = false;
		}
		fareChip.classList.add("is-hidden");
		taxiBars.classList.add("is-hidden");
		pitCard.classList.add("is-hidden");
		clearStations();
	}
	function saveRig() {
		try {
			localStorage.setItem("hara-fuel", String(Math.round(fuel)));
			localStorage.setItem("hara-body", String(Math.round(condition)));
			localStorage.setItem("hara-wallet", String(wallet));
			localStorage.setItem("hara-earned", String(earned));
		} catch {}
	}
	function scratch(amount) {
		if (playMode !== "taxi") return;
		condition = Math.max(0, condition - amount);
		if (taxiStep === "drop" || taxiStep === "choose") {
			tripHits += 1;
			combo = breakCombo();
		}
	}
	function parkFare(group, s, side) {
		const point = sampleAt(s);
		group.position.set(point.x + point.rx * side, 0, point.z + point.rz * side);
		group.rotation.y = point.yaw;
	}
	function showOffers() {
		pickPad.visible = false;
		dropPad.visible = false;
		parkPassenger();
		taxiArrow.visible = false;
		const side = Math.min(ROAD_HALF - .8, 2.2);
		lives.forEach((offer, index) => {
			const stand = stands[index];
			if (!stand) return;
			stand.body.material.color.setHex(offer.color);
			tintGroup(stand.pad, offer.color);
			const sideSign = index % 2 === 0 ? 1 : -1;
			parkFare(stand.pad, offer.pickS, sideSign * side);
			parkFare(stand.group, offer.pickS, sideSign * side);
			offer.side = sideSign * side;
			const haul = !!offer.haul;
			stand.body.visible = !haul;
			stand.head.visible = !haul;
			stand.arm.visible = !haul;
			stand.crate.visible = haul;
			if (haul) stand.crate.material.color.setHex(offer.color);
			paintSign(index, offer);
			stand.pad.visible = true;
			stand.group.visible = true;
		});
		for (let index = lives.length; index < stands.length; index++) {
			const stand = stands[index];
			if (!stand) continue;
			stand.pad.visible = false;
			stand.group.visible = false;
			stand.label = "";
		}
		fareWho.textContent = "اختار زبون";
		fareWhere.textContent = `${lives.length} زباين على الطريق`;
		fareChip.classList.remove("is-hidden");
		farePop = 1.5;
	}
	function board(offer) {
		active = offer;
		taxiStep = "drop";
		tripHits = 0;
		tripDrifts = 0;
		tripHorned = false;
		fareAge = 0;
		taxiClock = offer.clock;
		const from = stands[lives.indexOf(offer)]?.group.position.clone() ?? player?.root.position.clone() ?? new Vector3();
		for (const stand of stands) {
			stand.pad.visible = false;
			stand.group.visible = false;
		}
		tintGroup(dropPad, offer.color);
		taxiArrow.material.color.setHex(offer.color);
		parkFare(dropPad, offer.pickS + offer.meters, -offer.side);
		dropPad.visible = true;
		taxiArrow.visible = true;
		fareWho.textContent = offer.name;
		fareWhere.textContent = offer.ask;
		fareChip.classList.remove("is-hidden");
		farePop = 2.2;
		const voice = dressPassenger(offer);
		const late = pickupIsLate(shiftElapsed - offer.born, offer.passed);
		if (customer.parent && customer.parent !== scene) scene.attach(customer);
		customer.visible = true;
		customer.position.copy(from);
		customer.scale.setScalar(1.08);
		customer.rotation.y = player?.yaw ?? 0;
		passengerFrom.copy(from);
		passenger = {
			phase: "board",
			t: 0,
			voice,
			nag: 2.8,
			nagN: 0
		};
		speakPassenger(boardLine(voice, late, offerSeed + Math.round(shiftElapsed)), voice, 1.9, late ? "mad" : "glad");
	}
	function payAndLeave(forcedLate) {
		if (!active || !player || taxiStep === "alight") return;
		const offer = active;
		const late = forcedLate || tripIsLate(fareAge, offer.clock);
		const voice = passenger?.voice ?? riderVoice(offer.name, !!offer.haul);
		const line = dropLine(voice, {
			late,
			hits: tripHits,
			horned: tripHorned,
			drifts: tripDrifts
		}, offerSeed + taxiDrops);
		if (tripHits === 0 && !late) combo = bumpCombo(combo);
		else if (late || tripHits > 0) combo = breakCombo();
		bestCombo = Math.max(bestCombo, combo);
		const pay = settleFare(offer, {
			seconds: fareAge,
			hits: tripHits,
			drifts: tripDrifts,
			horned: tripHorned
		}, combo);
		const before = earned;
		earned += pay;
		wallet += pay;
		taxiMoney += pay;
		taxiDrops += 1;
		shiftLeft = grantShift(shiftLeft, shiftElapsed, !late && isFastDrop(fareAge, offer.clock));
		saveRig();
		tone(late ? 196 : 880, .1, "square", .05);
		tone(late ? 146 : 1174, .18, "triangle", .04);
		comboEl.textContent = `x${combo}`;
		let extra = "";
		if (crossedStage(before, earned)) {
			const reward = stageReward(stageFor(before).level);
			wallet += reward;
			saveRig();
			extra = ` · جائزة ${reward}`;
		}
		alightNext = taxiDrops >= 10 ? "done" : extra ? "shop" : "offers";
		fareWho.textContent = offer.name;
		fareWhere.textContent = `+${pay} ج${extra}`;
		fareChip.classList.remove("is-hidden");
		farePop = 2.6;
		speakPassenger(line, voice, 2.3, late ? "mad" : "glad");
		if (!passenger) dressPassenger(offer);
		if (customer.parent !== scene) scene.attach(customer);
		customer.visible = true;
		passengerFrom.copy(customer.position);
		passenger = {
			phase: "exit",
			t: 0,
			voice,
			nag: 0,
			nagN: 0
		};
		active = null;
		taxiStep = "alight";
	}
	let pitPads = [];
	let pitRoot = null;
	const servicePoint = new Vector3();
	let serviceS = 0;
	let pitLatch = "";
	let fuelWarned = false;
	const pitSignMats = /* @__PURE__ */ new Map();
	function pitSign(text, ink) {
		let material = pitSignMats.get(text);
		if (!material) {
			const board = document.createElement("canvas");
			board.width = 256;
			board.height = 128;
			const ctx = board.getContext("2d");
			if (ctx) {
				ctx.fillStyle = "#12100e";
				ctx.fillRect(0, 0, 256, 128);
				ctx.fillStyle = ink;
				ctx.textAlign = "center";
				ctx.direction = "rtl";
				ctx.font = "700 64px Cairo, Noto Naskh Arabic, sans-serif";
				ctx.fillText(text, 128, 84);
			}
			const map = new CanvasTexture(board);
			disposables.push(map);
			material = new SpriteMaterial({
				map,
				transparent: true,
				depthWrite: false
			});
			disposables.push(material);
			pitSignMats.set(text, material);
		}
		const sprite = new Sprite(material);
		sprite.scale.set(2.6, 1.3, 1);
		return sprite;
	}
	const pitRings = /* @__PURE__ */ new Map();
	function pitRing(color) {
		let material = pitRings.get(color);
		if (!material) {
			material = new MeshBasicMaterial({
				color,
				side: 2,
				depthWrite: false
			});
			disposables.push(material);
			pitRings.set(color, material);
		}
		return material;
	}
	function clearStations() {
		if (pitRoot) {
			scene.remove(pitRoot);
			pitRoot.traverse((obj) => {
				const mesh = obj;
				if (mesh.isMesh) mesh.geometry?.dispose();
			});
			pitRoot = null;
		}
		pitPads = [];
		pitLatch = "";
	}
	function buildStations() {
		clearStations();
		if (playMode !== "taxi") return;
		pitRoot = new Group();
		scene.add(pitRoot);
		const bays = [
			{
				kind: "gas",
				title: "بنزينة",
				color: 3107642,
				ink: "#b7e3c0",
				at: BAY_OFFSETS[0]
			},
			{
				kind: "market",
				title: "سوبر",
				color: 1920649,
				ink: "#f2c14e",
				at: BAY_OFFSETS[1]
			},
			{
				kind: "fix",
				title: "صيانة",
				color: 0xc45512,
				ink: "#f7f1e6",
				at: BAY_OFFSETS[2]
			}
		];
		for (const mark of stationMarks(COURSE.length)) for (const bay of bays) {
			const point = sampleAt(mark + bay.at);
			const padSide = Math.max(1.6, ROAD_HALF - 2.05);
			const shedSide = ROAD_HALF + 1.55;
			const group = new Group();
			const ox = point.rx * (shedSide - padSide);
			const oz = point.rz * (shedSide - padSide);
			const ring = new Mesh(new RingGeometry(1.05, 1.55, 24), pitRing(bay.color));
			ring.rotation.x = -Math.PI / 2;
			ring.position.y = .08;
			const slab = new Mesh(new BoxGeometry(4.4, .08, 3.4), mat(2762274, .9));
			slab.position.set(ox, .04, oz);
			group.add(ring, slab);
			if (bay.kind === "gas") {
				const pump = new Mesh(new BoxGeometry(.55, 1.35, .38), mat(0xf4f6f8, .35, .4));
				pump.position.set(ox, .75, oz - .2);
				const screen = new Mesh(new BoxGeometry(.36, .28, .04), mat(1455391, .3));
				screen.position.set(ox, 1.15, oz + .02);
				const hose = new Mesh(new TorusGeometry(.22, .03, 6, 10, Math.PI), mat(1710618, .6));
				hose.position.set(ox + .34, .7, oz);
				for (const px of [-1.5, 1.5]) for (const pz of [-1.15, 1.15]) {
					const post = new Mesh(new CylinderGeometry(.06, .06, 2.5, 6), mat(0xf2c14e, .4, .35));
					post.position.set(ox + px, 1.25, oz + pz);
					group.add(post);
				}
				const canopy = new Mesh(new BoxGeometry(3.8, .12, 3.2), mat(2059066, .45));
				canopy.position.set(ox, 2.55, oz);
				const stripe = new Mesh(new BoxGeometry(3.8, .08, .35), mat(0xf2c14e, .4));
				stripe.position.set(ox, 2.46, oz);
				const totem = new Mesh(new BoxGeometry(.18, 2.3, .9), mat(0xf2c14e, .4));
				totem.position.set(ox + 1.7, 1.15, oz);
				const barrel = new Mesh(new CylinderGeometry(.22, .22, .55, 8), mat(1920649, .5));
				barrel.position.set(ox - 1.3, .32, oz + .8);
				group.add(pump, screen, hose, canopy, stripe, totem, barrel);
			} else if (bay.kind === "market") {
				const shop = new Mesh(new BoxGeometry(3.3, 2.15, 2.4), mat(0xf4efe4, .8));
				shop.position.set(ox, 1.1, oz);
				const glass = new Mesh(new BoxGeometry(2.2, 1.15, .08), mat(0x9fd4e8, .15, .35));
				glass.position.set(ox, 1.15, oz + 1.22);
				const awningA = new Mesh(new BoxGeometry(.55, .08, 1.3), mat(0xf2c14e, .5));
				const awningB = new Mesh(new BoxGeometry(.55, .08, 1.3), mat(0xc0392b, .5));
				awningA.position.set(ox - .7, 2.15, oz + 1.35);
				awningB.position.set(ox + .15, 2.15, oz + 1.35);
				const awningC = awningA.clone();
				awningC.position.x = ox + 1;
				const crate = new Mesh(new BoxGeometry(.7, .4, .55), mat(0xc45512, .7));
				crate.position.set(ox - 1.15, .28, oz + 1.35);
				const tomatoes = new Mesh(new SphereGeometry(.12, 8, 6), mat(0xc0392b, .45));
				tomatoes.position.set(ox - 1.15, .55, oz + 1.35);
				const bread = new Mesh(new BoxGeometry(.55, .28, .4), mat(0xe7c98a, .7));
				bread.position.set(ox + 1.15, .22, oz + 1.2);
				const cooler = new Mesh(new BoxGeometry(.7, .85, .55), mat(0xd8e8ef, .3, .3));
				cooler.position.set(ox + .4, .48, oz + .3);
				group.add(shop, glass, awningA, awningB, awningC, crate, tomatoes, bread, cooler);
			} else {
				const bayBox = new Mesh(new BoxGeometry(3.4, 2.3, 2.6), mat(3814444, .75));
				bayBox.position.set(ox, 1.15, oz);
				const opening = new Mesh(new BoxGeometry(2.1, 1.5, .08), mat(1315086, .9));
				opening.position.set(ox, .9, oz + 1.28);
				const liftL = new Mesh(new BoxGeometry(.12, 1.7, .12), mat(0xf2c14e, .4, .45));
				const liftR = liftL.clone();
				liftL.position.set(ox - .7, .9, oz + .7);
				liftR.position.set(ox + .7, .9, oz + .7);
				const beam = new Mesh(new BoxGeometry(1.7, .1, .14), mat(0xf2c14e, .4, .45));
				beam.position.set(ox, 1.7, oz + .7);
				const tire = new Mesh(new TorusGeometry(.28, .09, 8, 14), mat(1710618, .7));
				tire.position.set(ox - 1.35, .32, oz + 1.1);
				const tire2 = tire.clone();
				tire2.position.y = .78;
				const cabinet = new Mesh(new BoxGeometry(.55, .9, .4), mat(0xc45512, .55));
				cabinet.position.set(ox + 1.35, .5, oz + .4);
				const lamp = new Mesh(new SphereGeometry(.08, 8, 6), mat(0xffe1a8, .3));
				lamp.position.set(ox, 2.15, oz + .4);
				group.add(bayBox, opening, liftL, liftR, beam, tire, tire2, cabinet, lamp);
			}
			const sign = pitSign(bay.title, bay.ink);
			sign.position.set(ox, 3.35, oz);
			group.add(sign);
			group.position.set(point.x + point.rx * padSide, 0, point.z + point.rz * padSide);
			pitRoot.add(group);
			pitPads.push({
				kind: bay.kind,
				s: mark + bay.at,
				x: group.position.x,
				z: group.position.z
			});
		}
		mergeStatic(pitRoot);
	}
	function closestPit(kind) {
		if (!player) return null;
		let best = null;
		for (const pad of pitPads) {
			if (kind && pad.kind !== kind) continue;
			const gap = Math.hypot(player.x - pad.x, player.z - pad.z);
			if (!best || gap < best.gap) best = {
				pad,
				gap
			};
		}
		return best;
	}
	function fillTank() {
		if (fuel >= 98) {
			shout("التانك مليان", .6);
			return;
		}
		const cost = fuelCost(fuel);
		const paid = Math.min(wallet, cost);
		if (paid <= 0) {
			shout("مفيش فلوس للبنزين", .7);
			return;
		}
		wallet -= paid;
		fuel = paid >= cost ? 100 : Math.min(100, fuel + 40);
		saveRig();
		shout(paid >= cost ? `فولّيت بـ ${paid} جنيه` : `دفعت ${paid} جنيه`, .75);
	}
	function fixBody() {
		if (condition >= 98) {
			shout("العربية سليمة يا معلم", .6);
			return;
		}
		const cost = repairCost(condition);
		const paid = Math.min(wallet, cost);
		if (paid <= 0) {
			shout("مفيش فلوس للصيانة", .7);
			return;
		}
		wallet -= paid;
		condition = paid >= cost ? 100 : Math.min(100, condition + 35);
		saveRig();
		shout(job === "car" ? "العربية اتصلحت" : job === "cargo" ? "التروسيكل اتصلح" : "التوك اتصلح", .75);
	}
	function buySupply(id) {
		const next = quoteSupply({
			wallet,
			shiftLeft,
			shiftElapsed,
			fuel,
			condition
		}, id);
		if (!next.ok) {
			shout(next.shout || `فاضل ${next.need} جنيه`, .7);
			return;
		}
		wallet = next.wallet;
		shiftLeft = next.shiftLeft;
		fuel = next.fuel;
		condition = next.condition;
		saveRig();
		shout(next.shout, .7);
	}
	function shoulderBay(kind) {
		if (!player) return null;
		const len = Math.max(1, COURSE.length);
		const me = nearestCourse(player.x, player.z, player.along);
		let best = null;
		for (const pad of pitPads) {
			if (pad.kind !== kind) continue;
			const along = Math.abs(loopGap(player.along, pad.s, len));
			if (!best || along < best.along) best = {
				pad,
				along
			};
		}
		if (!best) return null;
		return {
			...best,
			onShoulder: me.side > Math.max(.9, ROAD_HALF - 2.7)
		};
	}
	function enteredBay(bay) {
		if (!bay || !player) return false;
		if (Math.abs(player.speed) > 7.5 || bay.along > 7) return false;
		return bay.onShoulder || bay.along < 4.5;
	}
	function resumeShift() {
		if (taxiStep === "drop" && active) {
			dropPad.visible = true;
			taxiArrow.visible = true;
			return;
		}
		if (lives.length) {
			taxiStep = "choose";
			showOffers();
			return;
		}
		rollOffers();
	}
	function serviceDriveIn() {
		if (!player) return;
		const market = closestPit("market");
		const gas = shoulderBay("gas");
		const fix = shoulderBay("fix");
		const nearMarket = !!market && market.gap < 8;
		const nearGas = !!gas && gas.along < 12;
		pitCard.classList.toggle("is-hidden", !(nearMarket || nearGas));
		fillBtn?.classList.toggle("is-hidden", !nearGas);
		for (const button of supplyBtns) button.classList.toggle("is-hidden", !nearMarket);
		if (gas && gas.along > 12 && pitLatch.startsWith("gas@")) pitLatch = "";
		if (fix && fix.along > 12 && pitLatch.startsWith("fix@")) pitLatch = "";
		if (enteredBay(gas) && fuel < 92) {
			const key = `gas@${gas.pad.s}`;
			if (pitLatch !== key) {
				pitLatch = key;
				fillTank();
				if (taxiStep === "gas" || taxiStep === "shop") resumeShift();
			}
		} else if (enteredBay(fix)) {
			const key = `fix@${fix.pad.s}`;
			if (pitLatch !== key) {
				pitLatch = key;
				fixBody();
				if ((taxiStep === "shop" || taxiStep === "gas") && fuel < 30) showService("gas");
				else if (taxiStep === "shop" || taxiStep === "gas") resumeShift();
			}
		}
	}
	function pumpHere() {
		const gas = shoulderBay("gas");
		if (!player || !gas || gas.along > 12) {
			shout("قرب من البنزينة", .7);
			return;
		}
		player.speed *= .15;
		pitLatch = `gas@${gas.pad.s}`;
		fillTank();
		if (taxiStep === "gas" || taxiStep === "shop") resumeShift();
	}
	function showService(kind) {
		taxiStep = kind;
		const want = kind === "shop" ? "fix" : "gas";
		const bays = pitPads.filter((pad) => pad.kind === want);
		const next = bays[nextBay(player?.along ?? 0, bays.map((pad) => pad.s), COURSE.length)];
		if (next) {
			servicePoint.set(next.x, 0, next.z);
			serviceS = next.s;
		} else if (player) servicePoint.set(player.x, 0, player.z);
		pickPad.visible = false;
		dropPad.visible = false;
		parkPassenger();
		for (const stand of stands) {
			stand.pad.visible = false;
			stand.group.visible = false;
		}
		const color = kind === "shop" ? 0xc45512 : 3107642;
		taxiArrow.material.color.setHex(color);
		taxiArrow.visible = true;
		fareWho.textContent = kind === "shop" ? "مركز الصيانة" : "البنزينة";
		fareWhere.textContent = kind === "shop" ? `صيّن · ${repairCost(condition)} جنيه` : `فولّي · ${fuelCost(fuel)} جنيه`;
		fareChip.classList.remove("is-hidden");
		farePop = 1.2;
	}
	function openPit(force) {
		if (!pitPads.length) buildStations();
		if (force || condition < 42) {
			showService("shop");
			return;
		}
		if (fuel < 24) shout("ادخل البنزينة وكمل الوردية", .9);
		rollOffers();
	}
	function rollOffers() {
		offerSeed += 1;
		const dealt = job === "cargo" ? dealCargo(offerSeed) : dealOffers(offerSeed);
		const base = player?.along ?? 10;
		const len = Math.max(1, COURSE.length);
		lives = dealt.map((offer, index) => {
			let pickS = base + 18 + index * 14;
			let guard = 0;
			while (onServiceBay((pickS % len + len) % len, len) && guard < 6) {
				pickS += 7;
				guard += 1;
			}
			return {
				...offer,
				pickS,
				side: index % 2 === 0 ? 1 : -1,
				born: shiftElapsed,
				passed: false
			};
		});
		poachIndex = farthestIndex(lives.map((offer) => offer.pickS));
		poachCd = 1.6;
		parkPoacherBehind();
		active = null;
		taxiStep = "choose";
		fareAge = 0;
		showOffers();
	}
	function ownedTuks() {
		try {
			const raw = localStorage.getItem("hara-tuks");
			const list = raw ? raw.split(",").filter(Boolean) : ["tuk-balad"];
			return list.includes("tuk-balad") ? list : ["tuk-balad", ...list];
		} catch {
			return ["tuk-balad"];
		}
	}
	function taxiKit() {
		if (job === "car") return variantById("car-taxi");
		if (job === "cargo") return variantById("moto-heavy");
		const current = variantById(variantId);
		return variantById(current.family === "tuktuk" && ownedTuks().includes(current.id) ? current.id : "tuk-balad");
	}
	function paintGarage() {
		const owned = ownedTuks();
		const html = TUK_LADDER.map((tuk) => {
			const have = owned.includes(tuk.id);
			const on = have && variantId === tuk.id ? " selected" : "";
			const note = have ? variantId === tuk.id ? "بتسوقه" : "معاك" : wallet >= tuk.price ? `${tuk.price} جنيه` : `محتاج ${tuk.price}`;
			return `<button type="button" class="choice${on}" data-tuk="${tuk.id}"><b>${tuk.name}</b><small>${note}</small></button>`;
		}).join("");
		const boxes = [menu.querySelector("#garage-list"), sheet.querySelector("#finish-garage")];
		for (const box of boxes) {
			if (!box) continue;
			box.innerHTML = html;
			box.querySelectorAll("[data-tuk]").forEach((button) => {
				button.addEventListener("click", () => buyTuk(button.dataset.tuk || ""));
			});
		}
	}
	function buyTuk(id) {
		const tuk = TUK_LADDER.find((item) => item.id === id);
		if (!tuk) return;
		const owned = ownedTuks();
		if (!owned.includes(tuk.id)) {
			if (wallet < tuk.price) {
				shout(`فاضل ${tuk.price - wallet} جنيه`, .8);
				return;
			}
			wallet -= tuk.price;
			try {
				localStorage.setItem("hara-wallet", String(wallet));
				localStorage.setItem("hara-tuks", [...owned, tuk.id].join(","));
			} catch {}
		}
		variantId = tuk.id;
		vehicle = "tuktuk";
		paintChoices();
		paintGarage();
	}
	function finishTaxi() {
		if (!player || finishedOnce) return;
		finishedOnce = true;
		phase = "done";
		hideTaxi();
		const stars = taxiDrops <= 0 ? 0 : shiftStars(taxiMoney, taxiDrops, bestCombo);
		const bestKeyName = `hara-taxi-best-${trackId}`;
		let best = 0;
		let bestNote = "";
		if (taxiDrops > 0) try {
			best = Number(localStorage.getItem(bestKeyName)) || 0;
			if (taxiMoney > best) {
				localStorage.setItem(bestKeyName, String(taxiMoney));
				bestNote = "رقم جديد. ";
			} else bestNote = `أحسن رقم ${best}. `;
		} catch {}
		finishPlace.textContent = `${starText(stars)}  الرصيد ${wallet} جنيه`;
		finishTime.textContent = `مكسب الوردية ${taxiMoney} جنيه. الرصيد التراكمي ${wallet} جنيه. ${bestNote}الزباين ${taxiDrops}/10. أعلى كومبو x${bestCombo}.`;
		const retry = sheet.querySelector("[data-act='retry']");
		if (retry) retry.textContent = "كمل وردية";
		sheet.classList.remove("is-hidden");
		touch.classList.add("is-hidden");
		gearBox.classList.add("is-hidden");
		paintGarage();
		sayCd = 0;
		shout("الوردية خلصت", .8);
		if (engineGain) engineGain.gain.value = 1e-4;
		finishCheer();
	}
	function continueShift() {
		if (playMode !== "taxi" || !player) {
			begin();
			return;
		}
		finishedOnce = false;
		phase = "race";
		taxiDrops = 0;
		taxiMoney = 0;
		combo = 1;
		bestCombo = 1;
		shiftLeft = 120;
		shiftElapsed = 0;
		hungerAt = 70;
		hungry = false;
		hungerNag = 0;
		mealLatch = "";
		hungerSign.visible = false;
		sheet.classList.add("is-hidden");
		touch.classList.remove("is-hidden");
		hud.classList.remove("is-hidden");
		hud.classList.add("is-taxi");
		taxiBars.classList.remove("is-hidden");
		rollOffers();
		shiftEl.textContent = `0/10`;
		shout("وردية جديدة · ١٠ زباين", 1.4);
	}
	function pointArrow(target, color) {
		if (!player) return;
		if (color != null) taxiArrow.material.color.setHex(color);
		arrowDir.set(target.x - player.x, 0, target.z - player.z);
		if (arrowDir.lengthSq() < .04) return;
		arrowDir.normalize();
		taxiArrow.visible = true;
		taxiArrow.position.set(player.x, 2.95 + Math.sin(raceTime * 6) * .12, player.z);
		taxiArrow.quaternion.setFromUnitVectors(arrowUp, arrowDir);
	}
	function ensureTraffic() {
		if (!player || playMode !== "taxi") return;
		const want = trafficForStage(stageFor(earned).level);
		while (traffic.length < want) {
			const kit = variantById(TRAFFIC_IDS[traffic.length % TRAFFIC_IDS.length]);
			const built = buildVehicle(kit.family, "boy", kit);
			for (const wheel of built.wheels) mergeStatic(wheel.pivot, [], true);
			mergeStatic(built.root, built.wheels.map((wheel) => wheel.pivot), true);
			scene.add(built.root);
			const lane = (traffic.length % 3 - 1) * Math.min(1.7, Math.max(.8, ROAD_HALF * .35));
			const along = player.along + 26 + traffic.length * 18;
			const point = sampleAt(along);
			built.root.position.set(point.x + point.rx * lane, 0, point.z + point.rz * lane);
			built.root.rotation.y = point.yaw;
			traffic.push({
				root: built.root,
				wheels: built.wheels,
				along,
				lane,
				home: lane,
				speed: 3.4 + traffic.length % 5 * 1.15,
				cruise: 3.4 + traffic.length % 5 * 1.15,
				halfLong: kit.family === "car" ? 1.55 : .9,
				halfWide: kit.family === "car" ? .72 : .36,
				closeCd: 0,
				hitCd: 0,
				brushed: false
			});
		}
	}
	function updateTraffic(dt) {
		if (!player || playMode !== "taxi") return;
		ensureTraffic();
		const me = player;
		const meLong = me.kind === "car" ? 1.55 : me.kind === "tuktuk" ? 1.05 : .9;
		const meWide = me.kind === "car" ? .72 : me.kind === "tuktuk" ? .58 : .4;
		for (const car of traffic) {
			car.closeCd = Math.max(0, car.closeCd - dt);
			car.hitCd = Math.max(0, car.hitCd - dt);
			const reachLong = car.halfLong + meLong;
			const reachWide = car.halfWide + meWide;
			const mySide = nearestCourse(me.x, me.z, me.along).side;
			let pace = car.cruise;
			let lane = car.home;
			for (const other of traffic) {
				if (other === car) continue;
				const ahead = other.along - car.along;
				if (ahead > 0 && ahead < 6 && Math.abs(other.lane - car.lane) < 1.2) pace = Math.min(pace, other.speed * .9);
			}
			const toMe = me.along - car.along;
			if (toMe > 0 && toMe < reachLong + 5 && Math.abs(mySide - car.lane) < reachWide + .2) {
				pace = Math.min(pace, Math.max(0, me.speed));
				lane = mySide > 0 ? mySide - reachWide - .6 : mySide + reachWide + .6;
			}
			const edge = ROAD_HALF - 1;
			car.lane += clamp(clamp(lane, -edge, edge) - car.lane, -1.4 * dt, 1.4 * dt);
			car.speed = MathUtils.damp(car.speed, pace, 4, dt);
			car.along += car.speed * dt;
			if (me.along - car.along > 28) {
				const front = traffic.reduce((far, other) => Math.max(far, other.along), me.along + 14);
				car.along = Math.min(front, me.along + 90) + 9 + Math.random() * 14;
				car.lane = car.home;
				car.speed = car.cruise;
				car.brushed = false;
			}
			const point = sampleAt(car.along);
			const x = point.x + point.rx * car.lane;
			const z = point.z + point.rz * car.lane;
			car.root.position.set(x, 0, z);
			car.root.rotation.y = point.yaw;
			for (const wheel of car.wheels) wheel.pivot.rotation.x += car.speed * dt / Math.max(.18, wheel.radius);
			const fx = -Math.sin(point.yaw);
			const fz = -Math.cos(point.yaw);
			const long = (me.x - x) * fx + (me.z - z) * fz;
			const side = (me.x - x) * point.rx + (me.z - z) * point.rz;
			const push = boxPush(long, side, reachLong, reachWide);
			if (push) {
				me.x += fx * push.along + point.rx * push.side;
				me.z += fz * push.along + point.rz * push.side;
				car.brushed = false;
				car.closeCd = 2.4;
				const closing = me.speed - car.speed;
				if (push.along < 0) me.speed = Math.min(me.speed, car.speed * .7);
				else if (push.side !== 0) me.speed *= 1 - Math.min(.5, 1.6 * dt);
				if (car.hitCd <= 0 && (closing > 1.2 || push.side !== 0)) {
					car.hitCd = 1.4;
					if (push.side !== 0) me.speed *= .82;
					scratch(6);
					shake = Math.max(shake, .32);
					thud();
					shout("خبطت العربية!", .7);
				}
				continue;
			}
			if (car.closeCd <= 0 && closePassPay(boxGap(long, side, reachLong, reachWide), me.speed) > 0 && Math.abs(long) < reachLong) car.brushed = true;
			if (car.brushed && long > reachLong + .4) {
				car.brushed = false;
				car.closeCd = 2.4;
				const pay = closePassPay(0, Math.max(me.speed, 9.1));
				wallet += pay;
				earned += pay;
				taxiMoney += pay;
				saveRig();
				shout("عدّيت بالشعرة!", .7);
			}
		}
	}
	function parkPoacherBehind() {
		if (!poacher || !player) return;
		const along = player.along - 14;
		const point = sampleAt(along);
		poacher.along = along;
		poacher.x = point.x + point.rx * poacher.baseX;
		poacher.z = point.z + point.rz * poacher.baseX;
		poacher.yaw = point.yaw;
		poacher.root.position.set(poacher.x, 0, poacher.z);
	}
	function ensurePoacher() {
		if (poacher || !player || playMode !== "taxi") return;
		const kit = job === "car" ? variantById("car-city") : job === "cargo" ? variantById("moto-work") : variantById("tuk-night");
		const along = player.along - 14;
		const side = Math.min(ROAD_HALF - 1.1, 1.5);
		const point = sampleAt(along);
		const pace = Math.max(6.4, taxiKit().stats.max * .9);
		poacher = spawnActor(kit, "boy", point.x + point.rx * side, point.z + point.rz * side, pace);
		poacher.along = along;
		poacher.yaw = point.yaw;
		poacher.speed = pace;
		poacher.baseX = side;
	}
	/** The rival tuk blocks the player like any other vehicle, but never shoves a player who is ahead of it. */
	function bumpPoacher(dt) {
		if (!poacher || !player) return;
		poacherHitCd = Math.max(0, poacherHitCd - dt);
		const me = player;
		const reachLong = (me.kind === "car" ? 1.55 : 1.05) + (poacher.kind === "car" ? 1.55 : 1.05);
		const reachWide = (me.kind === "car" ? .72 : .58) + (poacher.kind === "car" ? .72 : .58);
		const fx = -Math.sin(poacher.yaw);
		const fz = -Math.cos(poacher.yaw);
		const rx = Math.cos(poacher.yaw);
		const rz = -Math.sin(poacher.yaw);
		const push = boxPush((me.x - poacher.x) * fx + (me.z - poacher.z) * fz, (me.x - poacher.x) * rx + (me.z - poacher.z) * rz, reachLong, reachWide);
		if (!push) return;
		me.x += fx * push.along + rx * push.side;
		me.z += fz * push.along + rz * push.side;
		if (poacherHitCd > 0) return;
		poacherHitCd = 1.4;
		if (Math.abs(me.speed) < 1.5) return;
		me.speed *= .6;
		scratch(6);
		shake = Math.max(shake, .32);
		thud();
		shout("خبطت المنافس!", .7);
	}
	function updatePoacher(dt) {
		if (playMode !== "taxi" || taxiStep !== "choose" || !lives.length) return;
		ensurePoacher();
		if (!poacher || !player) return;
		const me = player;
		poachCd = Math.max(0, poachCd - dt);
		poachIndex = farthestIndex(lives.map((offer) => offer.pickS - me.along));
		const offer = lives[poachIndex];
		const stand = stands[poachIndex];
		if (!offer || !stand) return;
		const len = Math.max(1, COURSE.length);
		const local = (poacher.along % len + len) % len;
		let delta = (offer.pickS % len + len) % len - local;
		if (delta > len * .5) delta -= len;
		if (delta < -len * .5) delta += len;
		poacher.speed = Math.max(6.4, taxiKit().stats.max * .9);
		const gapToMe = loopGap(poacher.along, me.along, len) * Math.sign(delta || 1);
		const mySide = nearestCourse(me.x, me.z, me.along).side;
		const room = (me.kind === "car" ? .72 : .58) + (poacher.kind === "car" ? .72 : .58) + .35;
		const homeSide = Math.min(ROAD_HALF - 1.1, 1.5);
		let aimSide = homeSide;
		if (gapToMe > -2.6 && gapToMe < 9 && Math.abs(mySide - homeSide) < room) aimSide = mySide > 0 ? mySide - room : mySide + room;
		poacher.baseX += clamp(aimSide - poacher.baseX, -3 * dt, 3 * dt);
		if (gapToMe > 0 && gapToMe < 3.2 && Math.abs(mySide - poacher.baseX) < room - .2) poacher.speed = Math.min(poacher.speed, Math.max(0, me.speed));
		poacher.along += Math.sign(delta || 1) * poacher.speed * dt;
		const point = sampleAt(poacher.along);
		poacher.x = point.x + point.rx * poacher.baseX;
		poacher.z = point.z + point.rz * poacher.baseX;
		poacher.yaw = point.yaw + (delta < 0 ? Math.PI : 0);
		poacher.root.position.set(poacher.x, 0, poacher.z);
		syncActor(poacher, dt, 0);
		const playerGap = Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z);
		const rivalGap = Math.hypot(poacher.x - stand.group.position.x, poacher.z - stand.group.position.z);
		if (poachCd > 0 || !canSteal(rivalGap, playerGap)) return;
		shout(job === "cargo" ? "خطف الطلب!" : "خطف الزبون!", .9);
		lives.splice(poachIndex, 1);
		poachCd = 4;
		if (!lives.length) rollOffers();
		else showOffers();
	}
	function nearestFood() {
		if (!player) return null;
		let best = null;
		let bestD = 1e400;
		for (const hazard of hazards) {
			if (hazard.kind !== "foul" && hazard.kind !== "liver") continue;
			const dist = Math.hypot(player.x - hazard.x, player.z - hazard.z);
			if (dist < bestD) {
				bestD = dist;
				best = hazard;
			}
		}
		return best;
	}
	function tryEat() {
		if (!hungry || !player) return;
		if (Math.abs(player.speed) > 4.5) {
			mealLatch = "";
			return;
		}
		let ate = false;
		for (const hazard of hazards) {
			if (hazard.kind !== "foul" && hazard.kind !== "liver") continue;
			if (Math.hypot(player.x - hazard.x, player.z - hazard.z) > 2.6) continue;
			const key = `${hazard.kind}@${Math.round(hazard.s)}`;
			if (mealLatch === key) return;
			mealLatch = key;
			const cost = mealPrice(hazard.kind);
			wallet = Math.max(0, wallet - Math.min(wallet, cost));
			saveRig();
			hungry = false;
			hungerAt = shiftElapsed + 70;
			hungerSign.visible = false;
			tone(392, .12, "triangle", .05);
			tone(523, .2, "sine", .04);
			shout(hazard.kind === "liver" ? `الكبدة ظبطتني · ${cost} ج` : `الفول ظبطني · ${cost} ج`, 1.3);
			ate = true;
			break;
		}
		if (!ate) mealLatch = "";
	}
	function updateTaxi(dt) {
		if (!player || phase !== "race") return;
		shiftElapsed += dt;
		shiftLeft -= dt;
		if (shiftElapsed + shiftLeft > 300) shiftLeft = Math.max(0, 300 - shiftElapsed);
		if (!hungry && shiftElapsed >= hungerAt) {
			hungry = true;
			hungerNag = 14;
			shout("أنا جعان، وقف عند الفول أو الكبدة", 1.6);
		}
		hungerSign.visible = hungry;
		if (hungry && player) hungerSign.position.set(player.x, 2.85, player.z);
		if (hungry) {
			hungerNag -= dt;
			if (hungerNag <= 0) {
				hungerNag = 14;
				if (phraseTimer <= 0) shout("أنا جعان", 1.1);
			}
			tryEat();
		} else mealLatch = "";
		updateTraffic(dt);
		bumpPoacher(dt);
		if (taxiStep === "alight") {
			updatePassenger(dt);
			if (passenger && passenger.phase === "exit" && passenger.t >= 1) {
				const next = alightNext;
				passenger = null;
				parkPassenger();
				if (next === "done") finishTaxi();
				else openPit(next === "shop");
			}
			return;
		}
		if (taxiStep === "drop" && active) {
			if (passenger?.phase !== "board") {
				taxiClock -= dt;
				fareAge += dt;
				if (passenger?.phase === "sit" && tripShouldNag(fareAge, active.clock)) {
					passenger.nag -= dt;
					if (passenger.nag <= 0) {
						passenger.nag = 4.6;
						passenger.nagN += 1;
						speakPassenger(hurryLine(passenger.voice, passenger.nagN), passenger.voice, 1.35, "rush");
					}
				}
				if (taxiClock <= 0) {
					payAndLeave(true);
					return;
				}
			}
			updatePassenger(dt);
		}
		fuel = Math.max(0, fuel - fuelUse(player.speed, dt));
		condition = Math.max(0, condition - wearUse(player.speed, dt));
		if (fuel <= 0 && !fuelWarned) {
			fuelWarned = true;
			shout("البنزين خلّص، ادخل البنزينة على اليمين", .9);
		}
		if (fuel > 12) fuelWarned = false;
		serviceDriveIn();
		farePop = Math.max(0, farePop - dt);
		if (farePop <= 0) fareChip.classList.add("is-hidden");
		const slow = Math.abs(player.speed) < 6;
		if (taxiStep === "choose") {
			const me = player;
			stands.forEach((stand) => {
				if (stand.group.visible) stand.arm.rotation.z = Math.sin(raceTime * 7) * .7;
			});
			let nearestGap = 1e400;
			let nearestOffer = null;
			let nearestAt = null;
			for (let index = 0; index < lives.length; index++) {
				const stand = stands[index];
				const offer = lives[index];
				if (!stand || !offer || !stand.group.visible) continue;
				const gap = Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z);
				if (!offer.passed && me.along > offer.pickS + 16) offer.passed = true;
				const wide = clamp(gap * .16, 1.9, 6.4);
				stand.sign.scale.set(wide, wide / 2, 1);
				stand.sign.position.y = 1.75 + wide * .27;
				if (gap < nearestGap) {
					nearestGap = gap;
					nearestOffer = offer;
					nearestAt = stand.group.position;
				}
			}
			const last = lives.reduce((far, offer) => Math.max(far, offer.pickS), -1e400);
			if (Number.isFinite(last) && me.along > last + 15) {
				rollOffers();
				return;
			}
			if (fuel < 22) {
				const pads = pitPads.filter((pad) => pad.kind === "gas");
				const bay = pads[nextBay(me.along, pads.map((pad) => pad.s), COURSE.length)];
				if (bay) {
					gasAim.set(bay.x, 0, bay.z);
					pointArrow(gasAim, 3107642);
				}
			} else if (hungry) {
				const food = nearestFood();
				if (food) pointArrow(food.mesh.position, food.kind === "liver" ? 7021616 : 3107642);
			} else if (nearestOffer && nearestAt) pointArrow(nearestAt, nearestOffer.color);
			updatePoacher(dt);
			if (taxiStep !== "choose") return;
			if (nearestOffer && nearestGap < 2.8 && Math.abs(me.speed) < 7) board(nearestOffer);
			return;
		}
		if ((taxiStep === "shop" || taxiStep === "gas") && loopGap(player.along, serviceS, COURSE.length) < -14) showService(taxiStep);
		const target = taxiStep === "shop" || taxiStep === "gas" ? servicePoint : dropPad.position;
		arrowDir.set(target.x - player.x, 0, target.z - player.z);
		if (arrowDir.lengthSq() > .04) {
			arrowDir.normalize();
			taxiArrow.visible = true;
			taxiArrow.position.set(player.x, 2.95 + Math.sin(raceTime * 6) * .12, player.z);
			taxiArrow.quaternion.setFromUnitVectors(arrowUp, arrowDir);
		}
		if (hungry) {
			const food = nearestFood();
			if (food && Math.hypot(player.x - food.x, player.z - food.z) < 30) pointArrow(food.mesh.position, food.kind === "liver" ? 7021616 : 3107642);
		}
		const gap = Math.hypot(player.x - target.x, player.z - target.z);
		if (taxiStep === "drop" && active && gap < 3.1 && slow && passenger?.phase !== "board") payAndLeave(false);
	}
	function begin() {
		ensureAudio();
		dropShowcase();
		clearActors();
		const startS = 6;
		const halfSpan = Math.max(1.5, ROAD_HALF - 1.2);
		const lanes = Array.from({ length: 8 }, (_, index) => -halfSpan + halfSpan * 2 * index / 7);
		const playerSlot = 3;
		const start = sampleAt(startS);
		const kit = playMode === "taxi" ? taxiKit() : variantById(variantId);
		const options = variantsOf(kit.family);
		const playerIndex = Math.max(0, options.findIndex((item) => item.id === kit.id));
		const aiBoostNote = aiLevel;
		const playerLane = lanes[playerSlot];
		player = spawnActor(kit, rider, start.x + start.rx * playerLane, start.z + start.rz * playerLane, 0);
		player.yaw = start.yaw;
		player.along = startS;
		player.baseX = playerLane;
		player.speed = 0;
		const flame = new Mesh(new ConeGeometry(.16, .7, 8), new MeshBasicMaterial({
			color: 0xff7a18,
			transparent: true,
			opacity: .85
		}));
		flame.rotation.x = -Math.PI / 2;
		flame.position.set(0, .32, 1.15);
		flame.visible = false;
		player.root.add(flame);
		boostFlame = flame;
		nitro = 1;
		boosting = false;
		lastPlace = 8;
		sayCd = 0;
		taxiMoney = 0;
		taxiDrops = 0;
		taxiClock = 40;
		shiftLeft = 120;
		shiftElapsed = 0;
		offerSeed = 1 + Math.floor(Math.random() * 1e6);
		hungerAt = 70;
		hungry = false;
		hungerNag = 0;
		mealLatch = "";
		combo = 1;
		bestCombo = 1;
		tripHits = 0;
		tripDrifts = 0;
		tripHorned = false;
		hideTaxi();
		if (playMode === "taxi") {
			buildStations();
			taxiBars.classList.remove("is-hidden");
			fuelFill.style.width = `${Math.round(fuel)}%`;
			bodyFill.style.width = `${Math.round(condition)}%`;
			bodyLabel.textContent = job === "car" ? "حالة العربية" : job === "cargo" ? "حالة التروسيكل" : "حالة التوك";
			shiftEl.textContent = `0/10`;
			comboEl.textContent = "x1";
		}
		if (playMode === "race") {
			let rivalSlot = 0;
			for (let index = 0; index < 7; index++) {
				if (rivalSlot === playerSlot) rivalSlot += 1;
				const rivalKit = options[(playerIndex + 1 + index) % options.length];
				const lane = lanes[rivalSlot];
				const spot = sampleAt(startS);
				const actor = spawnActor(rivalKit, index % 2 === 0 ? "girl" : "boy", spot.x + spot.rx * lane, spot.z + spot.rz * lane, rivalCruise(kit.stats.max, aiBoostNote, index));
				actor.yaw = spot.yaw;
				actor.along = startS;
				actor.baseX = lane;
				actor.speed = 0;
				actor.name = personaAt(index).name;
				actor.persona = personaAt(index);
				rivals.push(actor);
				rivalSlot += 1;
			}
		}
		phase = "grid";
		countdown = playMode === "taxi" ? 3 : 5;
		gear = 1;
		countShown = 0;
		raceTime = 0;
		finishedOnce = false;
		shake = 0;
		menu.classList.add("is-hidden");
		sheet.classList.add("is-hidden");
		pauseSheet.classList.add("is-hidden");
		downloadChip.classList.add("is-hidden");
		hud.classList.remove("is-hidden");
		hud.classList.toggle("is-taxi", playMode === "taxi");
		touch.classList.remove("is-hidden");
		camera.position.set(start.x - start.tx * 9, 3.4, start.z - start.tz * 9);
		placeLabel.textContent = playMode === "taxi" ? "الرصيد" : "المركز";
		if (playMode === "taxi") placeEl.textContent = `${wallet} ج`;
		distLabel.textContent = playMode === "taxi" ? "الوقت" : "المسافة";
		phrase.textContent = playMode === "taxi" ? "3" : "5";
		phrase.classList.add("count", "show");
		phraseTimer = 1.1;
		crowdEnergy = .85;
		tone(523, .12, "square", .04);
	}
	function finishRace() {
		const me = player;
		if (!me || finishedOnce) return;
		finishedOnce = true;
		phase = "done";
		const place = racePlace(me.along, rivals);
		const best = readBest();
		try {
			localStorage.setItem(bestKey(), String(best == null ? raceTime : Math.min(best, raceTime)));
		} catch {}
		finishPlace.textContent = `المركز ${PLACES[place - 1] ?? String(place)}`;
		const finishGarage = sheet.querySelector("#finish-garage");
		if (finishGarage) finishGarage.innerHTML = "";
		sayCd = 0;
		say(place === 1 ? "المركز الأول! يا معلم!" : `خلّصت في المركز ${PLACES[place - 1] ?? String(place)}`);
		const bestLine = best == null || raceTime <= best ? "زمن جديد محفوظ على الجهاز." : `أفضل زمن: ${best.toFixed(2)} ث`;
		finishTime.textContent = `${raceTime.toFixed(2)} ثانية. ${bestLine}`;
		const retry = sheet.querySelector("[data-act='retry']");
		if (retry) retry.textContent = "مرة تانية";
		sheet.classList.remove("is-hidden");
		touch.classList.add("is-hidden");
		gearBox.classList.add("is-hidden");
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
		sky.position.copy(camera.position);
		cheer = Math.max(0, cheer - dt);
		phraseTimer = Math.max(0, phraseTimer - dt);
		hornCd = Math.max(0, hornCd - dt);
		sayCd = Math.max(0, sayCd - dt);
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
		if (phase === "grid") {
			const me = player;
			countdown -= dt;
			const next = Math.max(1, Math.ceil(countdown));
			if (countdown <= 0) {
				phase = "race";
				launchGrace = .85;
				if (playMode === "taxi") {
					rollOffers();
					if (fuel < 24) shout("البنزين ناقص، ادخل البنزينة وكمل", 1.1);
					else if (condition < 42) shout("عدّي على الورشة والوردية مكملة", 1.1);
					else shout("أول مشوار يا معلم", .6);
				} else {
					shout("يلا بينا!");
					say("يلا بينا! السباق بدأ");
				}
				crowdEnergy = 1.8;
				tone(880, .16, "square", .06);
				tone(659, .28, "triangle", .04);
				tone(523, .42, "triangle", .035);
			} else if (next !== countShown) {
				countShown = next;
				phrase.textContent = String(next);
				phrase.classList.add("count", "show");
				phraseTimer = 1.05;
				tone(480 + (5 - next) * 55, .12, "square", .045);
				crowdEnergy = Math.max(crowdEnergy, .7);
			} else {
				phrase.classList.add("count", "show");
				phraseTimer = 1;
			}
			me.speed = 0;
			me.lat = 0;
			for (const rival of rivals) rival.speed = 0;
			syncActor(me, dt, 0);
			for (const rival of rivals) syncActor(rival, dt, 0);
			const fx = -Math.sin(me.yaw);
			const fz = -Math.cos(me.yaw);
			const rx = Math.cos(me.yaw);
			const rz = -Math.sin(me.yaw);
			camDesired.set(me.x - fx * 5.1 + rx * .25, 2.05, me.z - fz * 5.1 + rz * .25);
			camera.position.lerp(camDesired, 1 - Math.exp(-2.6 * dt));
			look.set(me.x + fx * 5.2, .9, me.z + fz * 5.2);
			camera.up.set(0, 1, 0);
			camera.lookAt(look);
			crowdFocus.active = true;
			crowdFocus.x = me.x;
			crowdFocus.z = me.z;
			if (playMode === "taxi") {
				placeLabel.textContent = "الرصيد";
				placeEl.textContent = `${wallet} ج`;
				distLabel.textContent = "الوقت";
				distEl.textContent = `${Math.ceil(taxiClock)} ث`;
			} else {
				placeEl.textContent = "8";
				distEl.textContent = "0 م";
			}
			speedEl.textContent = "0";
			if (crowdGain) crowdGain.gain.value = .012 + crowdEnergy * .02;
			layoutPeople();
			drawRadar(me);
			return;
		}
		if (phase === "paused") {
			if (radioGain) radioGain.gain.value = 1e-4;
			if (engineGain) engineGain.gain.value = 1e-4;
			if (windGain) windGain.gain.value = 1e-4;
			if (skidGain) skidGain.gain.value = 1e-4;
			layoutPeople();
			return;
		}
		const stats = player.stats;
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
		steerFlipCd = Math.max(0, steerFlipCd - dt);
		const horn = touchState.horn || hornLatch || pressed("Space") || pressed("KeyH");
		const drifting = brake > 0 && Math.abs(steer) > .35 && player.speed > 6;
		const snapTurn = prevSteer * steer < -.25 && Math.abs(steer) > .6 && Math.abs(player.speed) > 7;
		if (playMode === "taxi" && taxiStep === "drop" && passenger?.phase === "sit" && snapTurn && !drifting && steerFlipCd <= 0) {
			steerFlipCd = 5;
			speakPassenger(swerveLine(passenger.voice, Math.round(raceTime * 10)), passenger.voice, 2.1, "mad");
		}
		prevSteer = steer;
		if (playMode === "taxi" && taxiStep === "drop" && drifting && !driftHeld) {
			tripDrifts += 1;
			if (passenger?.phase === "sit" && steerFlipCd <= 0) {
				steerFlipCd = 4.2;
				speakPassenger(driftLine(passenger.voice, tripDrifts), passenger.voice, 2.1, "mad");
			}
		}
		driftHeld = drifting;
		if (drifting) nitro = Math.min(1, nitro + dt * .22);
		if ((touchState.nitro || pressed("ShiftLeft") || pressed("ShiftRight")) && nitro > .04 && player.speed > 1) {
			if (!boosting) say("نيترو يا معلم!");
			boosting = true;
			nitro = Math.max(0, nitro - dt * .33);
			player.speed += stats.accel * .85 * dt;
		} else boosting = false;
		const carBox = player.kind === "car";
		if (carBox && gearbox === "auto") gear = autoGear(player.speed);
		const pull = carBox && gearbox === "manual" ? gearFactor(player.speed, gear) : 1;
		if (throttle > 0 && brake === 0) player.speed += stats.accel * pull * dt;
		else if (brake > 0) player.speed -= stats.brake * (drifting ? .45 : 1) * dt;
		else player.speed -= Math.sign(player.speed) * stats.drag * dt;
		if (Math.abs(player.speed) < .04 && throttle === 0) player.speed = 0;
		if (carBox && gearbox === "manual" && player.speed > 0) player.speed = Math.min(player.speed, gearCap(gear, stats.max));
		player.speed = clamp(player.speed, -4.2, nitroTop(stats.max, boosting));
		if (playMode === "taxi") {
			const pace = driveFactor(fuel, condition) * jobPace(job, taxiStep === "drop") * (hungry ? .78 : 1);
			player.speed = clamp(player.speed, -4.2 * pace, nitroTop(stats.max, boosting) * pace);
		}
		const speedFactor = clamp(Math.abs(player.speed) / 3.2, 0, 1);
		const reverse = player.speed >= 0 ? 1 : -1;
		player.yaw += steer * stats.turn * (drifting ? 1.25 : 1) * speedFactor * reverse * dt;
		if (drifting) {
			player.lat += steer * player.speed * 1.25 * dt;
			player.lat *= Math.exp(-1.7 * dt);
			if (!(playMode === "taxi" && passenger?.phase === "sit") && sayCd <= 0) say("يا سلام على اللفة يا معلم!");
		} else {
			player.lat += steer * player.speed * .55 * dt;
			player.lat *= Math.exp(-5.5 * dt);
		}
		const fx = -Math.sin(player.yaw);
		const fz = -Math.cos(player.yaw);
		const rx = Math.cos(player.yaw);
		const rz = -Math.sin(player.yaw);
		player.x += (fx * player.speed + rx * player.lat) * dt;
		player.z += (fz * player.speed + rz * player.lat) * dt;
		const hit = nearestCourse(player.x, player.z, player.along);
		if (Math.abs(hit.side) > ROAD_HALF - .55) {
			const excess = Math.abs(hit.side) - (ROAD_HALF - .55);
			const sign = Math.sign(hit.side) || 1;
			player.x -= hit.rx * sign * excess;
			player.z -= hit.rz * sign * excess;
			const intoWall = (-Math.sin(player.yaw) * hit.rx - Math.cos(player.yaw) * hit.rz) * sign;
			if (intoWall > .15) player.speed *= .96;
			player.lat *= .6;
			shake = Math.max(shake, .16);
			if (sayCd <= 0 && intoWall > .25) {
				scratch(3);
				shout("خد بالك من الحيطة!");
				sayCd = 1.4;
			}
		}
		player.along = advanceAlong(player.along, nearestCourse(player.x, player.z, player.along).s);
		if (horn && hornCd <= 0) {
			hornLatch = false;
			if (playMode === "taxi" && taxiStep === "drop") tripHorned = true;
			cheer = 1.8;
			hornCd = .42;
			hornBtn?.classList.add("is-hot");
			window.setTimeout(() => hornBtn?.classList.remove("is-hot"), 280);
			hornSound();
		}
		for (const rival of rivals) {
			if (rival.along >= COURSE.length * laps - 2) {
				rival.done = true;
				rival.speed = 0;
				continue;
			}
			const here = nearestCourse(rival.x, rival.z, rival.along);
			const persona = rival.persona;
			const laneAim = rival.baseX + Math.sin(raceTime * 1.3 + rival.phase) * persona.swerve;
			const look = sampleAt(here.s + (ROAD_HALF < 6 ? 6 : 11));
			const offLane = Math.abs(here.side - laneAim);
			const aimX = look.x + look.rx * laneAim - rival.x;
			const aimZ = look.z + look.rz * laneAim - rival.z;
			let dy = (offLane > 1.1 ? here.yaw : Math.atan2(-aimX, -aimZ)) - rival.yaw;
			while (dy > Math.PI) dy -= Math.PI * 2;
			while (dy < -Math.PI) dy += Math.PI * 2;
			rival.yaw += clamp(dy, -persona.grip * dt, persona.grip * dt);
			let block = 1;
			const pack = [player, ...rivals];
			for (const other of pack) {
				if (!other || other === rival) continue;
				const gap = other.along - rival.along;
				if (gap > .4 && gap < 7 && Math.abs(other.x - rival.x) + Math.abs(other.z - rival.z) < 4.2) block = persona.block;
			}
			const burst = Math.sin(raceTime * .8 + rival.phase) > .82 ? persona.burst : 1;
			rival.speed = MathUtils.damp(rival.speed, rival.cruise * block * burst * chaseBoost(player.along - rival.along, aiLevel), 1.3, dt);
			const rfx = -Math.sin(rival.yaw);
			const rfz = -Math.cos(rival.yaw);
			rival.x += rfx * rival.speed * dt;
			rival.z += rfz * rival.speed * dt;
			const before = rival.along;
			const held = nearestCourse(rival.x, rival.z, rival.along);
			const limit = ROAD_HALF - .9;
			if (Math.abs(held.side) > limit) {
				const excess = Math.abs(held.side) - limit;
				const sign = Math.sign(held.side) || 1;
				rival.x -= held.rx * sign * excess;
				rival.z -= held.rz * sign * excess;
				rival.yaw = held.yaw;
			}
			rival.along = advanceAlong(rival.along, nearestCourse(rival.x, rival.z, rival.along).s);
			if (rival.along < before + dt * .35 && rival.cruise > 2) rival.stuck += dt;
			else rival.stuck = 0;
			if (rival.stuck > .7) {
				const back = sampleAt(rival.along + 4);
				rival.x = back.x + back.rx * rival.baseX;
				rival.z = back.z + back.rz * rival.baseX;
				rival.yaw = back.yaw;
				rival.speed = rival.cruise * .8;
				rival.stuck = 0;
			}
		}
		for (const hazard of hazards) hazard.hitCd = Math.max(0, hazard.hitCd - dt);
		for (const hazard of hazards) {
			if (hazard.kind !== "cat" || hazard.flee > 0) continue;
			const slide = Math.sin(raceTime * 1.7 + hazard.s) * 1.2;
			const point = sampleAt(hazard.s);
			hazard.x = point.x + point.rx * (hazard.side + slide);
			hazard.z = point.z + point.rz * (hazard.side + slide);
			hazard.mesh.position.set(hazard.x, 0, hazard.z);
			hazard.mesh.rotation.y = hazard.yaw + slide * .35;
		}
		const strike = (actor) => {
			for (const hazard of hazards) {
				if (hazard.hitCd > 0) continue;
				if (Math.hypot(actor.x - hazard.x, actor.z - hazard.z) > actor.radius + hazard.radius) continue;
				hazard.hitCd = .7;
				if (hazard.kind === "cat") {
					hazard.flee = 1;
					const away = sampleAt(hazard.s);
					const sidewalk = Math.sign(hazard.side || 1) * (ROAD_HALF + 1.5);
					hazard.x = away.x + away.rx * sidewalk;
					hazard.z = away.z + away.rz * sidewalk;
					hazard.mesh.position.set(hazard.x, 0, hazard.z);
					actor.speed *= .88;
					if (actor === player) say("القطة في السكة!");
				} else if (hazard.kind === "bump") {
					actor.speed *= .78;
					actor.hop = .22;
					if (actor === player) {
						scratch(4);
						shake = Math.max(shake, .3);
						say("مطب!");
					}
				} else {
					if ((hazard.kind === "foul" || hazard.kind === "liver") && actor === player && hungry && Math.abs(actor.speed) < 4.5) {
						hazard.hitCd = .35;
						continue;
					}
					actor.speed *= .5;
					const push = Math.hypot(actor.x - hazard.x, actor.z - hazard.z) || 1;
					actor.x += (actor.x - hazard.x) / push * .55;
					actor.z += (actor.z - hazard.z) / push * .55;
					if (actor === player) {
						scratch(7);
						shake = Math.max(shake, .45);
						say(hazard.kind === "liver" ? "خد بالك من عربية الكبدة!" : "خد بالك من عربية الفول!");
					}
				}
			}
		};
		strike(player);
		for (const rival of rivals) strike(rival);
		launchGrace = Math.max(0, launchGrace - dt);
		if (launchGrace <= 0) {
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
					scratch(8);
					shout("خبطت! ركّز يا معلم!");
					thud();
					b.hit = true;
				}
			}
		}
		for (const rival of rivals) {
			const dx = player.x - rival.x;
			const dz = player.z - rival.z;
			if (Math.hypot(dx, dz) > player.radius + rival.radius + .4) rival.hit = false;
		}
		raceTime += dt;
		syncActor(player, dt, drifting ? steer * 1.7 : steer);
		if (playMode === "taxi" && hungry) player.rider.head.rotation.x = .42;
		for (const rival of rivals) syncActor(rival, dt, 0);
		if (playMode === "taxi") updateTaxi(dt);
		if (playMode === "race" && me.along >= COURSE.length * laps - 3) finishRace();
		if (boostFlame) {
			boostFlame.visible = boosting;
			boostFlame.scale.set(1, .6 + nitro, 1 + (boosting ? .8 : 0));
		}
		nitroFill.style.width = `${Math.round(nitro * 100)}%`;
		const ahead = racePlace(me.along, rivals, .6) - 1;
		crowdFocus.active = true;
		crowdFocus.x = me.x;
		crowdFocus.z = me.z;
		const lapNow = Math.min(laps, Math.floor(me.along / COURSE.length) + 1);
		const intoLap = me.along % COURSE.length;
		if (playMode === "taxi") {
			placeLabel.textContent = "الرصيد";
			placeEl.textContent = `${wallet} ج`;
			const left = taxiStep === "drop" ? Math.round(Math.hypot(me.x - dropPad.position.x, me.z - dropPad.position.z)) : null;
			distEl.textContent = taxiStep === "shop" ? "ورشة" : taxiStep === "gas" ? "بنزينة" : taxiStep === "alight" ? "نزل" : taxiStep === "choose" ? "اختار" : left == null ? `${Math.max(0, Math.ceil(taxiClock))} ث` : `${Math.max(0, Math.ceil(taxiClock))} ث · ${left} م`;
			fuelFill.style.width = `${Math.round(fuel)}%`;
			bodyFill.style.width = `${Math.round(condition)}%`;
			shiftEl.textContent = `${taxiDrops}/10${hungry ? " · جعان" : ""}`;
			comboEl.textContent = `x${combo}`;
		} else {
			placeEl.textContent = String(ahead + 1);
			if (raceTime > 2) {
				const placeNow = ahead + 1;
				if (placeNow < lastPlace) {
					const passed = rivals.filter((rival) => rival.along < me.along).sort((a, b) => b.along - a.along)[0];
					if (passed?.name) say(`عدّيت ${passed.name}!`);
				} else if (placeNow > lastPlace) {
					const passer = rivals.filter((rival) => rival.along > me.along).sort((a, b) => a.along - b.along)[0];
					if (passer?.name) say(`${passer.name} عدّاك!`);
				}
				lastPlace = placeNow;
			}
			distEl.textContent = laps > 1 ? `ل${lapNow}/${laps} · ${Math.max(0, Math.round(intoLap))} م` : `${Math.max(0, Math.round(me.along))} م`;
		}
		speedEl.textContent = String(Math.round(Math.abs(me.speed) * 3.6));
		const showGears = me.kind === "car" && (phase === "race" || phase === "grid");
		gearBox.classList.toggle("is-hidden", !showGears);
		hud.classList.toggle("has-gears", showGears && gearbox === "manual");
		gearBox.classList.toggle("is-auto", gearbox !== "manual");
		if (showGears) gearEl.textContent = `${gearbox === "manual" ? "م" : "أ"}${gear}`;
		trackEl.textContent = TRACKS[Math.floor(raceTime / 7) % TRACKS.length];
		playRadio();
		streak.style.opacity = String(clamp((Math.abs(me.speed) - 7) / 12, 0, .55));
		drawRadar(me);
		const tall = camera.aspect < .8;
		const dist = (me.kind === "car" ? 5.6 : 4.7) + (tall ? .9 : 0) + Math.min(1.1, Math.abs(me.speed) * .06);
		const shoulder = .35;
		camDesired.set(me.x - fx * dist + rx * shoulder, tall ? 2.75 : 2.3, me.z - fz * dist + rz * shoulder);
		camera.position.lerp(camDesired, 1 - Math.exp(-4.2 * dt));
		look.set(me.x + fx * 6.5, tall ? .95 : .85, me.z + fz * 6.5);
		const roll = -steer * .09 * speedFactor;
		camera.up.set(Math.sin(roll), Math.cos(roll), 0);
		camera.lookAt(look);
		const targetFov = (tall ? 60 : 54) + Math.min(9, Math.abs(me.speed) * .5);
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
		sun.position.set(player.x - 14, 14, player.z + 8);
		sun.target.position.set(player.x, 0, player.z - 6);
		sun.target.updateMatrixWorld();
		crowdEnergy = Math.max(0, crowdEnergy - dt);
		if (finishedOnce) {
			if (engineGain) engineGain.gain.value = 1e-4;
			if (windGain) windGain.gain.value = 1e-4;
			if (skidGain) skidGain.gain.value = 1e-4;
			if (crowdGain) crowdGain.gain.value = 1e-4;
			if (radioGain) radioGain.gain.value = 1e-4;
		} else if (engineOsc && engineOsc2 && engineFilter && engineGain && windGain && skidGain && crowdGain) {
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
	for (const file of new Set(Object.values(MODEL_FILES))) {
		const url = modelUrl(file);
		fetch(url).then((response) => {
			if (!response.ok) throw new Error(`${response.status} ${url}`);
			return response.arrayBuffer();
		}).then((buffer) => new Promise((resolve, reject) => {
			gltfLoader.parse(buffer, "", (gltf) => {
				modelTemplates.set(file, gltf.scene);
				if (phase === "menu") dropShowcase();
				resolve();
			}, reject);
		})).catch((err) => {
			console.error(err);
		});
	}
	let acc = 0;
	let last = performance.now();
	let running = true;
	let fps = 60;
	function frame(now) {
		if (!running) return;
		const delta = Math.min(.1, (now - last) / 1e3);
		last = now;
		fps += (1 / Math.max(.001, delta) - fps) * .08;
		acc += delta;
		let steps = 0;
		while (acc >= STEP && steps < 5) {
			tick(STEP);
			acc -= STEP;
			steps++;
		}
		renderer.render(scene, camera);
		if (showPerf) {
			const info = renderer.info.render;
			perf.textContent = `${Math.round(fps)} fps · ${info.calls} رسم · ${Math.round(info.triangles / 1e3)} ألف مثلث`;
		}
		window.__racePerf = {
			fps: Math.round(fps),
			calls: renderer.info.render.calls,
			triangles: renderer.info.render.triangles
		};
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
	function shiftBy(dir) {
		if (!player || player.kind !== "car" || gearbox !== "manual") return;
		if (phase !== "race" && phase !== "grid") return;
		gear = shiftGear(gear, dir);
		gearEl.textContent = `م${gear}`;
	}
	function syncGearMenu() {
		const carOn = playMode === "taxi" && job === "car" || playMode !== "taxi" && vehicle === "car";
		menu.querySelector("#gearbox")?.classList.toggle("is-hidden", !carOn);
	}
	function onKeyDown(e) {
		if (e.code === "F3") {
			e.preventDefault();
			showPerf = !showPerf;
			perf.classList.toggle("is-hidden", !showPerf);
			return;
		}
		if (e.code === "Escape" || e.code === "KeyP" && !e.repeat) {
			e.preventDefault();
			togglePause();
			return;
		}
		if (e.code === "KeyQ" && !e.repeat) shiftBy(-1);
		if (e.code === "KeyE" && !e.repeat) shiftBy(1);
		if ((e.code === "Space" || e.code === "KeyH") && !e.repeat) hornLatch = true;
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
		touchState.nitro = false;
	}
	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("keyup", onKeyUp);
	window.addEventListener("blur", onBlur);
	function bindHold(button, apply) {
		const down = (e) => {
			e.preventDefault();
			try {
				button.setPointerCapture(e.pointerId);
			} catch {}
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
		if (act === "horn") bindHold(button, (d) => {
			touchState.horn = d;
			if (d) hornLatch = true;
		});
		if (act === "nitro") bindHold(button, (d) => touchState.nitro = d);
		if (act === "gear-up") button.addEventListener("pointerdown", (event) => {
			event.preventDefault();
			shiftBy(1);
		});
		if (act === "gear-down") button.addEventListener("pointerdown", (event) => {
			event.preventDefault();
			shiftBy(-1);
		});
	});
	function paintChoices() {
		const tracks = menu.querySelector("#tracks");
		const shapes = menu.querySelector("#variants");
		if (!tracks || !shapes) return;
		tracks.innerHTML = RACE_TRACKS.map((track) => {
			return `<button type="button" class="choice${track.id === trackId ? " selected" : ""}" data-track="${track.id}"><b>${track.name}</b><small>${track.detail}</small></button>`;
		}).join("");
		shapes.innerHTML = variantsOf(vehicle).map((item) => {
			const on = item.id === variantId ? " selected" : "";
			const km = Math.round(item.stats.max * 3.6);
			const hex = "#" + item.paint.toString(16).padStart(6, "0");
			return `<button type="button" class="choice${on}" data-variant="${item.id}"><i class="dot" style="background:${hex}"></i><b>${item.name}</b><small>${km} كم/س</small></button>`;
		}).join("");
		tracks.querySelectorAll("[data-track]").forEach((button) => {
			button.addEventListener("click", () => {
				const next = RACE_TRACKS.find((track) => track.id === button.dataset.track);
				if (!next) return;
				trackId = next.id;
				ROAD_HALF = next.half;
				COURSE = buildCourse(next.knots);
				buildCity();
				paintChoices();
				showBest();
				applyAtmosphere();
			});
		});
		shapes.querySelectorAll("[data-variant]").forEach((button) => {
			button.addEventListener("click", () => {
				variantId = button.dataset.variant || variantId;
				paintChoices();
				dropShowcase();
				showBest();
			});
		});
	}
	menu.querySelectorAll("[data-vehicle]").forEach((button) => {
		button.addEventListener("click", () => {
			vehicle = button.dataset.vehicle || "tuktuk";
			const first = variantsOf(vehicle)[0];
			if (first && variantById(variantId).family !== vehicle) variantId = first.id;
			menu.querySelectorAll("[data-vehicle]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
			paintChoices();
			dropShowcase();
			showBest();
			syncGearMenu();
		});
	});
	paintChoices();
	menu.querySelectorAll("[data-job]").forEach((button) => {
		button.addEventListener("click", () => {
			const next = button.dataset.job;
			job = next === "car" || next === "cargo" ? next : "tuk";
			menu.querySelectorAll("[data-job]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
			syncGearMenu();
		});
	});
	menu.querySelectorAll("[data-box]").forEach((button) => {
		button.addEventListener("click", () => {
			gearbox = button.dataset.box === "manual" ? "manual" : "auto";
			menu.querySelectorAll("[data-box]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
		});
	});
	pitCard.querySelectorAll("[data-supply]").forEach((button) => {
		button.addEventListener("click", () => buySupply(button.dataset.supply || ""));
	});
	pitCard.querySelector("[data-act='fill']")?.addEventListener("click", () => pumpHere());
	menu.querySelectorAll("[data-mode]").forEach((button) => {
		button.addEventListener("click", () => {
			playMode = button.dataset.mode === "taxi" ? "taxi" : "race";
			menu.querySelectorAll("[data-mode]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
			menu.querySelector("#garage")?.classList.toggle("is-hidden", playMode !== "taxi");
			menu.querySelector("#jobs")?.classList.toggle("is-hidden", playMode !== "taxi");
			syncGearMenu();
			const go = menu.querySelector("[data-act='start']");
			if (go) go.textContent = playMode === "taxi" ? "ابدأ التوصيل" : "ابدأ السباق";
			paintGarage();
		});
	});
	menu.querySelectorAll("[data-time]").forEach((button) => {
		button.addEventListener("click", () => {
			timeOfDay = button.dataset.time === "night" ? "night" : button.dataset.time === "sunset" ? "sunset" : "day";
			menu.querySelectorAll("[data-time]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
			applyAtmosphere();
		});
	});
	menu.querySelectorAll("[data-gfx]").forEach((button) => {
		if (button.dataset.gfx === quality) button.classList.add("selected");
		button.addEventListener("click", () => {
			const next = button.dataset.gfx;
			if (next !== "low" && next !== "medium" && next !== "high") return;
			quality = next;
			menu.querySelectorAll("[data-gfx]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
			const ratio = quality === "low" ? 1 : quality === "medium" ? 1.25 : 1.5;
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
			renderer.shadowMap.enabled = quality !== "low";
			sun.castShadow = quality !== "low";
			const size = quality === "high" ? 2048 : 1024;
			sun.shadow.map?.dispose();
			sun.shadow.map = null;
			sun.shadow.mapSize.set(size, size);
			buildCity();
			applyAtmosphere();
		});
	});
	menu.querySelectorAll("[data-laps]").forEach((button) => {
		button.addEventListener("click", () => {
			laps = Number(button.dataset.laps) || 1;
			menu.querySelectorAll("[data-laps]").forEach((el) => el.classList.remove("selected"));
			button.classList.add("selected");
			showBest();
		});
	});
	menu.querySelectorAll("[data-ai]").forEach((button) => {
		button.addEventListener("click", () => {
			const next = button.dataset.ai;
			aiLevel = next === "easy" || next === "hard" ? next : "normal";
			menu.querySelectorAll("[data-ai]").forEach((el) => el.classList.remove("selected"));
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
	hud.querySelector("[data-act='pause']")?.addEventListener("click", () => togglePause());
	pauseSheet.querySelector("[data-act='resume']")?.addEventListener("click", () => togglePause());
	pauseSheet.querySelector("[data-act='quit']")?.addEventListener("click", () => returnToMenu());
	menu.querySelector("[data-act='start']")?.addEventListener("click", () => {
		document.activeElement?.blur?.();
		begin();
	});
	sheet.querySelector("[data-act='retry']")?.addEventListener("click", () => {
		if (playMode === "taxi") continueShift();
		else begin();
	});
	sheet.querySelector("[data-act='menu']")?.addEventListener("click", () => returnToMenu());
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
	return {
		setLines(pack) {
			applyLinePack(pack);
		},
		dispose() {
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
			for (const item of cityOwned) item.dispose();
			renderer.dispose();
			host.replaceChildren();
		}
	};
}
function Home() {
	const host = (0, import_react.useRef)(null);
	const race = (0, import_react.useRef)(null);
	const apply = (0, import_react.useCallback)((pack) => {
		race.current?.setLines(pack);
	}, []);
	(0, import_react.useEffect)(() => {
		const el = host.current;
		if (!el) return;
		race.current = mountRace(el);
		return () => {
			race.current?.dispose();
			race.current = null;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: host,
		className: "game-root"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LineDesk, { onPack: apply })] });
}
export { Home as component };
