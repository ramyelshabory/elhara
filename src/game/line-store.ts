import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { cleanLinePack } from "./rider-lines";

export const loadRiderLines = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ pack: string }>`select pack from rider_lines where user_id = ${context.userId} limit 1`;
    const raw = rows[0]?.pack;
    if (!raw) return {};
    try {
      return cleanLinePack(JSON.parse(raw));
    } catch {
      return {};
    }
  });

export const saveRiderLines = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => cleanLinePack(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const body = JSON.stringify(data);
    await sql`insert into rider_lines (user_id, pack) values (${context.userId}, ${body})
      on conflict (user_id) do update set pack = excluded.pack, updated_at = now()`;
    return data;
  });
