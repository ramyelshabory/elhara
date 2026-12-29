import { o as __toESM } from "../_runtime.mjs";
import { d as useNavigate, p as require_jsx_runtime, qt as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as signIn, t as authClient } from "./client-LM-FwMph.mjs";
import { t as GROK_PROVIDERS } from "./server-ckEq3wnU.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-EXOe0UZB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	const navigate = useNavigate();
	const [mode, setMode] = (0, import_react.useState)("up");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		setError("");
		const result = mode === "up" ? await authClient.signUp.email({
			email,
			password,
			name: name || email.split("@")[0] || "سواق"
		}) : await authClient.signIn.email({
			email,
			password
		});
		setBusy(false);
		if (result.error) {
			setError(result.error.message || "الحساب مش تمام، جرّب تاني");
			return;
		}
		await navigate({ to: "/" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-[#12141a] p-4 text-[#f7f1e6]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm space-y-4 rounded-2xl border border-[#f2c14e]/40 bg-[#1b1714] p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#e7d3b0]",
					children: "سباق الحارة"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold",
					children: mode === "up" ? "سجّل حساب" : "ادخل حسابك"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-[#e7d3b0]",
					children: "الحساب هو اللي يقدر يغيّر جمل الزباين ويحفظها."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-2",
						onSubmit: submit,
						children: [
							mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded-xl bg-[#12100e] px-3 py-2",
								placeholder: "اسمك",
								value: name,
								onChange: (event) => setName(event.target.value)
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded-xl bg-[#12100e] px-3 py-2",
								type: "email",
								required: true,
								placeholder: "الإيميل",
								value: email,
								onChange: (event) => setEmail(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded-xl bg-[#12100e] px-3 py-2",
								type: "password",
								required: true,
								minLength: 8,
								placeholder: "الباسورد",
								value: password,
								onChange: (event) => setPassword(event.target.value)
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-[#e07a32]",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: "w-full rounded-xl bg-[#f2c14e] px-4 py-2 font-extrabold text-[#12100e]",
								children: busy ? "استنى..." : mode === "up" ? "سجّل" : "ادخل"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-[#e7d3b0]",
						onClick: () => setMode(mode === "up" ? "in" : "up"),
						children: mode === "up" ? "عندك حساب؟ ادخل" : "لسه جديد؟ سجّل"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => signIn(provider.providerId, { callbackURL: "/" }),
							className: "w-full rounded-xl border border-[#f2c14e]/40 px-4 py-2",
							children: ["كمّل بـ ", provider.label]
						}, provider.providerId))
					})
				] })
			]
		})
	});
}
export { Login as component };
