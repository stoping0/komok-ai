# komok.ai — план реализации

## Цель
Создать отдельный продукт komok.ai в собственном Webdev-проекте, не подключая и не изменяя Ghost Translate. Первая production-версия — спокойный Liquid Glass workspace с email/password-входом, серверным Komok 1 через встроенный LLM runtime, Markdown-таблицами и code blocks, а также конструктором пользовательских агентов.

## Архитектура
- `index.html`, `styles.css`, `app.js` — лёгкий клиентский SPA без внешних ключей; состояние загружается через API и используется только для временного UI-состояния.
- `server.js` — Node HTTP-сервер на `0.0.0.0:$PORT`, статическая раздача, API email/password, HttpOnly-сессии `komok_session`, SQL-слой через `mysql2` и серверный вызов встроенного LLM runtime.
- Managed MySQL хранит `users`, `sessions`, `agents`, `chats`, `messages` и применяет идемпотентную схему при старте. Пароли хранятся только как scrypt-хэши с солью; исходные пароли и LLM-ключи никогда не попадают в браузер.
- `/api/chat` принимает только сообщения текущего пользователя, применяет выбранные инструкции агента и вызывает встроенный runtime с явной моделью. Базовый Komok 1 — `gpt-6-sol`, доступный в актуальном каталоге и сохранённый в исходном направлении; варианты в конструкторе — `gpt-6-luna` и `gpt-5-mini`.
- `/api/models`, `/api/me`, `/api/auth/email`, `/api/logout`, `/api/agents`, `/api/chats` и `/api/chat` образуют минимальный API. Все приватные маршруты проверяют серверную сессию и owner scope.
- `/manus-routes.json` описывает единственный клиентский маршрут `/`; системные, API и health paths не входят в manifest.
- `/ _app/health` (без пробела в реальном path: `/_app/health`) возвращает unauthenticated 200 для container readiness.

## Design direction
### Design Movement
Предоставленный Liquid Glass-прототип: воздушный светлый workspace на ледяном blue-tint фоне, полупрозрачные панели, blur/saturate, шум, мягкие cobalt-градиенты и текучие spring-like переходы.

### Core Principles
1. Content over chrome: текст, таблицы и код читаются внутри спокойных glass-поверхностей.
2. Layered workspace: sidebar для пространств и агентов, центральная лента диалога, постоянно доступный composer.
3. Soft physics: hover-lift, spring-like transitions и welcome-анимация создают ощущение живого продукта без шума.
4. Honest product behavior: email/password явно проходит через серверную сессию, Komok 1 вызывается только backend-ом, недоступные возможности не имитируются.

### Color Philosophy
Молочный `#f5f7fb` и ледяной `#eaf1ff` дают ощущение тихого чистого пространства; собственный Komok cobalt `#2858d8` маркирует действие и активное состояние; ink `#182033` обеспечивает длинное чтение, а slate `#6b7385` оставляет вторичный текст лёгким.

### Layout Paradigm
Не центрированная маркетинговая сетка, а workspace-оболочка: фиксированная боковая навигация, широкая центральная surface для чата и floating composer, который остаётся доступным поверх контента.

### Signature Elements
- Комок-логомарк из трёх световых вертикалей в мягком cobalt-градиенте.
- Полупрозрачные панели с шумом, pseudo-highlight, blur/saturate и SVG displacement.
- Orbit/welcome-мотив вокруг AI-ядра и мягкие статусные orb-индикаторы.

### Interaction Philosophy
Каждое действие должно быть очевидным и обратимым: кнопки слегка поднимаются, активные пункты получают светлую glass-подложку, menu ··· раскрывает настройки агента и всегда содержит путь назад к чатам.

### Animation
Использовать короткие 180–300ms transitions с cubic-bezier easing; staggered message/welcome entrance; медленный orbit/float только для декоративных элементов; не анимировать текст так, чтобы он терял читаемость.

### Typography System
Системный стек `Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif`; крупные плотные заголовки с отрицательным tracking, 10–12px uppercase eyebrow и 14px основной текст; код — системный monospace.

### Brand Essence
Komok — личное AI-пространство для людей, которым нужны точные ответы, рабочий код и понятные агенты без лишнего шума. Характер: собранный, умный, живой.

### Brand Voice
Заголовки короткие и тёплые, CTA конкретные, микрокопия без маркетинговой воды. Примеры: «Соберу это в рабочий вариант.» и «Коротко: вот решение и почему оно подходит.»

### Wordmark & Logo
Wordmark `komok.ai` сопровождается отдельным скруглённым cobalt-кубиком с тремя вертикальными световыми штрихами — визуальная метафора собранной мысли и имени Komok.

### Signature Brand Color
Komok Cobalt `#2858d8` — собственный цвет действий, активных состояний и живого AI-статуса.

## Структура экранов
1. Auth: логотип, email, пароль, вход/создание аккаунта, серверная сессия и явная отметка, что Google OAuth не используется.
2. Chats: sidebar с навигацией, агентами и профилем, центральный empty state, новый чат и composer.
3. Chat: сообщения с безопасным Markdown rendering, таблицами, fenced code blocks и копированием кода.
4. Agent builder: точная фраза «Создайте своего первого агента!», выбор аватара, названия, модели и инструкций.
5. Agent welcome: точная фраза «Добро пожаловать, надеюсь тут будет не скучно!», анимация аватара, меню ···, смена модели и возврат к чатам.

## Production constraints
- Не использовать Ghost Translate, его директорию, проект или публикацию.
- Не использовать Google OAuth: приложение имеет собственную email/password-регистрацию и login.
- Не размещать `MANUS_API_KEY`, `BUILT_IN_FORGE_API_KEY`, `DATABASE_URL` или другие серверные значения в клиентском bundle.
- Встроенный LLM runtime вызывается сервером с явной моделью и ограниченным контекстом; ошибки runtime показываются пользователю без ложного ответа.
- Сессия приложения использует имя `komok_session`, `HttpOnly`, `Path=/`, а для HTTPS Preview — `SameSite=None; Secure`; локальный HTTP допускает `SameSite=Lax`.
