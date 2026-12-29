import { clearCookie } from "../../server/auth.js";
import { handle, json, requireSameOrigin } from "../../server/http.js";

export const POST = handle(async (request) => {
  requireSameOrigin(request);
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
});
