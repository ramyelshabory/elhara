import { n as createMiddleware } from "./ssr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/rider-lines-CUf0Z0Br.js
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-LM-FwMph.mjs").then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-z4c_3uw8.mjs");
	const { requireUserId } = await import("./verify.server-cFZlSDCQ.mjs");
	assertSameSiteRequest();
	return next({ context: { userId: await requireUserId(context.bearerToken) } });
});
/** Every line the passenger can say, in street Egyptian, grouped by what just happened. */
var LINE_BOOK = [
	{
		id: "board-ok-man",
		situation: "راجل بيركب وأنت جيت في الميعاد",
		voice: "man",
		lines: [
			"يلا بينا يا معلم",
			"على الله يا وحش",
			"سلامو عليكو، ودّيني"
		]
	},
	{
		id: "board-ok-woman",
		situation: "بنت بتركب وأنت جيت في الميعاد",
		voice: "woman",
		lines: [
			"يلا يا حبوب متتأخّرش",
			"سلامو عليكو، على مهلك",
			"يلا بينا قبل ما أتأخر"
		]
	},
	{
		id: "board-ok-crate",
		situation: "البضاعة اتركبت في الميعاد",
		voice: "crate",
		lines: [
			"حمّل وخد بالك يا معلم",
			"البضاعة اتركبت، على الله",
			"توصلها سليمة يا وحش"
		]
	},
	{
		id: "board-late-man",
		situation: "راجل استناك وانت اتأخرت عليه",
		voice: "man",
		lines: [
			"اتأخرت ليه يا ياسطي",
			"يا عم أنا واقف من بدري، فينك",
			"كنت هموت من الانتظار يا معلم"
		]
	},
	{
		id: "board-late-woman",
		situation: "بنت استنتاك وانتي اتأخرت عليها",
		voice: "woman",
		lines: [
			"اتأخرت ليه يا ياسطي",
			"فينك من بدري يا حبوب",
			"يا نهار أسود، أنا واقفة من زمان"
		]
	},
	{
		id: "board-late-crate",
		situation: "الطلب اتأخر على التحميل",
		voice: "crate",
		lines: [
			"الطلب اتأخر يا معلم",
			"البضاعة استنتك كتير أوي",
			"اتأخرت على التحميل يا عم"
		]
	},
	{
		id: "hurry-man",
		situation: "راجل مستعجل وأنت لسه في السكة",
		voice: "man",
		lines: [
			"بسرعة يا معلم",
			"بسرعة، أنا هتأخر على الشغل",
			"بسرعة دوس بنزين يا ياسطي",
			"بسرعة، العربية وراك يا عم"
		]
	},
	{
		id: "hurry-woman",
		situation: "بنت مستعجلة وأنت لسه في السكة",
		voice: "woman",
		lines: [
			"بسرعة يا حبوب",
			"بسرعة، هتأخر على الميعاد",
			"بسرعة يا سواق دوس",
			"بسرعة، الزحمة دي هتودينا"
		]
	},
	{
		id: "hurry-crate",
		situation: "البضاعة مستعجلة",
		voice: "crate",
		lines: [
			"بسرعة، البضاعة هتبوظ",
			"بسرعة يا معلم الحق الطلب",
			"بسرعة قبل ما الكراتين تقع"
		]
	},
	{
		id: "drop-early-man",
		situation: "راجل نزل وأنت موصّله بدري",
		voice: "man",
		lines: [
			"متشكرين يا زميلي",
			"تسلم إيدك يا معلم",
			"ربنا يخليك، جيت في الميعاد"
		]
	},
	{
		id: "drop-early-woman",
		situation: "بنت نزلت وأنت موصّلها بدري",
		voice: "woman",
		lines: [
			"متشكرين يا حبوب",
			"تسلم يا قمر",
			"كده الشياكة يا حبوب"
		]
	},
	{
		id: "drop-early-crate",
		situation: "البضاعة وصلت في الميعاد",
		voice: "crate",
		lines: [
			"توصل سليمة، تسلم إيدك",
			"الطلب وصل يا معلم",
			"كده تمام، خد فلوسك"
		]
	},
	{
		id: "drop-late-man",
		situation: "راجل نزل متأخر ومتضايق",
		voice: "man",
		lines: [
			"زهقتنا يا عم",
			"اتأخرت ليه يا ياسطي",
			"كنت هروح ماشي أسرع منك"
		]
	},
	{
		id: "drop-late-woman",
		situation: "بنت نزلت متأخرة ومتضايقة",
		voice: "woman",
		lines: [
			"زهقتنا يا عم",
			"اتأخرت أوي يا حبوب",
			"فلوسك اتفضل، بس المرة الجاية بدري"
		]
	},
	{
		id: "drop-late-crate",
		situation: "الطلب وصل متأخر",
		voice: "crate",
		lines: [
			"زهقتنا يا عم، الطلب اتأخر",
			"الكراتين وصلت متأخرة",
			"فلوسك من غير بقشيش"
		]
	},
	{
		id: "drop-late-hit-man",
		situation: "راجل نزل متأخر وفيه خبطات",
		voice: "man",
		lines: ["زهقتنا يا عم، التوكتوك بيرقص"]
	},
	{
		id: "drop-late-hit-woman",
		situation: "بنت نزلت متأخرة وفي خبطات",
		voice: "woman",
		lines: ["زهقتنا يا عم، والخبطات دي كمان"]
	},
	{
		id: "drop-late-hit-crate",
		situation: "البضاعة اتأخرت واتخلعت",
		voice: "crate",
		lines: ["زهقتنا يا عم، البضاعة اتخلعت"]
	},
	{
		id: "drop-late-horn-man",
		situation: "راجل نزل متأخر وأنت بتزمّر",
		voice: "man",
		lines: ["زهقتنا يا عم، بطّل زمارة"]
	},
	{
		id: "drop-late-horn-woman",
		situation: "بنت نزلت متأخرة وأنت بتزمّر",
		voice: "woman",
		lines: ["زهقتنا يا عم بالزمارة"]
	},
	{
		id: "drop-late-drift-man",
		situation: "راجل نزل متأخر بعد لفات",
		voice: "man",
		lines: ["زهقتنا يا عم من اللفات"]
	},
	{
		id: "drop-late-drift-woman",
		situation: "بنت نزلت متأخرة بعد لفات",
		voice: "woman",
		lines: ["زهقتنا يا عم، لفاتك طلّعت روحي"]
	},
	{
		id: "drop-hit-man",
		situation: "راجل نزل في الميعاد بس فيه خبطة",
		voice: "man",
		lines: ["متشكرين، بس التوكتوك بيرقص يا عم"]
	},
	{
		id: "drop-hit-woman",
		situation: "بنت نزلت في الميعاد بس فيه خبطة",
		voice: "woman",
		lines: ["متشكرين يا حبوب، بس الخبطة دي زيادة"]
	},
	{
		id: "drop-hit-crate",
		situation: "البضاعة وصلت بس اتزحلقت",
		voice: "crate",
		lines: ["وصلت، بس البضاعة اتزحلقت"]
	},
	{
		id: "drop-horn-man",
		situation: "راجل نزل وأنت كنت بتزمّر",
		voice: "man",
		lines: ["متشكرين، بس بطّل زمارة يا عم"]
	},
	{
		id: "drop-horn-woman",
		situation: "بنت نزلت وأنت كنت بتزمّر",
		voice: "woman",
		lines: ["متشكرين يا حبوب، بس الزمارة دي ليه"]
	},
	{
		id: "drop-drift-man",
		situation: "راجل نزل بعد لفات كتير",
		voice: "man",
		lines: ["متشكرين، بس اللفة دي مجنونة"]
	},
	{
		id: "drop-drift-woman",
		situation: "بنت نزلت بعد لفات كتير",
		voice: "woman",
		lines: ["متشكرين يا حبوب، لفاتك طلّعت روحي"]
	},
	{
		id: "drift-man",
		situation: "راجل معاك وأنت بتعمل انجراف",
		voice: "man",
		lines: [
			"يا نهار أسود، اللفة دي طلّعت روحي",
			"يا معلم التوكتوك بيطير",
			"بطني اتشقلبت من الانجراف"
		]
	},
	{
		id: "drift-woman",
		situation: "بنت معاكي وأنت بتعملي انجراف",
		voice: "woman",
		lines: [
			"يا حبوب اللفة دي مجنونة",
			"يا نهار أسود، أنا هقع",
			"انجراف إيه يا سواق، بطني اتلغبطت"
		]
	},
	{
		id: "drift-crate",
		situation: "البضاعة بتتزحلق في الانجراف",
		voice: "crate",
		lines: [
			"الكراتين بتطير يا معلم",
			"هدّي اللّف، البضاعة هتقع",
			"انجراف إيه ده على الطلب"
		]
	},
	{
		id: "swerve-man",
		situation: "راجل معاك وأنت بتغيّر الاتجاه بسرعة",
		voice: "man",
		lines: [
			"يا عم بتعرّج ليه",
			"يمين وشمال كده ليه يا معلم",
			"ثبّت التوكتوك يا ياسطي"
		]
	},
	{
		id: "swerve-woman",
		situation: "بنت معاكي وأنت بتغيّري الاتجاه بسرعة",
		voice: "woman",
		lines: [
			"بتلف يمين وشمال ليه يا حبوب",
			"يا نهار أسود، هدّي اللّف",
			"أنا دوخت، ثبّت العربية"
		]
	},
	{
		id: "swerve-crate",
		situation: "البضاعة بتترج في اللف السريع",
		voice: "crate",
		lines: [
			"يا عم بترج البضاعة ليه",
			"ثبّت العربية، الكراتين بتتنط",
			"اللف ده هيوقّع الطلب"
		]
	}
];
var BOOK = new Map(LINE_BOOK.map((card) => [card.id, card]));
var overrides = /* @__PURE__ */ new Map();
var WOMEN = [
	"أم علي",
	"نورا",
	"سلمى",
	"فاطمة",
	"دينا"
];
function riderVoice(name, haul = false) {
	if (haul) return "crate";
	return WOMEN.includes(name) ? "woman" : "man";
}
function pickupIsLate(waited, passed) {
	return passed || waited >= 20;
}
function tripIsLate(seconds, clock) {
	return clock > 0 && seconds >= clock * .72;
}
function tripShouldNag(seconds, clock) {
	return clock > 0 && seconds >= clock * .5 && seconds < clock;
}
function cleanLinePack(input) {
	const pack = {};
	if (!input || typeof input !== "object") return pack;
	for (const card of LINE_BOOK) {
		const raw = input[card.id];
		if (!Array.isArray(raw)) continue;
		const lines = raw.filter((line) => typeof line === "string").map((line) => line.replace(/\s+/g, " ").trim().slice(0, 80)).filter(Boolean).slice(0, 6);
		if (lines.length) pack[card.id] = lines;
	}
	return pack;
}
function applyLinePack(input) {
	overrides.clear();
	for (const [id, lines] of Object.entries(cleanLinePack(input))) overrides.set(id, lines);
}
function linesFor(id) {
	return overrides.get(id) ?? BOOK.get(id)?.lines ?? ["يا نهار أسود"];
}
function pick(id, salt) {
	const lines = linesFor(id);
	return lines[Math.abs(Math.trunc(salt)) % lines.length];
}
function boardLine(voice, late, salt) {
	return pick(`board-${late ? "late" : "ok"}-${voice}`, salt);
}
function hurryLine(voice, salt) {
	return pick(`hurry-${voice}`, salt);
}
function driftLine(voice, salt) {
	return pick(`drift-${voice}`, salt);
}
function swerveLine(voice, salt) {
	return pick(`swerve-${voice}`, salt);
}
function dropLine(voice, mood, salt) {
	if (mood.late && mood.hits > 0) return pick(`drop-late-hit-${voice}`, salt);
	if (mood.late && mood.horned && voice !== "crate") return pick(`drop-late-horn-${voice}`, salt);
	if (mood.late && mood.drifts > 1 && voice !== "crate") return pick(`drop-late-drift-${voice}`, salt);
	if (mood.late) return pick(`drop-late-${voice}`, salt);
	if (mood.hits > 0) return pick(`drop-hit-${voice}`, salt);
	if (mood.horned && voice !== "crate") return pick(`drop-horn-${voice}`, salt);
	if (mood.drifts > 2 && voice !== "crate") return pick(`drop-drift-${voice}`, salt);
	return pick(`drop-early-${voice}`, salt);
}
export { cleanLinePack as a, hurryLine as c, riderVoice as d, swerveLine as f, boardLine as i, linesFor as l, tripShouldNag as m, applyLinePack as n, driftLine as o, tripIsLate as p, authMiddleware as r, dropLine as s, LINE_BOOK as t, pickupIsLate as u };
