import { getAdmin } from "../../server/auth.js";
import { handle, json } from "../../server/http.js";

export const GET = handle(async (request) => json({ user: getAdmin(request) }));
