import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { a as cleanLinePack, r as authMiddleware } from "./rider-lines-CUf0Z0Br.mjs";
import { r as getSql } from "./db-U57qP9Zy.mjs";
// node_modules/.nitro/vite/services/ssr/assets/line-store-D-8NGS8K.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var loadRiderLines_createServerFn_handler = createServerRpc({
	id: "77923dc0e96a5a1f83c78b18f7993f339df693f1556754ef1a559d3cfbf99ae4",
	name: "loadRiderLines",
	filename: "src/game/line-store.ts"
}, (opts) => loadRiderLines.__executeServer(opts));
var loadRiderLines = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadRiderLines_createServerFn_handler, async ({ context }) => {
	const raw = (await (await getSql())`select pack from rider_lines where user_id = ${context.userId} limit 1`)[0]?.pack;
	if (!raw) return {};
	try {
		return cleanLinePack(JSON.parse(raw));
	} catch {
		return {};
	}
});
var saveRiderLines_createServerFn_handler = createServerRpc({
	id: "b1ea9eec41f7eac6b7e17c45adb2775e56af4a2934a66ab3f72dad490274af7e",
	name: "saveRiderLines",
	filename: "src/game/line-store.ts"
}, (opts) => saveRiderLines.__executeServer(opts));
var saveRiderLines = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => cleanLinePack(input)).handler(saveRiderLines_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const body = JSON.stringify(data);
	await sql`insert into rider_lines (user_id, pack) values (${context.userId}, ${body})
      on conflict (user_id) do update set pack = excluded.pack, updated_at = now()`;
	return data;
});
export { loadRiderLines_createServerFn_handler, saveRiderLines_createServerFn_handler };
