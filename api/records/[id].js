import { query } from "../../server/db.js";
import { handle, HttpError, json, requireSameOrigin, requireUser } from "../../server/http.js";

export const DELETE = handle(async (request) => {
  requireSameOrigin(request);
  const user = requireUser(request);
  const id = new URL(request.url, "http://localhost").pathname.split("/").pop();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new HttpError(400, "잘못된 기록 번호입니다.");
  const rows = await query("delete from attendance_records where id = $1 and is_demo = $2 returning id", [id, user.role === "demo"]);
  if (rows.length === 0) throw new HttpError(404, "기록을 찾을 수 없습니다.");
  return json({ deleted: true });
});
