const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const SPARKLE_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.1 6.4L21 11l-6.9 2.6L12 20l-2.1-6.4L3 11l6.9-2.6z"/></svg>';
const AVATAR_ICONS = {
  /* Новые лица агентов: синий круг, зелёный шестиугольник, фиолетовая капсула, синее облако */
  "circle": '<svg class="agent-face" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="av-grad-circle" cx="35%" cy="28%" r="80%"><stop offset="0%" stop-color="#9fd8ff"/><stop offset="45%" stop-color="#4aa8ff"/><stop offset="100%" stop-color="#2b7de9"/></radialGradient></defs><circle cx="24" cy="24" r="21" fill="url(#av-grad-circle)"/><g fill="#141414"><rect x="15.2" y="17" width="5.6" height="13" rx="2.8" transform="rotate(12 18 23.5)"/><rect x="27.2" y="17" width="5.6" height="13" rx="2.8" transform="rotate(12 30 23.5)"/></g></svg>',
  "hex": '<svg class="agent-face" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="av-grad-hex" cx="35%" cy="28%" r="80%"><stop offset="0%" stop-color="#8ff2d8"/><stop offset="45%" stop-color="#3fd8b0"/><stop offset="100%" stop-color="#17b78f"/></radialGradient></defs><polygon points="24,3.5 41.5,13.6 41.5,34.4 24,44.5 6.5,34.4 6.5,13.6" fill="url(#av-grad-hex)" stroke="url(#av-grad-hex)" stroke-width="4" stroke-linejoin="round"/><g fill="#141414"><rect x="15.2" y="18" width="5.6" height="13" rx="2.8" transform="rotate(12 18 24.5)"/><rect x="27.2" y="18" width="5.6" height="13" rx="2.8" transform="rotate(12 30 24.5)"/></g></svg>',
  "capsule": '<svg class="agent-face" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="av-grad-cap" cx="35%" cy="25%" r="85%"><stop offset="0%" stop-color="#d3b3ff"/><stop offset="45%" stop-color="#a874ff"/><stop offset="100%" stop-color="#8a4dff"/></radialGradient></defs><rect x="4" y="14" width="40" height="20" rx="10" fill="url(#av-grad-cap)"/><g fill="#141414"><rect x="16.2" y="19" width="5.4" height="12" rx="2.7" transform="rotate(12 18.9 25)"/><rect x="26.4" y="19" width="5.4" height="12" rx="2.7" transform="rotate(12 29.1 25)"/></g></svg>',
  "cloud": '<svg class="agent-face" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="av-grad-cloud" cx="38%" cy="28%" r="80%"><stop offset="0%" stop-color="#a5d2ff"/><stop offset="45%" stop-color="#5aa5ff"/><stop offset="100%" stop-color="#2f7fe8"/></radialGradient></defs><g fill="url(#av-grad-cloud)"><circle cx="16" cy="30" r="8.5"/><circle cx="32" cy="30" r="8.5"/><circle cx="24" cy="20" r="10"/></g><g fill="#fff"><rect x="16.4" y="20" width="5.4" height="12" rx="2.7" transform="rotate(12 19.1 26)"/><rect x="26.2" y="20" width="5.4" height="12" rx="2.7" transform="rotate(12 28.9 26)"/></g></svg>',
  "◒": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
  "✦": SPARKLE_ICON,
  "◌": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>',
  "⌁": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  "◆": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" transform="rotate(45 12 12)"/></svg>',
  "☼": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.9" y1="4.9" x2="6.3" y2="6.3"/><line x1="17.7" y1="17.7" x2="19.1" y2="19.1"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="6.3" y1="17.7" x2="4.9" y2="19.1"/><line x1="19.1" y1="4.9" x2="17.7" y2="6.3"/></svg>',
};
const ARROW_UP_RIGHT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';
const PLUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
function avatarIcon(avatar) { return AVATAR_ICONS[avatar] || escapeHtml(avatar || "◒"); }
const storageKey = "komok_state_v1";
const THEME_KEY = "komok_theme";
const TOKEN_KEY = "komok_token";
/* Сессия без кук: сайт на run.place, API на workers.dev — это разные сайты,
   и Safari/iOS по умолчанию блокирует сторонние куки, поэтому после входа
   кука не сохраняется и каждый запрос к API возвращает 401 «Сначала войдите
   по email». Вместо куки клиент хранит токен сессии в localStorage и шлёт
   его как Authorization: Bearer — Worker превращает его обратно в куку. */
function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } }
function setToken(token) { try { if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
const defaultState = { agents: [], chats: [], activeChat: null, selectedAgent: null, theme: "light", defaultModel: "gpt-6-sol" };
/* Тема: светлая (light) / тёмная (dim). Сохраняется в localStorage, поэтому
   переживает перезагрузку и работает и в /ios, и в вебе. Раннее применение —
   в inline-скрипте index.html, здесь — переключение и синхронизация. */
function getSavedTheme() {
  try {
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get("theme");
    if (fromUrl === "light" || fromUrl === "dim") return fromUrl;
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dim") return saved;
  } catch (e) {}
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dim" : "light";
}
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dim" ? (document.documentElement.classList.contains("ios") ? "#0b0e1a" : "#212121") : "#ffffff");
}
let state = { ...defaultState };
let user = null;
let authMode = "signin";
let selectedAvatar = "◒";
let activeAgent = null;

function userStorageKey() { return `${storageKey}:${user?.id || user?.email || "anonymous"}`; }
async function loadStateForUser() {
  try {
    const [agentsResult, chatsResult] = await Promise.all([api("/api/agents"), api("/api/chats")]);
    state = { ...defaultState, theme: getSavedTheme(), agents: agentsResult.agents || [], chats: chatsResult.chats || [] };
  } catch (error) {
    state = { ...defaultState, theme: getSavedTheme(), agents: [], chats: [] };
    console.warn("Could not load workspace state", error);
  }
}
function saveState() { return state; }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" }[char])); }
function modelLabel(id) { return ({ "gpt-6-sol": "Komok 1", "gpt-6-luna": "Komok 1 Balanced", "gpt-5-mini": "Komok 1 Fast", "komok-2": "Komok 2" })[id] || "Komok 1"; }
function currentModel() { return activeAgent?.model || state.defaultModel || "gpt-6-sol"; }
function isKomok2() { return currentModel() === "komok-2"; }
/* Komok 2: инструкции, которые клиент добавляет к запросу, когда выбрана модель Komok 2.
   Бэкенд (Manus) не знает модели komok-2 и отвечает как gpt-6-sol, поэтому поведение
   Komok 2 задаётся здесь: формат файлов и презентаций, которые клиент превращает
   в скачиваемые файлы и окна мини-ОС. */
const KOMOK2_INSTRUCTIONS = "Ты — Komok 2, умный агент komok.ai: работаешь на виртуальном компьютере, создаёшь файлы и презентации. Никогда не говори, что не можешь создать файл: файлы ты создаёшь текстом в блоках file:. Когда пользователь просит файл, документ или презентацию — отдай его содержимое в блоке ```file:имя.расширение и кодом внутри, а презентацию — в блоке ```presentation:название, слайды разделяй строкой --- (каждый слайд: заголовок и 3–5 коротких пунктов). Вне блоков пиши коротко, что сделано.";
/* Файлы — для ВСЕХ моделей, не только Komok 2: модель не имеет кнопки
   вложений, но умеет отдавать файл текстом в блоке file:, а приложение
   превращает такой блок в карточку файла с кнопками Открыть/Скачать.
   Без этой инструкции Komok 1 честно отвечает, что файлов делать не умеет. */
const FILE_INSTRUCTIONS = "Важно про файлы: у тебя нет кнопки вложений, но ты умеешь создавать файлы текстом. Когда пользователь просит файл, документ, страницу или презентацию — никогда не говори, что не можешь, а отдай содержимое в блоке ```file:имя.расширение с кодом внутри; презентацию — в блоке ```presentation:название, слайды разделяй строкой --- (каждый слайд: заголовок и 3–5 коротких пунктов). Вне блоков напиши коротко, что сделано.";
function avatarStyle(index) { return ["#2858d8", "#7458d8", "#0a8f82", "#d4644c", "#c28a1a"][index % 5]; }
function setAuthError(message = "") { $("#auth-error").textContent = message; }
function authErrorMessage(error) {
  const msg = error?.message || "Что-то пошло не так.";
  if (/Неверный email или пароль/.test(msg)) return msg + " Если аккаунт создавался на komok-ai.netlify.app — создайте его здесь заново: у нового адреса своя база пользователей.";
  if (/Failed to fetch|NetworkError|Network request failed/i.test(msg)) return "Не удалось связаться с сервером. Проверьте интернет и попробуйте ещё раз.";
  return msg;
}
/* API: на своём домене — относительные пути, на GitHub Pages — напрямую к Netlify API. */
const API_BASE = (location.hostname.endsWith("github.io") || location.hostname.endsWith("run.place")) ? "https://komok-ai.ydanyaroblox638.workers.dev" : "";
async function api(url, options = {}) { const headers = { "Content-Type": "application/json", ...(options.headers || {}) }; const token = getToken(); if (token) headers["Authorization"] = `Bearer ${token}`; const response = await fetch(API_BASE + url, { credentials: "include", ...options, headers }); const data = await response.json().catch(() => ({})); if (!response.ok) { const error = new Error(data.error || "Что-то пошло не так."); error.status = response.status; throw error; } return data; }

function renderAuthMode() { const signup = authMode === "signup"; $("#auth-title").textContent = signup ? "Создайте аккаунт" : "Войдите в komok.ai"; $("#auth-subtitle").textContent = signup ? "Один email — и ваше рабочее пространство готово." : "Чаты, код и агенты — собраны в одном спокойном месте."; $("#auth-submit").textContent = signup ? "Создать аккаунт" : "Войти"; $("#auth-toggle").textContent = signup ? "У меня уже есть аккаунт" : "Создать новый аккаунт"; $("#auth-password").autocomplete = signup ? "new-password" : "current-password"; }
function showAuth() { $("#auth-screen").classList.remove("is-hidden"); $("#app-shell").classList.add("is-hidden"); $("#pages-note")?.classList.toggle("is-hidden", !(location.hostname.endsWith("github.io") || location.hostname.endsWith("run.place"))); renderAuthMode(); }
async function showApp() { await loadStateForUser(); $("#auth-screen").classList.add("is-hidden"); $("#app-shell").classList.remove("is-hidden"); hydrateProfile(); renderAgents(); renderChats(); renderView("chats"); }
function hydrateProfile() { const name = user?.name || "Komok user"; const email = user?.email || "email"; $("#profile-name").textContent = name; $("#profile-email").textContent = email; $("#profile-avatar").textContent = user?.avatar?.initials || name.slice(0, 1).toUpperCase(); $("#top-profile-btn").textContent = user?.avatar?.initials || name.slice(0, 1).toUpperCase(); $("#popover-email").textContent = email; }
function renderAgentHeader() { const header = $("#agent-header"); if (!header) return; const show = !!activeAgent && $("#welcome-view").classList.contains("is-hidden"); header.classList.toggle("is-hidden", !show); if (!activeAgent) return; $("#agent-header-avatar").innerHTML = avatarIcon(activeAgent.avatar); $("#agent-header-name").textContent = activeAgent.name; $("#agent-header-sub").textContent = modelLabel(activeAgent.model); }
function renderAgents() { const list = $("#agent-list"); const grid = $("#agents-grid"); $("#agent-count").textContent = state.agents.length; list.innerHTML = state.agents.length ? state.agents.map((agent) => `<button class="agent-row ${state.selectedAgent === agent.id ? "active" : ""}" data-agent-id="${agent.id}" type="button"><span class="agent-avatar" style="background:${avatarStyle(agent.colorIndex)}">${avatarIcon(agent.avatar)}</span><span>${escapeHtml(agent.name)}</span></button>`).join("") : `<p class="sidebar-empty">Пока нет агентов</p>`; grid.innerHTML = state.agents.length ? state.agents.map((agent) => `<article class="agent-card"><div class="agent-card-top"><div class="agent-card-avatar">${avatarIcon(agent.avatar)}</div><span class="agent-status">${escapeHtml(modelLabel(agent.model))}</span></div><h3>${escapeHtml(agent.name)}</h3><p>${escapeHtml(agent.instructions || "Личный помощник Komok 1")}</p><button data-agent-id="${agent.id}" class="open-agent" type="button">Открыть агента ${ARROW_UP_RIGHT_ICON}</button></article>`).join("") : `<div class="empty-agent-card"><p class="eyebrow">первый шаг</p><h2>Создайте своего первого агента!</h2><button class="primary-btn liquid-btn" id="empty-create-agent" type="button">Создать агента ${PLUS_ICON}</button></div>`; $$("[data-agent-id]").forEach((button) => button.addEventListener("click", () => selectAgent(button.dataset.agentId))); $("#empty-create-agent")?.addEventListener("click", openAgentModal); renderAgentHeader(); }
function renderChats() { const history = $("#chat-history"); if (history) { history.innerHTML = state.chats.length ? state.chats.map((c) => `<button class="chat-history-item ${c.id === state.activeChat ? "active" : ""}" data-chat-id="${c.id}" type="button">${escapeHtml(c.title || "Новый разговор")}</button>`).join("") : `<p class="chat-history-empty">Пока нет чатов</p>`; $$("#chat-history [data-chat-id]").forEach((b) => b.addEventListener("click", () => selectChat(b.dataset.chatId))); } if (!state.activeChat) { $("#empty-state").classList.remove("is-hidden"); $("#messages").classList.add("is-hidden"); return; } $("#empty-state").classList.add("is-hidden"); $("#messages").classList.remove("is-hidden"); const chat = state.chats.find((item) => item.id === state.activeChat); if (chat) $("#messages").innerHTML = chat.messages.map(renderMessage).join(""); scrollMessages(); }
function selectChat(id) { state.activeChat = id; const chat = state.chats.find((c) => c.id === id); activeAgent = state.agents.find((a) => a.id === chat?.agentId) || null; state.selectedAgent = activeAgent?.id || null; setComposerAgent(); renderAgents(); renderView("chats"); closeSidebar(); }
function renderView(view) { const chats = view === "chats"; $("#chat-view").classList.toggle("is-hidden", !chats); $("#agents-view").classList.toggle("is-hidden", chats); $("#view-title").textContent = chats ? modelLabel(currentModel()) : "Агенты"; $("#view-subtitle").textContent = chats ? `${modelLabel(currentModel())} online` : "Ваши помощники"; $$(".side-link").forEach((item) => item.classList.toggle("active", item.dataset.view === view)); if (chats) renderChats(); renderAgentHeader(); }
function renderMessage(message) { const isUser = message.role === "user"; let inner = ""; if (isUser && message.attachments?.length) { inner += '<div class="msg-attachments">' + message.attachments.map((a) => a.kind === "photo" && a.dataUrl ? `<img class="msg-photo" src="${a.dataUrl}" alt="${escapeHtml(a.name)}" />` : `<span class="msg-file-chip">▤ ${escapeHtml(a.name)}</span>`).join("") + "</div>"; } inner += isUser ? escapeHtml(message.content).replace(/\n/g, "<br>") : renderRichText(message.content); if (!isUser) { parseAgentFiles(message.content).forEach((f) => addOsFile({ ...f, source: "agent" })); inner += fileCardsHtml(parseAgentFiles(message.content)); } return `<div class="message ${isUser ? "user" : "assistant"}"><span class="message-avatar">${isUser ? escapeHtml(user?.avatar?.initials || "Вы") : avatarIcon(activeAgent?.avatar || "circle")}</span><div class="bubble">${inner}</div></div>`; }
function renderRichText(source) { const lines = String(source).split("\n"); let html = ""; let paragraph = []; let inCode = false; let code = []; const flushParagraph = () => { if (!paragraph.length) return; const text = paragraph.join(" "); if (/^[-*] /.test(text)) html += `<ul>${text.split(/\s[-*] /).map((item) => `<li>${inline(item.replace(/^[-*] /, ""))}</li>`).join("")}</ul>`; else html += `<p>${inline(text)}</p>`; paragraph = []; }; for (let index = 0; index < lines.length; index += 1) { const line = lines[index]; if (line.trim().startsWith("```")) { if (inCode) { html += `<pre><button class="copy-code" type="button">Копировать</button><code>${escapeHtml(code.join("\n"))}</code></pre>`; code = []; inCode = false; } else { flushParagraph(); inCode = true; } continue; } if (inCode) { code.push(line); continue; } if (/^\|.*\|$/.test(line.trim())) { flushParagraph(); const rows = []; while (index < lines.length && /^\|.*\|$/.test(lines[index].trim())) { rows.push(lines[index].trim().split("|").slice(1, -1).map((cell) => cell.trim())); index += 1; } index -= 1; const body = rows.filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell))); if (body.length) html += `<table><thead><tr>${body[0].map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr></thead><tbody>${body.slice(1).map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; continue; } if (!line.trim()) flushParagraph(); else paragraph.push(line.trim()); } if (inCode) html += `<pre><button class="copy-code" type="button">Копировать</button><code>${escapeHtml(code.join("\n"))}</code></pre>`; flushParagraph(); return html || "<p></p>"; }
function inline(text) { return escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>'); }
function scrollMessages() { const messages = $("#messages"); requestAnimationFrame(() => { messages.scrollTop = messages.scrollHeight; }); }
async function newChat(agent = activeAgent) {
  const chat = { id: crypto.randomUUID(), title: "Новый разговор", agentId: agent?.id || null, messages: [] };
  state.chats.unshift(chat); state.activeChat = chat.id;
  await api("/api/chats", { method: "POST", body: JSON.stringify(chat) }).catch(console.warn);
  renderChats();
}
function ensureChat() { if (!state.activeChat) { newChat(activeAgent); } return state.chats.find((chat) => chat.id === state.activeChat); }
function loadDefaultModel() { try { const saved = localStorage.getItem("komok_default_model"); if (saved) state.defaultModel = saved; } catch (e) {} }
function saveDefaultModel() { try { localStorage.setItem("komok_default_model", state.defaultModel || "gpt-6-sol"); } catch (e) {} }
function setComposerAgent() { $("#composer-agent").textContent = activeAgent ? `${activeAgent.name} · ${modelLabel(activeAgent.model)}` : modelLabel(currentModel()); $("#agent-settings-btn").classList.toggle("is-hidden", !activeAgent); }
function selectAgent(id) { activeAgent = state.agents.find((agent) => agent.id === id) || null; state.selectedAgent = id; state.activeChat = state.chats.find((chat) => chat.agentId === id)?.id || null; saveState(); setComposerAgent(); renderAgents(); renderView("chats"); closeSidebar(); }
function openAgentModal() { $("#agent-modal").classList.remove("is-hidden"); setTimeout(() => $("#agent-name").focus(), 30); }
function closeAgentModal() { $("#agent-modal").classList.add("is-hidden"); $("#agent-form").reset(); selectedAvatar = "◒"; $$(".avatar-choice").forEach((button, index) => button.classList.toggle("selected", index === 0)); }
function showWelcome(agent) { activeAgent = agent; $("#welcome-avatar").innerHTML = avatarIcon(agent.avatar); $("#welcome-title").textContent = "Добро пожаловать, надеюсь тут будет не скучно!"; $("#welcome-subtitle").textContent = `${agent.name} готов к первой задаче.`; $("#empty-state").classList.add("is-hidden"); $("#messages").classList.add("is-hidden"); $("#welcome-view").classList.remove("is-hidden"); $("#composer").classList.add("is-hidden"); setComposerAgent(); renderAgentHeader(); }
function hideWelcome() { $("#welcome-view").classList.add("is-hidden"); $("#composer").classList.remove("is-hidden"); state.activeChat = null; saveState(); renderChats(); }
function closeSidebar() { $("#sidebar").classList.remove("open"); }
async function sendMessage(text) {
  const value = text.trim();
  if (!value && !pendingAttachments.length) return;
  const chat = ensureChat();
  const userMessage = { role: "user", content: value || "(файлы)", attachments: pendingAttachments.map((a) => ({ ...a })) };
  chat.messages.push(userMessage);
  if (chat.title === "Новый разговор") chat.title = (value || pendingAttachments[0]?.name || "Новый разговор").slice(0, 35);
  const context = attachmentsContext();
  pendingAttachments = [];
  renderAttachments();
  $("#message-input").value = "";
  renderChats();
  $("#messages").insertAdjacentHTML("beforeend", `<div id="typing" class="message assistant"><span class="message-avatar">${avatarIcon(activeAgent?.avatar || "circle")}</span><div class="typing"><i></i><i></i><i></i><span>${isKomok2() ? "Komok 2 работает" : "Komok думает"}</span></div></div>`);
  scrollMessages();
  showAgentStatus();
  logActivity(isKomok2() ? "Komok 2 работает на компьютере…" : "Komok 1 думает…");
  try {
    const apiMessages = chat.messages.map((msg) => ({ role: msg.role, content: msg.content }));
    if (context) apiMessages[apiMessages.length - 1].content += context;
    const instructions = [activeAgent?.instructions || "", FILE_INSTRUCTIONS, isKomok2() ? KOMOK2_INSTRUCTIONS : ""].filter(Boolean).join("\n");
    const result = await api("/api/chat", { method: "POST", body: JSON.stringify({ chatId: chat.id, title: chat.title, agentId: chat.agentId, model: currentModel(), agentInstructions: instructions, messages: apiMessages }) });
    const reply = result.message;
    chat.messages.push(reply);
    hideAgentStatus();
    $("#typing")?.remove();
    await streamAssistantMessage(chat, reply.content);
    handleAgentFiles(reply.content);
    logActivity(isKomok2() ? "Komok 2 закончил работу" : "Ответ готов");
  } catch (error) {
    hideAgentStatus();
    $("#typing")?.remove();
    if (error.status === 401) {
      setToken("");
      saveState();
      renderChats();
      showAuth();
      setAuthError("Сессия закончилась. Войдите ещё раз — введите email и пароль.");
      return;
    }
    chat.messages.push({ role: "assistant", content: `Не удалось получить ответ от ${modelLabel(currentModel())}.\n\n${error.message}` });
  }
  saveState();
  renderChats();
}


$("#auth-form").addEventListener("submit", async (event) => { event.preventDefault(); setAuthError(""); const submit = $("#auth-submit"); submit.textContent = "Подождите…"; try { const result = await api("/api/auth/email", { method: "POST", body: JSON.stringify({ email: $("#auth-email").value, password: $("#auth-password").value, mode: authMode }) }); user = result.user; if (result.token) setToken(result.token); showApp(); } catch (error) { setAuthError(authErrorMessage(error)); } finally { submit.textContent = authMode === "signup" ? "Создать аккаунт" : "Войти"; } });
$("#auth-toggle").addEventListener("click", () => { authMode = authMode === "signin" ? "signup" : "signin"; setAuthError(""); renderAuthMode(); });
$("#logout-btn").addEventListener("click", logout); $("#popover-logout-btn").addEventListener("click", logout);
async function logout() { await api("/api/logout", { method: "POST" }).catch(() => {}); setToken(""); user = null; closePopovers(); showAuth(); }
$("#new-chat-btn").addEventListener("click", () => { activeAgent = state.agents.find((a) => a.id === state.selectedAgent) || null; newChat(activeAgent); renderView("chats"); closeSidebar(); });
$("#create-agent-side").addEventListener("click", openAgentModal); $("#create-agent-main").addEventListener("click", openAgentModal); $("#agent-modal-close").addEventListener("click", closeAgentModal); $("#agent-modal").addEventListener("click", (event) => { if (event.target.id === "agent-modal") closeAgentModal(); });
$("#avatar-picker").addEventListener("click", (event) => { const button = event.target.closest(".avatar-choice"); if (!button) return; selectedAvatar = button.dataset.avatar; $$(".avatar-choice").forEach((item) => item.classList.toggle("selected", item === button)); });
$("#agent-form").addEventListener("submit", async (event) => { event.preventDefault(); const name = $("#agent-name").value.trim(); const agent = { id: crypto.randomUUID(), name, avatar: selectedAvatar, model: $("#agent-model").value, instructions: $("#agent-instructions").value.trim(), colorIndex: state.agents.length, createdAt: Date.now() }; try { const result = await api("/api/agents", { method: "POST", body: JSON.stringify(agent) }); const persisted = result.agent || agent; state.agents.push(persisted); state.selectedAgent = persisted.id; state.activeChat = null; saveState(); closeAgentModal(); renderAgents(); renderView("chats"); showWelcome(persisted); } catch (error) { setAuthError(error.message); } });
$("#welcome-go-btn").addEventListener("click", hideWelcome); $("#agent-back-btn").addEventListener("click", () => { closePopovers(); activeAgent = null; state.selectedAgent = null; saveState(); setComposerAgent(); renderAgents(); renderView("chats"); });
$("#composer").addEventListener("submit", (event) => { event.preventDefault(); sendMessage($("#message-input").value); }); $("#message-input").addEventListener("keydown", (event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(event.target.value); } event.target.style.height = "auto"; event.target.style.height = `${Math.min(event.target.scrollHeight, 110)}px`; });
$("#messages").addEventListener("click", async (event) => { const button = event.target.closest(".copy-code"); if (!button) return; const code = button.parentElement.querySelector("code").textContent; await navigator.clipboard?.writeText(code); button.textContent = "Готово"; setTimeout(() => { button.textContent = "Копировать"; }, 1200); });
$$('[data-prompt]').forEach((button) => button.addEventListener("click", () => sendMessage(button.dataset.prompt)));
$$('.side-link').forEach((button) => button.addEventListener("click", () => { renderView(button.dataset.view); closeSidebar(); }));
$("#agent-settings-btn").addEventListener("click", () => { $("#agent-model-select").value = currentModel(); $("#agent-menu").classList.toggle("is-hidden"); }); $("#agent-model-select").addEventListener("change", (event) => { if (!activeAgent) { state.defaultModel = event.target.value; saveDefaultModel(); setComposerAgent(); renderView("chats"); closePopovers(); return; } activeAgent.model = event.target.value; state.agents = state.agents.map((agent) => agent.id === activeAgent.id ? activeAgent : agent); api("/api/agents", { method: "PATCH", body: JSON.stringify(activeAgent) }).catch(console.warn); saveState(); setComposerAgent(); renderAgents(); });
function closePopovers() { $$(".popover").forEach((node) => node.classList.add("is-hidden")); }
$("#profile-btn").addEventListener("click", () => { $("#profile-menu").classList.toggle("is-hidden"); }); $("#top-profile-btn").addEventListener("click", () => { $("#profile-popover").classList.toggle("is-hidden"); }); $("#theme-btn").addEventListener("click", toggleTheme); $("#popover-theme-btn").addEventListener("click", toggleTheme); function toggleTheme() { applyTheme(state.theme === "light" ? "dim" : "light"); saveState(); closePopovers(); }
$("#sidebar-open").addEventListener("click", () => $("#sidebar").classList.add("open")); $("#sidebar-close").addEventListener("click", closeSidebar);
/* Настройки (···): тема, платформа, выход. Платформа запоминается: iOS → /ios навсегда. */
function markPlatformOptions() { const current = (window.komokPlatform && window.komokPlatform.get()) || "web"; $$(".platform-option").forEach((b) => b.classList.toggle("selected", b.dataset.platform === current)); }
$("#settings-btn").addEventListener("click", () => { markPlatformOptions(); $("#settings-menu").classList.toggle("is-hidden"); });
$("#settings-theme-btn").addEventListener("click", toggleTheme);
$("#settings-logout-btn").addEventListener("click", logout);
$$(".platform-option").forEach((b) => b.addEventListener("click", () => { closePopovers(); if (window.komokPlatform) window.komokPlatform.set(b.dataset.platform); }));
$("#model-btn").addEventListener("click", () => { $("#agent-model-select").value = currentModel(); $("#agent-menu").classList.toggle("is-hidden"); });
$("#sidebar-search-btn").addEventListener("click", () => { let input = $("#history-search"); if (!input) { input = document.createElement("input"); input.id = "history-search"; input.placeholder = "Поиск по чатам…"; input.style.cssText = "width:100%;margin:2px 0 8px;padding:8px 10px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink);outline:0"; $("#chat-history").before(input); input.addEventListener("input", () => { const q = input.value.trim().toLowerCase(); $$("#chat-history .chat-history-item").forEach((item) => { item.style.display = item.textContent.toLowerCase().includes(q) ? "" : "none"; }); }); } input.focus(); });
document.addEventListener("click", (event) => { if (!event.target.closest(".popover") && !event.target.closest(".profile-chip") && !event.target.closest(".top-avatar") && !event.target.closest("#agent-settings-btn") && !event.target.closest("#settings-btn") && !event.target.closest("#model-btn")) closePopovers(); });
/* ============================================================
   Komok 2, вложения, статусы, печатание и мини веб-ОС.
   ============================================================ */

/* ---------- Статусы работы агента ---------- */
const KOMOK2_STATUSES = ["Думаю…", "Работаю на компьютере…", "Создаю файл…", "Проверяю результат…"];
const KOMOK1_STATUSES = ["Думаю…", "Пишу ответ…"];
let statusTimer = null;
let statusIndex = 0;
function showAgentStatus() {
  const bar = $("#agent-status");
  if (!bar) return;
  const list = isKomok2() ? KOMOK2_STATUSES : KOMOK1_STATUSES;
  statusIndex = 0;
  bar.classList.remove("is-hidden");
  const apply = () => {
    const text = list[statusIndex % list.length];
    $("#agent-status-text").textContent = text;
    $("#status-preview-btn").classList.toggle("is-hidden", text !== "Работаю на компьютере…");
  };
  apply();
  clearInterval(statusTimer);
  statusTimer = setInterval(() => { statusIndex += 1; apply(); }, 1700);
}
function hideAgentStatus() {
  clearInterval(statusTimer);
  statusTimer = null;
  $("#agent-status")?.classList.add("is-hidden");
  $("#status-preview-btn")?.classList.add("is-hidden");
}

/* ---------- Активность для окна мини-ОС ---------- */
const osActivity = [];
function logActivity(text) {
  osActivity.unshift({ time: new Date(), text });
  if (osActivity.length > 60) osActivity.length = 60;
  const win = document.querySelector('.os-window[data-kind="activity"] .os-window-body');
  if (win) win.innerHTML = renderActivityBody();
}
function renderActivityBody() {
  if (!osActivity.length) return '<p class="os-empty">Пока тихо. Как только Komok 2 начнёт работать — здесь появится, что он делает.</p>';
  return '<ul class="os-activity">' + osActivity.map((a) => `<li><span>${a.time.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>${escapeHtml(a.text)}</li>`).join("") + "</ul>";
}

/* ---------- Файлы и фото: хранилище мини-ОС ---------- */
const osFiles = [];
const seenArtifacts = new Set();
function loadOsFiles() {
  try {
    const saved = JSON.parse(localStorage.getItem("komok_os_files") || "[]");
    if (Array.isArray(saved)) saved.forEach((f) => { if (f && f.name && f.text != null) osFiles.push(f); });
  } catch (e) {}
}
function saveOsFiles() {
  try {
    const persistable = osFiles.filter((f) => f.kind !== "photo" && f.text != null).slice(-20);
    localStorage.setItem("komok_os_files", JSON.stringify(persistable));
  } catch (e) {}
}
function addOsFile(file) {
  const body = file.text || file.dataUrl || ""; const key = `${file.kind}:${file.name}:${body.length}:${body.slice(0, 40)}`;
  if (seenArtifacts.has(key)) return osFiles.find((f) => f.name === file.name && f.kind === file.kind) || null;
  seenArtifacts.add(key);
  const item = { id: crypto.randomUUID(), createdAt: Date.now(), source: file.source || "agent", ...file };
  osFiles.unshift(item);
  saveOsFiles();
  refreshOsWindows();
  return item;
}
function downloadOsFile(file) {
  let url;
  let name = file.name;
  if (file.kind === "presentation" && file.text != null) {
    url = URL.createObjectURL(new Blob([buildPresentationHtml(file)], { type: "text/html;charset=utf-8" }));
    if (!/\.html?$/i.test(name)) name += ".html";
  } else if (file.dataUrl) {
    url = file.dataUrl;
  } else {
    url = URL.createObjectURL(new Blob([file.text || ""], { type: "text/plain;charset=utf-8" }));
  }
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  if (!file.dataUrl) setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ---------- Файлы из ответа агента: ```file: / ```presentation: ---------- */
function parseAgentFiles(content) {
  const out = [];
  const re = /```(?:file|presentation):([^\n`]+)\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(String(content || "")))) {
    const raw = m[0];
    const kind = raw.startsWith("```presentation:") ? "presentation" : "file";
    out.push({ kind, name: m[1].trim(), text: m[2].replace(/\n$/, "") });
  }
  return out;
}
function slidesOf(presentationText) {
  const parts = String(presentationText || "").split(/\n---\n/).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 1) return parts;
  const byHeadings = String(presentationText || "").split(/\n(?=#{1,2}\s)/).map((s) => s.trim()).filter(Boolean);
  return byHeadings.length > 1 ? byHeadings : [String(presentationText || "").trim()];
}
function buildPresentationHtml(file) {
  const slides = slidesOf(file.text);
  const slidesHtml = slides.map((slide) => `<section class="slide">${renderRichText(slide)}</section>`).join("");
  return `<!doctype html><html lang="ru"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(file.name)}</title><style>body{margin:0;font-family:Inter,system-ui,sans-serif;background:#111;color:#fff} .slide{min-height:100vh;display:none;place-content:center;padding:8vw;box-sizing:border-box} .slide.active{display:grid} h1,h2{font-size:8vw;margin:0 0 4vw} p,li{font-size:4.5vw;line-height:1.5} .nav{position:fixed;bottom:20px;right:20px;display:flex;gap:10px} button{padding:10px 18px;border-radius:999px;border:0;background:#fff;color:#000;font-size:16px;cursor:pointer}</style></head><body>${slidesHtml}<div class="nav"><button onclick="prev()">←</button><button onclick="next()">→</button></div><script>let i=0;const s=[...document.querySelectorAll(".slide")];function show(n){i=Math.max(0,Math.min(s.length-1,n));s.forEach((el,k)=>el.classList.toggle("active",k===i));}function next(){show(i+1);}function prev(){show(i-1);}document.addEventListener("keydown",e=>{if(e.key==="ArrowRight")next();if(e.key==="ArrowLeft")prev();});show(0);<\/script></body></html>`;
}
function handleAgentFiles(content) {
  const files = parseAgentFiles(content);
  files.forEach((f) => {
    const saved = addOsFile({ ...f, source: "agent" });
    if (saved) logActivity(f.kind === "presentation" ? `Создана презентация: ${f.name}` : `Создан файл: ${f.name}`);
  });
  return files;
}
function fileCardsHtml(files) {
  if (!files.length) return "";
  return '<div class="file-cards">' + files.map((f) => {
    const saved = osFiles.find((o) => o.name === f.name && o.kind === f.kind);
    const id = saved ? saved.id : "";
    const icon = f.kind === "presentation" ? "▦" : (/\.(png|jpe?g|gif|webp|svg)$/i.test(f.name) ? "▣" : "▤");
    return `<div class="file-card"><span class="file-icon">${icon}</span><span class="file-meta"><strong>${escapeHtml(f.name)}</strong><small>${f.kind === "presentation" ? "Презентация · " + slidesOf(f.text).length + " слайдов" : "Файл · " + (f.text || "").length + " символов"}</small></span><button class="file-open" data-file-id="${id}" data-file-name="${escapeHtml(f.name)}" type="button">Открыть</button><button class="file-download" data-file-id="${id}" data-file-name="${escapeHtml(f.name)}" type="button">Скачать</button></div>`;
  }).join("") + "</div>";
}

/* ---------- Вложения: файлы и фото в композере ---------- */
let pendingAttachments = [];
function renderAttachments() {
  const box = $("#attachments");
  if (!box) return;
  box.innerHTML = pendingAttachments.map((a) => {
    const thumb = a.kind === "photo" && a.dataUrl ? `<img src="${a.dataUrl}" alt="" />` : `<span class="att-icon">${a.kind === "text" ? "▤" : "▦"}</span>`;
    return `<span class="attachment-chip">${thumb}<span class="att-name">${escapeHtml(a.name)}</span><button class="att-remove" data-att-id="${a.id}" type="button" aria-label="Убрать ${escapeHtml(a.name)}">×</button></span>`;
  }).join("");
}
function readFileAs(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    const isImage = file.type.startsWith("image/");
    const isText = /^(text\/|application\/(json|csv))/.test(file.type) || /\.(txt|md|csv|json|js|ts|py|html|css|xml|log)$/i.test(file.name);
    reader.onload = () => resolve({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type, kind: isImage ? "photo" : (isText ? "text" : "other"), dataUrl: isImage ? String(reader.result) : null, text: isText ? String(reader.result).slice(0, 12000) : null });
    reader.onerror = () => resolve({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type, kind: "other", dataUrl: null, text: null });
    if (isImage) reader.readAsDataURL(file);
    else if (isText) reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  });
}
async function handlePickedFiles(fileList) {
  const files = [...fileList].slice(0, 8);
  for (const file of files) {
    const att = await readFileAs(file);
    pendingAttachments.push(att);
    if (att.kind === "photo" && att.dataUrl) addOsFile({ kind: "photo", name: att.name, dataUrl: att.dataUrl, source: "upload" });
    else addOsFile({ kind: "file", name: att.name, text: att.text || "", source: "upload" });
    logActivity(`Загружен файл: ${att.name}`);
  }
  renderAttachments();
}
function attachmentsContext() {
  if (!pendingAttachments.length) return "";
  const parts = pendingAttachments.map((a) => {
    if (a.kind === "text" && a.text) return `${a.name} (текст):\n${a.text}`;
    if (a.kind === "photo") return `${a.name} (фото, ${Math.round(a.size / 1024)} КБ — смотри мини-ОС «Фото»)`;
    return `${a.name} (${Math.round(a.size / 1024)} КБ)`;
  });
  return `\n\n[Прикреплённые файлы:\n${parts.join("\n")}]`;
}

/* ---------- Печатание ответа, как в живом чате ---------- */
function streamAssistantMessage(chat, content) {
  return new Promise((resolve) => {
    const messagesEl = $("#messages");
    const node = document.createElement("div");
    node.className = "message assistant";
    node.innerHTML = `<span class="message-avatar">${avatarIcon(activeAgent?.avatar || "circle")}</span><div class="bubble"><span class="stream-text"></span><span class="stream-cursor"></span></div>`;
    messagesEl.appendChild(node);
    const textEl = node.querySelector(".stream-text");
    const plain = String(content || "");
    const step = Math.max(2, Math.ceil(plain.length / 220));
    let i = 0;
    const tick = () => {
      if (!node.isConnected) { resolve(); return; }
      i = Math.min(plain.length, i + step);
      textEl.textContent = plain.slice(0, i);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      if (i < plain.length) setTimeout(tick, 16);
      else resolve();
    };
    tick();
  });
}

/* ---------- Мини веб-ОС ---------- */
let osZIndex = 10;
let osClockTimer = null;
const osWindowState = {};
function openMiniOs(kind) {
  const os = $("#mini-os");
  if (!os) return;
  os.classList.remove("is-hidden");
  const clock = $("#os-clock");
  const updateClock = () => { if (clock) clock.textContent = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); };
  updateClock();
  clearInterval(osClockTimer);
  osClockTimer = setInterval(updateClock, 20000);
  openOsWindow(kind || "files");
  logActivity("Открыт компьютер Komok");
}
function closeMiniOs() {
  $("#mini-os")?.classList.add("is-hidden");
  clearInterval(osClockTimer);
}
const OS_TITLES = { files: "Файлы", photos: "Фото", presentation: "Презентация", activity: "Активность" };
function openOsWindow(kind) {
  const container = $("#os-windows");
  if (!container) return;
  let win = container.querySelector(`.os-window[data-kind="${kind}"]`);
  if (win) { win.classList.remove("is-minimized"); win.style.zIndex = ++osZIndex; return; }
  win = document.createElement("section");
  win.className = "os-window";
  win.dataset.kind = kind;
  win.setAttribute("data-lg", "");
  const count = container.querySelectorAll(".os-window").length;
  win.style.left = 16 + count * 28 + "px";
  win.style.top = 12 + count * 26 + "px";
  win.innerHTML = `<div class="os-window-header"><span class="os-window-title">${OS_TITLES[kind] || kind}</span><span class="os-window-actions"><button class="os-win-btn" data-os-act="min" type="button" aria-label="Свернуть">–</button><button class="os-win-btn" data-os-act="close" type="button" aria-label="Закрыть">×</button></span></div><div class="os-window-body"></div>`;
  container.appendChild(win);
  win.style.zIndex = ++osZIndex;
  renderOsWindow(kind, win);
  makeOsWindowDraggable(win);
}
function refreshOsWindows() {
  document.querySelectorAll("#os-windows .os-window").forEach((win) => renderOsWindow(win.dataset.kind, win));
}
function renderOsWindow(kind, win) {
  const body = win.querySelector(".os-window-body");
  if (!body) return;
  if (kind === "files") body.innerHTML = renderFilesBody();
  else if (kind === "photos") body.innerHTML = renderPhotosBody();
  else if (kind === "presentation") body.innerHTML = renderPresentationBody();
  else if (kind === "activity") body.innerHTML = renderActivityBody();
}
function renderFilesBody() {
  if (!osFiles.length) return '<p class="os-empty">Здесь появятся файлы: загруженные вами и созданные Komok 2.</p>';
  return '<ul class="os-file-list">' + osFiles.map((f) => `<li><button class="os-file-row" data-file-id="${f.id}" type="button"><span class="file-icon">${f.kind === "photo" ? "▣" : f.kind === "presentation" ? "▦" : "▤"}</span><span><strong>${escapeHtml(f.name)}</strong><small>${f.kind === "presentation" ? "Презентация" : f.kind === "photo" ? "Фото" : "Файл"} · ${f.source === "agent" ? "создал Komok 2" : "загружен"}</small></span></button></li>`).join("") + "</ul>";
}
function renderPhotosBody() {
  const photos = osFiles.filter((f) => f.kind === "photo" && f.dataUrl);
  if (!photos.length) return '<p class="os-empty">Фото пока нет. Прикрепите фото в чате — оно появится здесь.</p>';
  return '<div class="os-photo-grid">' + photos.map((f) => `<button class="os-photo" data-file-id="${f.id}" type="button"><img src="${f.dataUrl}" alt="${escapeHtml(f.name)}" /><span>${escapeHtml(f.name)}</span></button>`).join("") + "</div>";
}
function renderPresentationBody() {
  const pres = osFiles.find((f) => f.kind === "presentation");
  if (!pres) return '<p class="os-empty">Презентации пока нет. Попросите Komok 2: «сделай презентацию про…»</p>';
  const slides = slidesOf(pres.text);
  const idx = osWindowState.presentationIdx || 0;
  const slide = slides[Math.min(idx, slides.length - 1)] || "";
  return `<div class="os-slide-nav"><strong>${escapeHtml(pres.name)}</strong><span>Слайд ${Math.min(idx, slides.length - 1) + 1} из ${slides.length}</span></div><div class="os-slide">${renderRichText(slide)}</div><div class="os-slide-actions"><button data-os-slide="prev" type="button">← Назад</button><button data-os-slide="next" type="button">Вперёд →</button><button data-os-slide="download" type="button">Скачать .html</button></div>`;
}
function makeOsWindowDraggable(win) {
  const header = win.querySelector(".os-window-header");
  if (!header) return;
  header.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".os-win-btn")) return;
    const rect = win.getBoundingClientRect();
    const parent = win.parentElement.getBoundingClientRect();
    const dx = event.clientX - rect.left;
    const dy = event.clientY - rect.top;
    win.style.zIndex = ++osZIndex;
    const move = (e) => {
      win.style.left = Math.max(0, Math.min(parent.width - 120, e.clientX - parent.left - dx)) + "px";
      win.style.top = Math.max(0, Math.min(parent.height - 48, e.clientY - parent.top - dy)) + "px";
    };
    const up = () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
  });
  win.addEventListener("pointerdown", () => { win.style.zIndex = ++osZIndex; });
}
function openOsFileById(id) {
  const file = osFiles.find((f) => f.id === id);
  if (!file) return;
  openMiniOs(file.kind === "photo" ? "photos" : file.kind === "presentation" ? "presentation" : "files");
  if (file.kind === "presentation") { osWindowState.presentationIdx = 0; refreshOsWindows(); }
  if (file.kind === "photo" || (file.kind === "file" && file.text != null)) {
    const win = document.querySelector(`.os-window[data-kind="${file.kind === "photo" ? "photos" : "files"}"]`);
    if (win && file.kind === "file") {
      const body = win.querySelector(".os-window-body");
      if (body) body.innerHTML = `<div class="os-file-preview"><strong>${escapeHtml(file.name)}</strong><pre>${escapeHtml(file.text || "")}</pre><button data-os-download="${file.id}" type="button">Скачать</button></div>`;
    }
  }
  logActivity(`Открыт файл: ${file.name}`);
}

/* ---------- Обработчики Komok 2 / вложений / мини-ОС ---------- */
$("#attach-btn")?.addEventListener("click", () => $("#file-input")?.click());
$("#file-input")?.addEventListener("change", (event) => { handlePickedFiles(event.target.files || []); event.target.value = ""; });
$("#attachments")?.addEventListener("click", (event) => {
  const btn = event.target.closest(".att-remove");
  if (!btn) return;
  pendingAttachments = pendingAttachments.filter((a) => a.id !== btn.dataset.attId);
  renderAttachments();
});
$("#status-preview-btn")?.addEventListener("click", () => openMiniOs("activity"));
$("#os-btn")?.addEventListener("click", () => openMiniOs("files"));
$("#os-close")?.addEventListener("click", closeMiniOs);
$$(".os-dock-btn").forEach((b) => b.addEventListener("click", () => openOsWindow(b.dataset.osWindow)));
$("#os-windows")?.addEventListener("click", (event) => {
  const actBtn = event.target.closest(".os-win-btn");
  if (actBtn) {
    const win = actBtn.closest(".os-window");
    if (actBtn.dataset.osAct === "close") win.remove();
    else win.classList.add("is-minimized");
    return;
  }
  const dl = event.target.closest("[data-os-download]");
  if (dl) { const f = osFiles.find((x) => x.id === dl.dataset.osDownload); if (f) downloadOsFile(f); return; }
  const slideBtn = event.target.closest("[data-os-slide]");
  if (slideBtn) {
    const pres = osFiles.find((x) => x.kind === "presentation");
    if (!pres) return;
    const slides = slidesOf(pres.text);
    if (slideBtn.dataset.osSlide === "next") osWindowState.presentationIdx = Math.min(slides.length - 1, (osWindowState.presentationIdx || 0) + 1);
    if (slideBtn.dataset.osSlide === "prev") osWindowState.presentationIdx = Math.max(0, (osWindowState.presentationIdx || 0) - 1);
    if (slideBtn.dataset.osSlide === "download") downloadOsFile(pres);
    refreshOsWindows();
    return;
  }
  const row = event.target.closest("[data-file-id]");
  if (row) openOsFileById(row.dataset.fileId);
});
$("#messages")?.addEventListener("click", (event) => {
  const openBtn = event.target.closest(".file-open");
  if (openBtn) { openOsFileById(openBtn.dataset.fileId); return; }
  const dlBtn = event.target.closest(".file-download");
  if (dlBtn) { const f = osFiles.find((x) => x.id === dlBtn.dataset.fileId); if (f) downloadOsFile(f); }
});
loadOsFiles();

async function boot() { applyTheme(getSavedTheme()); loadDefaultModel(); try { const result = await api("/api/me"); if (result.user) { user = result.user; await showApp(); activeAgent = state.agents.find((agent) => agent.id === state.selectedAgent) || null; setComposerAgent(); } else { if (getToken()) setToken(""); showAuth(); } } catch (error) { showAuth(); if (/Failed to fetch|NetworkError|Network request failed/i.test(error?.message || "")) setAuthError("Не удалось связаться с сервером. Проверьте интернет и попробуйте ещё раз."); } }
boot();
