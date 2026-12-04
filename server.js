const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const mysql = require("mysql2/promise");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const MODELS = {
  "gpt-6-sol": { label: "Komok 1", hint: "coding core" },
  "gpt-6-luna": { label: "Komok 1 Balanced", hint: "everyday work" },
  "gpt-5-mini": { label: "Komok 1 Fast", hint: "quick answers" },
  "komok-2": { label: "Komok 2", hint: "files, presentations & computer", underlying: "gpt-6-sol" },
};

let pool;
function db() {
  if (!pool) {
    const url = process.env.DATABASE_URL || process.env.DRIZZLE_DATABASE_URL;
    if (!url) throw new Error("Managed database is not configured.");
    /* TiDB Cloud требует TLS; для остальных MySQL — обычное подключение. */
    const host = new URL(url).hostname;
    const ssl = host.endsWith(".tidbcloud.com") ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined;
    pool = mysql.createPool({ uri: url, ...(ssl ? { ssl } : {}), waitForConnections: true, connectionLimit: 8, maxIdle: 4, idleTimeout: 240000, enableKeepAlive: true });
  }
  return pool;
}
/* CORS: фронт на GitHub Pages ходит в этот API с другого домена. */
const ALLOWED_ORIGINS = ["https://stoping0.github.io", "https://komok-ai.netlify.app"];
function corsHeaders(req) { const origin = req.headers.origin || ""; const headers = { Vary: "Origin" }; if (ALLOWED_ORIGINS.includes(origin)) { headers["Access-Control-Allow-Origin"] = origin; headers["Access-Control-Allow-Credentials"] = "true"; } return headers; }
async function initDb() {
  const connection = await db().getConnection();
  try {
    await connection.query(`CREATE TABLE IF NOT EXISTS users (id CHAR(36) PRIMARY KEY, email VARCHAR(320) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL, avatar_json TEXT NOT NULL, password_salt CHAR(32) NOT NULL, password_hash CHAR(128) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    await connection.query(`CREATE TABLE IF NOT EXISTS sessions (id CHAR(64) PRIMARY KEY, user_id CHAR(36) NOT NULL, expires_at DATETIME NOT NULL, INDEX(user_id), INDEX(expires_at))`);
    await connection.query(`CREATE TABLE IF NOT EXISTS agents (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, name VARCHAR(120) NOT NULL, avatar VARCHAR(16) NOT NULL, model VARCHAR(80) NOT NULL, instructions TEXT, color_index INT DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(user_id))`);
    await connection.query(`CREATE TABLE IF NOT EXISTS chats (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, agent_id CHAR(36) NULL, title VARCHAR(180) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX(user_id), INDEX(agent_id))`);
    await connection.query(`CREATE TABLE IF NOT EXISTS messages (id BIGINT AUTO_INCREMENT PRIMARY KEY, chat_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, role VARCHAR(16) NOT NULL, content MEDIUMTEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(chat_id), INDEX(user_id))`);
  } finally { connection.release(); }
}

function parseCookies(req) { return Object.fromEntries(String(req.headers.cookie || "").split(";").filter(Boolean).map((part) => { const i = part.indexOf("="); return [part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim())]; })); }
function cookie(name, value, maxAge, req) { const https = String(req.headers["x-forwarded-proto"] || "").split(",")[0] === "https" || process.env.NODE_ENV === "production"; return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=${https ? "None" : "Lax"}${https ? "; Secure" : ""}`; }
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) { return { salt, hash: crypto.scryptSync(password, salt, 64).toString("hex") }; }
function passwordMatches(password, record) { const derived = crypto.scryptSync(password, record.password_salt, 64); return crypto.timingSafeEqual(derived, Buffer.from(record.password_hash, "hex")); }
function avatarFor(email) { const colors = ["#2858d8", "#7458d8", "#0a8f82", "#d4644c", "#c28a1a"]; const index = [...email].reduce((sum, char) => sum + char.charCodeAt(0), 0) % colors.length; return { initials: email.slice(0, 2).toUpperCase(), color: colors[index] }; }
function publicUser(row) { return row ? { id: row.id, email: row.email, name: row.name, avatar: typeof row.avatar_json === "string" ? JSON.parse(row.avatar_json) : row.avatar_json } : null; }
async function userFromRequest(req) { const bearer = req.headers.authorization && req.headers.authorization.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null; const token = bearer || parseCookies(req).komok_session; if (!token) return null; const [rows] = await db().query("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at > NOW()", [token]); return rows[0] || null; }
function json(res, status, data, headers = {}) { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...(res._cors || {}), ...headers }); res.end(JSON.stringify(data)); }
function readBody(req) { return new Promise((resolve, reject) => { let raw = ""; req.on("data", (chunk) => { raw += chunk; if (raw.length > 2 * 1024 * 1024) reject(new Error("Payload too large")); }); req.on("end", () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error("Invalid JSON")); } }); req.on("error", reject); }); }
async function callKomok(messages, model, agentInstructions) {
  const base = String(process.env.BUILT_IN_FORGE_API_URL || "").replace(/\/+$/, ""); const key = String(process.env.BUILT_IN_FORGE_API_KEY || "");
  if (!base || !key) throw new Error("Серверный LLM runtime ещё не подключён к Preview.");
  const endpoint = base.endsWith("/v1") ? `${base}/chat/completions` : `${base}/v1/chat/completions`;
  const response = await fetch(endpoint, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: (MODELS[model] && MODELS[model].underlying) || (MODELS[model] ? model : "gpt-6-sol"), messages: [{ role: "system", content: (model === "komok-2" ? "Ты — Komok 2, умный агент komok.ai: работаешь на виртуальном компьютере, создаёшь файлы и презентации. Когда пользователь просит файл, документ или презентацию — отдай его содержимое в блоке ```file:имя.расширение с кодом внутри, а презентацию — в блоке ```presentation:название, слайды разделяй строкой --- (каждый слайд: заголовок и 3–5 коротких пунктов). Отвечай на языке пользователя, конкретно и без воды." : "Ты — Komok 1, спокойный и сильный ассистент komok.ai. Отвечай на языке пользователя, конкретно и без воды. Для кода давай рабочий пример и короткое объяснение. Если уместна таблица — используй Markdown-таблицу. Когда пользователь просит файл, документ или презентацию — никогда не говори, что не можешь: отдай содержимое в блоке ```file:имя.расширение с кодом внутри, презентацию — в блоке ```presentation:название, слайды разделяй строкой ---. Пользовательский агент может задавать дополнительные безопасные инструкции.") }, ...(agentInstructions ? [{ role: "system", content: `Инструкции пользовательского агента:\n${agentInstructions}` }] : []), ...messages.slice(-24)], max_tokens: model === "komok-2" ? 3000 : 1400 }) });
  const data = await response.json().catch(() => ({})); if (!response.ok || data.error) throw new Error((data.error && data.error.message) || data.error || `LLM runtime returned ${response.status}`); const choices = data.choices || []; const message = choices[0] && choices[0].message; const content = message && message.content; if (!content) throw new Error("Komok 1 не вернула текстовый ответ."); return content;
}
function serveStatic(req, res, pathname) { const requested = pathname === "/" || pathname === "/ios" || pathname === "/ios/" ? "/index.html" : pathname; const filePath = path.normalize(path.join(ROOT, requested)); if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return json(res, 404, { error: "Not found" }); const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8" }; res.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "application/octet-stream", "Cache-Control": "no-cache" }); fs.createReadStream(filePath).pipe(res); }

/* Прокси-режим: если задан MANAGED_BACKEND_ORIGIN, весь /api/* уходит в Manus-бэкенд
   (там живут пользователи, чаты и LLM), а своя база не нужна. Кука сессии переписывается
   в SameSite=None и без Domain, чтобы браузер принял её на нашем домене и отправлял
   с GitHub Pages. */
const MANAGED_BACKEND_ORIGIN = String(process.env.MANAGED_BACKEND_ORIGIN || "").replace(/\/+$/, "");
async function proxyToManagedBackend(req, res, url) {
  const headers = new Headers();
  const cookie = req.headers.cookie; if (cookie) headers.set("cookie", cookie);
  const contentType = req.headers["content-type"]; if (contentType) headers.set("content-type", contentType);
  const init = { method: req.method, headers, redirect: "manual" };
  if (req.method !== "GET" && req.method !== "HEAD") { const chunks = []; for await (const chunk of req) chunks.push(chunk); init.body = Buffer.concat(chunks); }
  const upstream = await fetch(`${MANAGED_BACKEND_ORIGIN}${url.pathname}${url.search}`, init);
  const responseHeaders = { "Cache-Control": "no-store", ...(res._cors || {}) };
  const upstreamType = upstream.headers.get("content-type"); if (upstreamType) responseHeaders["Content-Type"] = upstreamType;
  const upstreamCookie = upstream.headers.get("set-cookie");
  if (upstreamCookie) { let fixed = (/SameSite=/i.test(upstreamCookie) ? upstreamCookie.replace(/SameSite=[^;]+/i, "SameSite=None") : `${upstreamCookie}; SameSite=None`); if (!/;\s*Secure(\s|;|$)/i.test(fixed)) fixed += "; Secure"; responseHeaders["Set-Cookie"] = fixed.replace(/;\s*Domain=[^;]+/gi, ""); } // SameSite=None без Secure браузер выбрасывает — вход «не держится».
  const body = Buffer.from(await upstream.arrayBuffer());
  res.writeHead(upstream.status, responseHeaders); res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  res._cors = corsHeaders(req);
  if (req.method === "OPTIONS") { res.writeHead(204, { ...res._cors, "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400" }); return res.end(); }
  if (MANAGED_BACKEND_ORIGIN && url.pathname.startsWith("/api/")) { try { return await proxyToManagedBackend(req, res, url); } catch (error) { console.error("proxy error", error); return json(res, 502, { error: "Бэкенд временно недоступен." }); } }
  try {
    if (url.pathname === "/_app/health") return json(res, 200, { ok: true, service: "komok-ai" });
    if (url.pathname === "/api/models" && req.method === "GET") return json(res, 200, { models: Object.entries(MODELS).map(([id, value]) => ({ id, ...value })) });
    if (url.pathname === "/api/me" && req.method === "GET") return json(res, 200, { user: publicUser(await userFromRequest(req)) });
    if (url.pathname === "/api/logout" && req.method === "POST") { const token = parseCookies(req).komok_session; if (token) await db().query("DELETE FROM sessions WHERE id=?", [token]); return json(res, 200, { ok: true }, { "Set-Cookie": cookie("komok_session", "", 0, req) }); }
    if (url.pathname === "/api/auth/email" && req.method === "POST") {
      const body = await readBody(req); const email = String(body.email || "").trim().toLowerCase(); const password = String(body.password || ""); const mode = body.mode === "signup" ? "signup" : "signin";
      if (!/^\S+@\S+\.\S+$/.test(email)) return json(res, 400, { error: "Введите корректный email." }); if (password.length < 8) return json(res, 400, { error: "Пароль должен быть не короче 8 символов." });
      let [rows] = await db().query("SELECT * FROM users WHERE email=? LIMIT 1", [email]); let record = rows[0];
      if (mode === "signup") { if (record) return json(res, 409, { error: "Этот email уже зарегистрирован. Войдите в аккаунт." }); const auth = hashPassword(password); record = { id: crypto.randomUUID(), email, name: email.split("@")[0], avatar_json: JSON.stringify(avatarFor(email)), ...auth }; await db().query("INSERT INTO users (id,email,name,avatar_json,password_salt,password_hash) VALUES (?,?,?,?,?,?)", [record.id, record.email, record.name, record.avatar_json, record.salt, record.hash]); }
      else if (!record || !passwordMatches(password, record)) return json(res, 401, { error: "Неверный email или пароль." });
      const token = crypto.randomBytes(32).toString("hex"); await db().query("INSERT INTO sessions (id,user_id,expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))", [token, record.id]); return json(res, 200, { user: publicUser(record), token }, { "Set-Cookie": cookie("komok_session", token, 60 * 60 * 24 * 30, req) });
    }
    const user = await userFromRequest(req); if (["/api/agents", "/api/chats", "/api/chat"].some((p) => url.pathname.startsWith(p)) && !user) return json(res, 401, { error: "Сначала войдите по email." });
    if (url.pathname === "/api/agents" && req.method === "GET") { const [rows] = await db().query("SELECT id,name,avatar,model,instructions,color_index AS colorIndex,created_at AS createdAt FROM agents WHERE user_id=? ORDER BY created_at ASC", [user.id]); return json(res, 200, { agents: rows }); }
    if (url.pathname === "/api/agents" && req.method === "POST") { const b = await readBody(req); const agent = { id: crypto.randomUUID(), name: String(b.name || "Новый агент").slice(0, 120), avatar: String(b.avatar || "◒").slice(0, 16), model: MODELS[b.model] ? b.model : "gpt-6-sol", instructions: String(b.instructions || "").slice(0, 6000), colorIndex: Number(b.colorIndex || 0) }; await db().query("INSERT INTO agents (id,user_id,name,avatar,model,instructions,color_index) VALUES (?,?,?,?,?,?,?)", [agent.id, user.id, agent.name, agent.avatar, agent.model, agent.instructions, agent.colorIndex]); return json(res, 201, { agent }); }
    if (url.pathname === "/api/agents" && req.method === "PATCH") { const b = await readBody(req); await db().query("UPDATE agents SET model=?,name=?,instructions=? WHERE id=? AND user_id=?", [MODELS[b.model] ? b.model : "gpt-6-sol", String(b.name || "").slice(0, 120), String(b.instructions || "").slice(0, 6000), b.id, user.id]); return json(res, 200, { ok: true }); }
    if (url.pathname === "/api/chats" && req.method === "GET") { const [chats] = await db().query("SELECT id,agent_id AS agentId,title,created_at AS createdAt,updated_at AS updatedAt FROM chats WHERE user_id=? ORDER BY updated_at DESC LIMIT 50", [user.id]); for (const chat of chats) { const [messages] = await db().query("SELECT role,content FROM messages WHERE chat_id=? AND user_id=? ORDER BY id ASC", [chat.id, user.id]); chat.messages = messages; } return json(res, 200, { chats }); }
    if (url.pathname === "/api/chats" && req.method === "POST") { const b = await readBody(req); const id = String(b.id || crypto.randomUUID()); await db().query("INSERT INTO chats (id,user_id,agent_id,title) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title), agent_id=VALUES(agent_id)", [id, user.id, b.agentId || null, String(b.title || "Новый разговор").slice(0, 180)]); return json(res, 201, { id }); }
    if (url.pathname === "/api/chat" && req.method === "POST") { const b = await readBody(req); const messages = Array.isArray(b.messages) ? b.messages.filter((m) => ["user", "assistant"].includes(m.role) && typeof m.content === "string").map((m) => ({ role: m.role, content: m.content.slice(0, 12000) })) : []; if (!messages.length) return json(res, 400, { error: "Сообщение не найдено." }); const chatId = String(b.chatId || crypto.randomUUID()); await db().query("INSERT INTO chats (id,user_id,agent_id,title) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title), agent_id=VALUES(agent_id)", [chatId, user.id, b.agentId || null, String(b.title || "Новый разговор").slice(0, 180)]); const userMessages = messages.filter((m) => m.role === "user"); const lastUser = userMessages[userMessages.length - 1]; if (lastUser) await db().query("INSERT INTO messages (chat_id,user_id,role,content) VALUES (?,?,?,?)", [chatId, user.id, "user", lastUser.content]); const answer = await callKomok(messages, MODELS[b.model] ? b.model : "gpt-6-sol", String(b.agentInstructions || "").slice(0, 6000)); await db().query("INSERT INTO messages (chat_id,user_id,role,content) VALUES (?,?,?,?)", [chatId, user.id, "assistant", answer]); return json(res, 200, { chatId, message: { role: "assistant", content: answer } }); }
    if (req.method === "GET") return serveStatic(req, res, url.pathname); return json(res, 404, { error: "Not found" });
  } catch (error) { console.error(error); return json(res, 500, { error: error.message || "Внутренняя ошибка сервера." }); }
});

/* В прокси-режиме своя база не нужна — сервер стартует без initDb. */
const start = MANAGED_BACKEND_ORIGIN ? Promise.resolve() : initDb();
start.then(() => server.listen(PORT, "0.0.0.0", () => console.log(`komok.ai listening on ${PORT}${MANAGED_BACKEND_ORIGIN ? ` (proxy to ${MANAGED_BACKEND_ORIGIN})` : ""}`))).catch((error) => { console.error("Database initialization failed", error); process.exit(1); });
