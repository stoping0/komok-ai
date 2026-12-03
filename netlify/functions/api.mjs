import crypto from "node:crypto";
import mysql from "mysql2/promise";

const MODELS = { "gpt-6-sol": "Komok 1", "gpt-6-luna": "Komok 1 Balanced", "gpt-5-mini": "Komok 1 Fast", "komok-2": "Komok 2" };
let pool;
const MANAGED_BACKEND_ORIGIN = "https://komok-ifw4vnj5.manus.space";
function env(name) { return (globalThis.Netlify && Netlify.env.get(name)) || process.env[name] || ""; }
function db() { if (!pool) pool = mysql.createPool({ uri: env("DATABASE_URL"), waitForConnections: true, connectionLimit: 4, maxIdle: 2, idleTimeout: 240000 }); return pool; }
function cookies(req) { return Object.fromEntries((req.headers.get("cookie") || "").split(";").filter(Boolean).map((part) => { const i = part.indexOf("="); return [part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim())]; })); }
function response(data, status = 200, headers = {}) { return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } }); }
function setCookie(token, clear = false) { return `komok_session=${encodeURIComponent(token)}; Max-Age=${clear ? 0 : 2592000}; Path=/; HttpOnly; SameSite=None; Secure`; }
/* CORS для GitHub Pages: фронт на stoping0.github.io ходит в этот API напрямую.
   Куки сессии должны быть SameSite=None, иначе браузер не отправит их с другого домена. */
const ALLOWED_ORIGINS = ["https://stoping0.github.io", "https://komok-ai.netlify.app"];
function corsHeaders(req) { const origin = req.headers.get("origin") || ""; const headers = { "Vary": "Origin" }; if (ALLOWED_ORIGINS.includes(origin)) { headers["Access-Control-Allow-Origin"] = origin; headers["Access-Control-Allow-Credentials"] = "true"; } return headers; }
function userView(row) { return row ? { id: row.id, email: row.email, name: row.name, avatar: JSON.parse(row.avatar_json) } : null; }
async function proxyToManagedBackend(req, path, cors = {}) {
  const source = new URL(req.url);
  const headers = new Headers();
  const cookie = req.headers.get("cookie");
  const contentType = req.headers.get("content-type");
  if (cookie) headers.set("cookie", cookie);
  if (contentType) headers.set("content-type", contentType);
  const init = { method: req.method, headers, redirect: "manual" };
  if (req.method !== "GET" && req.method !== "HEAD") init.body = await req.arrayBuffer();
  const upstream = await fetch(`${MANAGED_BACKEND_ORIGIN}${path}${source.search}`, init);
  const responseHeaders = new Headers();
  ["content-type", "cache-control"].forEach((name) => { const value = upstream.headers.get(name); if (value) responseHeaders.set(name, value); });
  const upstreamCookie = upstream.headers.get("set-cookie");
  if (upstreamCookie) { let fixed = /SameSite=/i.test(upstreamCookie) ? upstreamCookie.replace(/SameSite=[^;]+/i, "SameSite=None") : `${upstreamCookie}; SameSite=None`; if (!/;\s*Secure(\s|;|$)/i.test(fixed)) fixed += "; Secure"; responseHeaders.set("set-cookie", fixed.replace(/;\s*Domain=[^;]+/gi, "")); } // SameSite=None без Secure браузер выбрасывает — вход «не держится».
  Object.entries(cors).forEach(([name, value]) => responseHeaders.set(name, value));
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) { return { salt, hash: crypto.scryptSync(password, salt, 64).toString("hex") }; }
function avatarFor(email) { const colors = ["#2858d8", "#7458d8", "#0a8f82", "#d4644c", "#c28a1a"]; const n = [...email].reduce((sum, char) => sum + char.charCodeAt(0), 0) % colors.length; return { initials: email.slice(0, 2).toUpperCase(), color: colors[n] }; }
async function currentUser(req) { const token = cookies(req).komok_session; if (!token) return null; const [rows] = await db().query("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at > NOW()", [token]); return rows[0] || null; }
async function answerKomok(messages, model, instructions) { const base = env("BUILT_IN_FORGE_API_URL").replace(/\/+$/, ""); const key = env("BUILT_IN_FORGE_API_KEY"); if (!base || !key) throw new Error("Серверный LLM runtime ещё не подключён к Netlify."); const r = await fetch(`${base}/v1/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: model === "komok-2" ? "gpt-6-sol" : (MODELS[model] ? model : "gpt-6-sol"), messages: [{ role: "system", content: (model === "komok-2" ? "Ты — Komok 2, умный агент komok.ai: работаешь на виртуальном компьютере, создаёшь файлы и презентации. Когда пользователь просит файл, документ или презентацию — отдай его содержимое в блоке ```file:имя.расширение с кодом внутри, а презентацию — в блоке ```presentation:название, слайды разделяй строкой --- (каждый слайд: заголовок и 3–5 коротких пунктов). Отвечай на языке пользователя, конкретно и без воды." : "Ты — Komok 1. Отвечай на языке пользователя, конкретно и без воды. Для кода давай рабочий пример, для сравнений используй Markdown-таблицы.") }, ...(instructions ? [{ role: "system", content: `Инструкции агента:\n${instructions}` }] : []), ...messages.slice(-24)], max_tokens: model === "komok-2" ? 3000 : 1400 }) }); const data = await r.json().catch(() => ({})); if (!r.ok || data.error) throw new Error((data.error && data.error.message) || data.error || `LLM runtime returned ${r.status}`); const choices = data.choices || []; const message = choices[0] && choices[0].message; if (!message || !message.content) throw new Error("Komok 1 не вернула текстовый ответ."); return message.content; }

export default async (req) => {
  const requestPath = new URL(req.url).pathname;
  const path = requestPath.startsWith("/api/") ? requestPath : requestPath.replace(/^\/\.netlify\/functions\/api/, "/api") || "/api";
  const cors = corsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400" } });
  const respond = (data, status = 200, headers = {}) => response(data, status, { ...cors, ...headers });
  try {
    if (!env("DATABASE_URL")) return proxyToManagedBackend(req, path, cors);
    if (path === "/api/models" && req.method === "GET") return respond({ models: Object.entries(MODELS).map(([id, label]) => ({ id, label })) });
    if (path === "/api/me" && req.method === "GET") return respond({ user: userView(await currentUser(req)) });
    if (path === "/api/logout" && req.method === "POST") { const token = cookies(req).komok_session; if (token) await db().query("DELETE FROM sessions WHERE id=?", [token]); return respond({ ok: true }, 200, { "Set-Cookie": setCookie("", true) }); }
    if (path === "/api/auth/email" && req.method === "POST") { const body = await req.json(); const email = String(body.email || "").trim().toLowerCase(); const password = String(body.password || ""); if (!/^\S+@\S+\.\S+$/.test(email)) return respond({ error: "Введите корректный email." }, 400); if (password.length < 8) return respond({ error: "Пароль должен быть не короче 8 символов." }, 400); const [rows] = await db().query("SELECT * FROM users WHERE email=? LIMIT 1", [email]); let row = rows[0]; if (body.mode === "signup") { if (row) return respond({ error: "Этот email уже зарегистрирован. Войдите в аккаунт." }, 409); const auth = hashPassword(password); row = { id: crypto.randomUUID(), email, name: email.split("@")[0], avatar_json: JSON.stringify(avatarFor(email)), password_salt: auth.salt, password_hash: auth.hash }; await db().query("INSERT INTO users (id,email,name,avatar_json,password_salt,password_hash) VALUES (?,?,?,?,?,?)", [row.id, row.email, row.name, row.avatar_json, row.password_salt, row.password_hash]); } else { const derived = row && crypto.scryptSync(password, row.password_salt, 64); if (!row || !crypto.timingSafeEqual(derived, Buffer.from(row.password_hash, "hex"))) return respond({ error: "Неверный email или пароль." }, 401); } const token = crypto.randomBytes(32).toString("hex"); await db().query("INSERT INTO sessions (id,user_id,expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))", [token, row.id]); return respond({ user: userView(row) }, 200, { "Set-Cookie": setCookie(token) }); }
    const user = await currentUser(req); if (!user) return respond({ error: "Сначала войдите по email." }, 401);
    if (path === "/api/agents" && req.method === "GET") { const [agents] = await db().query("SELECT id,name,avatar,model,instructions,color_index AS colorIndex,created_at AS createdAt FROM agents WHERE user_id=? ORDER BY created_at ASC", [user.id]); return respond({ agents }); }
    if (path === "/api/agents" && req.method === "POST") { const b = await req.json(); const agent = { id: crypto.randomUUID(), name: String(b.name || "Новый агент").slice(0, 120), avatar: String(b.avatar || "◒").slice(0, 16), model: MODELS[b.model] ? b.model : "gpt-6-sol", instructions: String(b.instructions || "").slice(0, 6000), colorIndex: Number(b.colorIndex || 0) }; await db().query("INSERT INTO agents (id,user_id,name,avatar,model,instructions,color_index) VALUES (?,?,?,?,?,?,?)", [agent.id, user.id, agent.name, agent.avatar, agent.model, agent.instructions, agent.colorIndex]); return respond({ agent }, 201); }
    if (path === "/api/agents" && req.method === "PATCH") { const b = await req.json(); await db().query("UPDATE agents SET model=?,name=?,instructions=? WHERE id=? AND user_id=?", [MODELS[b.model] ? b.model : "gpt-6-sol", String(b.name || "").slice(0, 120), String(b.instructions || "").slice(0, 6000), b.id, user.id]); return respond({ ok: true }); }
    if (path === "/api/chats" && req.method === "GET") { const [chats] = await db().query("SELECT id,agent_id AS agentId,title,created_at AS createdAt,updated_at AS updatedAt FROM chats WHERE user_id=? ORDER BY updated_at DESC LIMIT 50", [user.id]); for (const chat of chats) { const [messages] = await db().query("SELECT role,content FROM messages WHERE chat_id=? AND user_id=? ORDER BY id ASC", [chat.id, user.id]); chat.messages = messages; } return respond({ chats }); }
    if (path === "/api/chats" && req.method === "POST") { const b = await req.json(); const id = String(b.id || crypto.randomUUID()); await db().query("INSERT INTO chats (id,user_id,agent_id,title) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),agent_id=VALUES(agent_id)", [id, user.id, b.agentId || null, String(b.title || "Новый разговор").slice(0, 180)]); return respond({ id }, 201); }
    if (path === "/api/chat" && req.method === "POST") { const b = await req.json(); const messages = Array.isArray(b.messages) ? b.messages.filter((m) => ["user", "assistant"].includes(m.role) && typeof m.content === "string").map((m) => ({ role: m.role, content: m.content.slice(0, 12000) })) : []; if (!messages.length) return respond({ error: "Сообщение не найдено." }, 400); const chatId = String(b.chatId || crypto.randomUUID()); await db().query("INSERT INTO chats (id,user_id,agent_id,title) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),agent_id=VALUES(agent_id)", [chatId, user.id, b.agentId || null, String(b.title || "Новый разговор").slice(0, 180)]); const users = messages.filter((m) => m.role === "user"); const last = users[users.length - 1]; if (last) await db().query("INSERT INTO messages (chat_id,user_id,role,content) VALUES (?,?,?,?)", [chatId, user.id, "user", last.content]); const answer = await answerKomok(messages, b.model, String(b.agentInstructions || "").slice(0, 6000)); await db().query("INSERT INTO messages (chat_id,user_id,role,content) VALUES (?,?,?,?)", [chatId, user.id, "assistant", answer]); return respond({ chatId, message: { role: "assistant", content: answer } }); }
    return respond({ error: "Not found" }, 404);
  } catch (error) { console.error(error); return respond({ error: error.message || "Внутренняя ошибка сервера." }, 500); }
};
