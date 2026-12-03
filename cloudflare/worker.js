// Cloudflare Worker: прокси для komok-ai (альтернатива Render, бесплатный тариф без карты).
// Статика живёт на GitHub Pages, весь /api/* уходит в Manus-бэкенд, где
// пользователи, чаты и LLM. Кука сессии переписывается так, чтобы браузер
// точно её принял на домене воркера и отправлял с Pages:
// SameSite=None ОБЯЗАТЕЛЬНО идёт вместе с Secure — без Secure браузеры
// (Chrome, Safari) молча выбрасывают куку, и вход «не держится»:
// логин проходит, а следующий /api/me уже возвращает user: null.
// Domain убираем, Path оставляем, все Set-Cookie сохраняем, а не только первую.
const MANAGED_BACKEND_ORIGIN = "https://komok-ifw4vnj5.manus.space";
const ALLOWED_ORIGINS = ["https://stoping0.github.io", "https://komok-ai.netlify.app", "https://komok-ai.run.place"];

function fixSessionCookie(cookie) {
  let fixed = cookie;
  if (/SameSite=/i.test(fixed)) fixed = fixed.replace(/SameSite=[^;]+/i, "SameSite=None");
  else fixed += "; SameSite=None";
  if (!/;\s*Secure(\s|;|$)/i.test(fixed)) fixed += "; Secure";
  return fixed.replace(/;\s*Domain=[^;]+/gi, "");
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = { Vary: "Origin" };
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }
  return headers;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const cors = corsHeaders(request);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400" } });
    }
    if (url.pathname === "/_app/health") {
      return Response.json({ ok: true, service: "komok-ai-worker" }, { headers: cors });
    }
    // Проксируем только /api/*; статика живёт на GitHub Pages.
    if (!url.pathname.startsWith("/api/")) {
      return Response.json({ error: "Not found" }, { status: 404, headers: cors });
    }
    const headers = new Headers();
    const cookie = request.headers.get("Cookie");
    if (cookie) headers.set("Cookie", cookie);
    const authorization = request.headers.get("Authorization");
    if (authorization) headers.set("Authorization", authorization);
    const contentType = request.headers.get("Content-Type");
    if (contentType) headers.set("Content-Type", contentType);
    const init = { method: request.method, headers, redirect: "manual" };
    if (request.method !== "GET" && request.method !== "HEAD") init.body = await request.arrayBuffer();
    const upstream = await fetch(`${MANAGED_BACKEND_ORIGIN}${url.pathname}${url.search}`, init);
    const responseHeaders = new Headers({ "Cache-Control": "no-store", ...cors });
    const upstreamType = upstream.headers.get("Content-Type");
    if (upstreamType) responseHeaders.set("Content-Type", upstreamType);
    const upstreamCookies = typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : (upstream.headers.get("Set-Cookie") ? [upstream.headers.get("Set-Cookie")] : []);
    for (const upstreamCookie of upstreamCookies) {
      responseHeaders.append("Set-Cookie", fixSessionCookie(upstreamCookie));
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  },
};
