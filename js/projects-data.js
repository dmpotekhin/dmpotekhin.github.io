// AI Engineering projects catalog — single bilingual data model.
// Rendered by js/projects.js. One record per project; EN/RU text inline (no duplicate sets).
// Facts marked "verified" come from repository inspection; owner-reported items are flagged.
// Private projects are described at a safe level only (no code, prompts, keys, paths, URLs).
window.PROJECTS_DATA = [
  {
    id: "japanese-learning-system",
    featured: true,
    visibility: "private-components",
    status: { en: "Personal · in active use", ru: "Личный · в активном использовании" },
    title: { en: "Japanese Learning AI System", ru: "AI-система изучения японского" },
    subtitle: {
      en: "A personalized, AI-powered Japanese learning environment",
      ru: "Персональная AI-среда изучения японского языка"
    },
    category: { en: "AI Agents · RAG · Learning", ru: "AI-агенты · RAG · Обучение" },
    short: {
      en: "A personal learning system combining a specialised agent, a textbook knowledge base, a study roadmap, conversation practice and a separate reading app — built to solve a real personal learning task.",
      ru: "Личная система обучения, объединяющая специализированного агента, базу знаний по учебникам, программу обучения, разговорную практику и отдельное приложение для чтения — создана для реальной личной задачи."
    },
    problem: {
      en: "Generic chat assistants give generic Japanese answers. Studying consistently needs grounded material (textbook vocabulary, JLPT-graded plans), spaced repetition, and explanations tied to the learner's actual current level — not a random answer each time.",
      ru: "Обычные чат-ассистенты дают общие ответы по японскому. Для системной учёбы нужен материал с опорой на источники (лексика учебников, планы по уровням JLPT), интервальное повторение и объяснения, привязанные к реальному текущему уровню — а не случайный ответ каждый раз."
    },
    solution: {
      en: "A dedicated agent profile backed by a local ChromaDB knowledge base of Japanese study material. The agent retrieves relevant material, grounds explanations in it, and follows a level-based study roadmap. A separate reader app covers the reading-practice side.",
      ru: "Отдельный профиль агента с локальной базой знаний ChromaDB по учебным материалам японского. Агент извлекает релевантный материал, опирает объяснения на него и следует программе по уровням. Отдельное приложение-ридер закрывает практику чтения."
    },
    architecture: {
      en: "Japanese Learning Agent (agent profile) → local ChromaDB knowledge base (textbook material) → retrieval → LLM → grounded explanations and practice. Japanese Reader is a separate application for reading practice, not a runtime module of the agent.",
      ru: "Агент японского (профиль агента) → локальная база знаний ChromaDB (материалы учебников) → извлечение → LLM → объяснения с опорой на источники и практика. Japanese Reader — отдельное приложение для практики чтения, а не runtime-модуль агента."
    },
    aiEngineering: {
      en: [
        "Retrieval-augmented answers over a local vector store (ChromaDB) with multilingual-e5-small embeddings",
        "Knowledge-grounded responses: explanations reference retrieved textbook material rather than free generation",
        "Level-aware study plans (JLPT-oriented roadmap N5→N1) driving what the agent teaches",
        "Prompt-driven conversation and pre-watch preparation workflows (e.g. preparing vocabulary and phrases before watching anime in Japanese)",
        "Spaced-repetition support (Anki deck generation from the same vocabulary source)"
      ],
      ru: [
        "Ответы с извлечением из локального векторного хранилища (ChromaDB) с эмбеддингами multilingual-e5-small",
        "Ответы с опорой на источники: объяснения ссылаются на извлечённый материал учебников, а не на свободную генерацию",
        "Программы по уровням (маршрут в духе JLPT N5→N1), задающие, что преподаёт агент",
        "Разговорные сценарии и подготовка к просмотру на промптах (например, лексика и фразы перед просмотром аниме на японском)",
        "Поддержка интервального повторения (генерация Anki-колоды из того же источника лексики)"
      ]
    },
    technologies: ["ChromaDB", "multilingual-e5-small", "RAG", "Anki", "JLPT N5–N1", "Hermes agent profile", "Prompt engineering"],
    engineeringDecisions: {
      en: [
        "Local, private knowledge base instead of cloud retrieval — study material stays on the machine",
        "Separate agent profile rather than one general assistant, so the persona, tools and sources stay focused",
        "Study roadmap and spaced repetition are explicit artefacts, not implicit in chat history"
      ],
      ru: [
        "Локальная приватная база знаний вместо облачного retrieval — учебные материалы остаются на машине",
        "Отдельный профиль агента, а не один общий ассистент, чтобы персона, инструменты и источники оставались сфокусированными",
        "Программа обучения и интервальное повторение — явные артефакты, а не неявная история чата"
      ]
    },
    testing: {
      en: "This is a personal tool. No independently published test suite was verified for the agent; behaviour is validated by daily real use. Stated here honestly rather than claiming automated coverage.",
      ru: "Это личный инструмент. Независимо опубликованного набора тестов для агента не подтверждено; поведение проверяется ежедневным реальным использованием. Указано честно, без заявлений об автоматизированном покрытии."
    },
    results: {
      en: "In active personal use for daily Japanese study: vocabulary, graded plans and pre-watch preparation.",
      ru: "В активном личном использовании для ежедневной учёбы: лексика, планы по уровням и подготовка к просмотру."
    },
    limitations: {
      en: "Single-user design; not a commercial product. Retrieval quality depends on the curated knowledge base. No published evaluation metrics.",
      ru: "Дизайн под одного пользователя; не коммерческий продукт. Качество извлечения зависит от подготовленной базы знаний. Опубликованных метрик оценки нет."
    },
    contribution: {
      en: "Designed the agent profile, knowledge base pipeline and study workflows; implemented with AI coding agents under manual review and real-use verification.",
      ru: "Спроектировал профиль агента, пайплайн базы знаний и учебные сценарии; реализация — с AI-агентами под ручным ревью и проверкой реальным использованием."
    },
    carousel: []
  },
  {
    id: "japanese-reader",
    featured: true,
    visibility: "public",
    status: { en: "Working application", ru: "Работающее приложение" },
    title: { en: "Japanese Reader", ru: "Japanese Reader" },
    subtitle: {
      en: "A personal reading-practice app — a free alternative to Satori Reader for my own needs",
      ru: "Личное приложение для практики чтения — бесплатная альтернатива Satori Reader под собственные задачи"
    },
    category: { en: "Web app · Japanese · Frontend", ru: "Веб-приложение · Японский · Фронтенд" },
    short: {
      en: "A web app for practising reading Japanese: automatic furigana, click-to-dictionary, kanji stroke order, paragraph and selection translation, text-to-speech and a built-in library of graded texts.",
      ru: "Веб-приложение для практики чтения японского: автоматическая фуригана, словарь по клику, порядок черт кандзи, перевод абзацев и выделения, озвучка и встроенная библиотека текстов по уровням."
    },
    problem: {
      en: "Reading real Japanese requires furigana, instant dictionary lookup and stroke-order references in one place. Existing readers like Satori Reader are paid; for personal use a focused free tool is enough.",
      ru: "Чтение реального японского требует фуриганы, мгновенного словаря и порядка черт в одном месте. Готовые ридеры вроде Satori Reader платные; для личного использования достаточно сфокусированного бесплатного инструмента."
    },
    solution: {
      en: "A React single-page app with morphological analysis to render furigana, a dictionary popover, embedded stroke-order trainers, translation modes and speech synthesis. Not a full Satori Reader equivalent — the features that matter for my reading practice.",
      ru: "React SPA с морфологическим анализом для фуриганы, всплывающим словарём, встроенными тренажёрами порядка черт, режимами перевода и синтезом речи. Не полный аналог Satori Reader — только функции, нужные для моей практики чтения."
    },
    architecture: {
      en: "Vite + React 18 + TypeScript + Tailwind + Zustand. Furigana via kuroshiro + kuromoji; dictionary via jisho.org; stroke order via KanjiVG; progress and known-kanji stored in localStorage.",
      ru: "Vite + React 18 + TypeScript + Tailwind + Zustand. Фуригана через kuroshiro + kuromoji; словарь через jisho.org; порядок черт через KanjiVG; прогресс и известные кандзи — в localStorage."
    },
    aiEngineering: {
      en: [
        "Morphological analysis (kuromoji) to place furigana only on kanji",
        "Known-kanji system that hides furigana via CSS rules — no text re-render",
        "Dictionary and stroke-order lookup integrated into the reading flow",
        "Translation modes (RU / EN / both) for paragraphs and selections"
      ],
      ru: [
        "Морфологический анализ (kuromoji) для фуриганы только над кандзи",
        "Система «известных кандзи», скрывающая фуригану через CSS-правила — без перерисовки текста",
        "Словарь и порядок черт, встроенные в процесс чтения",
        "Режимы перевода (RU / EN / оба) для абзацев и выделения"
      ]
    },
    technologies: ["React 18", "TypeScript", "Vite", "Tailwind", "Zustand", "kuroshiro", "kuromoji", "KanjiVG", "jisho.org", "Web Speech API"],
    engineeringDecisions: {
      en: [
        "Client-only: no backend, progress kept in localStorage",
        "CSS-driven furigana toggling and known-kanji hiding for zero re-render",
        "125 texts across 25 topics and 5 JLPT levels bundled as static data"
      ],
      ru: [
        "Только клиент: без бэкенда, прогресс в localStorage",
        "Переключение фуриганы и скрытие известных кандзи на CSS ради нулевой перерисовки",
        "125 текстов по 25 темам и 5 уровням JLPT как статические данные"
      ]
    },
    testing: {
      en: "No automated test script is defined in package.json (build via tsc + vite). Verification is manual, through real reading sessions. State honestly: no published test coverage.",
      ru: "Автоматического скрипта тестов в package.json нет (сборка через tsc + vite). Проверка ручная, в реальных сессиях чтения. Честно: опубликованного покрытия тестами нет."
    },
    results: {
      en: "A working personal reader used for regular Japanese reading practice.",
      ru: "Рабочий личный ридер, используемый для регулярной практики чтения на японском."
    },
    limitations: {
      en: "Not feature-equivalent to Satori Reader. Dictionary and translation depend on external services (jisho.org, translation provider). Local-only progress.",
      ru: "Не эквивалентен Satori Reader по функциям. Словарь и перевод зависят от внешних сервисов (jisho.org, провайдер перевода). Прогресс только локальный."
    },
    contribution: {
      en: "Designed the reading UX and feature set; built the frontend with AI coding agents under manual review, verified by real reading use.",
      ru: "Спроектировал UX чтения и набор функций; фронтенд собран с AI-агентами под ручным ревью, проверено реальным чтением."
    },
    carousel: []
  },
  {
    id: "ai-command-center",
    featured: true,
    visibility: "private",
    status: { en: "Private · in progress", ru: "Приватный · в работе" },
    title: { en: "AI Command Center", ru: "AI Command Center" },
    subtitle: {
      en: "Orchestration and governance layer for AI agents",
      ru: "Слой оркестрации и управления AI-агентами"
    },
    category: { en: "AI Orchestration · Governance", ru: "Оркестрация AI · Управление" },
    short: {
      en: "A private system for coordinating multiple AI agents with explicit capabilities, task planning, approvals and execution control. Described at a safe, high level — the repository and internals are private.",
      ru: "Приватная система координации нескольких AI-агентов с явными возможностями, планированием задач, согласованиями и контролем исполнения. Описано на безопасном уровне — репозиторий и внутренности приватны."
    },
    problem: {
      en: "Giving agents real tools without structure is unsafe: capabilities are unclear, actions are hard to audit, and there is no consistent place for planning, approvals and observability.",
      ru: "Давать агентам реальные инструменты без структуры небезопасно: возможности неясны, действия трудно аудировать, нет единого места для планирования, согласований и наблюдаемости."
    },
    solution: {
      en: "A control layer with an agent registry and explicit capability governance, task planning, approval workflows, execution control and observability, so agent actions stay bounded and auditable.",
      ru: "Слой управления с реестром агентов и явным управлением возможностями, планированием задач, workflow согласований, контролем исполнения и наблюдаемостью — чтобы действия агентов оставались ограниченными и аудируемыми."
    },
    architecture: {
      en: "Conceptual: Agent Registry + capability policies → task planner → approval gate → execution control → observability. Specific components and internals are private.",
      ru: "Концептуально: реестр агентов + политики возможностей → планировщик задач → шлюз согласований → контроль исполнения → наблюдаемость. Конкретные компоненты и внутренности приватны."
    },
    aiEngineering: {
      en: [
        "Agent registry with per-agent capability scopes",
        "Capability governance and explicit tool permissions",
        "Task planning with approval workflows before risky actions",
        "Execution control and observability for agent runs",
        "Model routing (owner-reported)"
      ],
      ru: [
        "Реестр агентов со скоупами возможностей на каждого",
        "Управление возможностями и явные права на инструменты",
        "Планирование задач с согласованиями перед рискованными действиями",
        "Контроль исполнения и наблюдаемость прогонов агентов",
        "Маршрутизация моделей (по данным владельца)"
      ]
    },
    technologies: ["Python", "Agent orchestration", "Capability governance", "Approval workflows", "Observability"],
    engineeringDecisions: {
      en: [
        "Explicit permissions over implicit trust",
        "Approvals as a first-class step, not an afterthought",
        "Observability built into the control layer"
      ],
      ru: [
        "Явные права вместо неявного доверия",
        "Согласования как полноценный шаг, а не запоздалая мысль",
        "Наблюдаемость, встроенная в слой управления"
      ]
    },
    testing: {
      en: "Status and test results are not published while the project is private and in progress. Not claimed as production-ready.",
      ru: "Статус и результаты тестов не публикуются, пока проект приватный и в работе. Не заявляется как production-ready."
    },
    results: {
      en: "An in-progress control layer for personal multi-agent work.",
      ru: "Слой управления в разработке для личной работы с несколькими агентами."
    },
    limitations: {
      en: "Private and unfinished; some capabilities are planned, not complete. Details intentionally withheld.",
      ru: "Приватный и незавершённый; часть возможностей запланирована, не завершена. Детали намеренно не раскрываются."
    },
    contribution: {
      en: "Designed the orchestration and governance approach; implementation with AI coding agents, human review, iterative development.",
      ru: "Спроектировал подход к оркестрации и управлению; реализация с AI-агентами, ручным ревью, итеративной разработкой."
    },
    carousel: []
  },
  {
    id: "obsidian-brain",
    featured: false,
    visibility: "public",
    status: { en: "Working MCP memory layer", ru: "Работающий слой памяти MCP" },
    title: { en: "Obsidian Brain", ru: "Obsidian Brain" },
    subtitle: {
      en: "MCP memory layer for AI agents, backed by an Obsidian vault",
      ru: "Слой памяти MCP для AI-агентов на базе Obsidian-хранилища"
    },
    category: { en: "Agent Memory · MCP", ru: "Память агента · MCP" },
    short: {
      en: "An MCP memory layer where agents record signals about user preferences; a deterministic rule engine processes them into structured preferences with evidence tracking.",
      ru: "Слой памяти MCP, где агенты фиксируют сигналы о предпочтениях пользователя; детерминированный движок правил преобразует их в структурированные предпочтения с отслеживанием доказательств."
    },
    problem: {
      en: "Agent memory tends to be an opaque blob. Preferences need to be inspectable, grounded in evidence, and processed deterministically rather than guessed.",
      ru: "Память агента часто — непрозрачный ком. Предпочтения должны быть инспектируемыми, опираться на доказательства и обрабатываться детерминированно, а не угадываться."
    },
    solution: {
      en: "Signals flow from an inbox into a deterministic 'Dream' engine that produces structured preference files (unconfirmed → confirmed), with evidence tracking and SQLite FTS5 full-text search for retrieval.",
      ru: "Сигналы идут из inbox в детерминированный движок «Dream», который создаёт структурированные файлы предпочтений (неподтверждённые → подтверждённые), с отслеживанием доказательств и полнотекстовым поиском SQLite FTS5."
    },
    architecture: {
      en: "inbox/signal.md → Dream Engine → preferences/pref-*.md (unconfirmed → confirmed). Store: Obsidian vault + SQLite FTS5 for search.",
      ru: "inbox/signal.md → Dream Engine → preferences/pref-*.md (неподтверждённые → подтверждённые). Хранилище: Obsidian-хранилище + SQLite FTS5 для поиска."
    },
    aiEngineering: {
      en: [
        "Deterministic memory lifecycle (signals → preferences), not free-form summarisation",
        "SQLite FTS5 full-text search for context retrieval (keyword, not vector)",
        "Evidence tracking so each preference is grounded",
        "MCP interface so agents can read/write memory as a tool"
      ],
      ru: [
        "Детерминированный жизненный цикл памяти (сигналы → предпочтения), а не свободное суммаризирование",
        "Полнотекстовый поиск SQLite FTS5 для извлечения контекста (ключевой, не векторный)",
        "Отслеживание доказательств — каждое предпочтение обосновано",
        "Интерфейс MCP, чтобы агенты читали/писали память как инструмент"
      ]
    },
    technologies: ["Python", "MCP", "Obsidian", "SQLite FTS5"],
    engineeringDecisions: {
      en: [
        "Deterministic rule engine over LLM guessing for durable preferences",
        "Markdown-in-vault as the source of truth, human-readable and editable"
      ],
      ru: [
        "Детерминированный движок правил вместо LLM-угадывания для устойчивых предпочтений",
        "Markdown в хранилище как источник истины — читаемый и редактируемый"
      ]
    },
    testing: {
      en: "Public project; details in the repository README. Behaviour described from the documented architecture.",
      ru: "Публичный проект; детали в README репозитория. Поведение описано по задокументированной архитектуре."
    },
    results: {
      en: "A working memory layer used by agents to persist grounded preferences.",
      ru: "Работающий слой памяти, которым агенты сохраняют обоснованные предпочтения."
    },
    limitations: {
      en: "FTS5 is keyword search, not semantic/vector search. Memory quality depends on curated signals.",
      ru: "FTS5 — ключевой поиск, не семантический/векторный. Качество памяти зависит от подготовленных сигналов."
    },
    contribution: {
      en: "Designed the memory lifecycle and deterministic engine; implemented with AI coding agents under review.",
      ru: "Спроектировал жизненный цикл памяти и детерминированный движок; реализация с AI-агентами под ревью."
    },
    carousel: []
  },
  {
    id: "local-ai-infrastructure",
    featured: false,
    visibility: "private",
    status: { en: "Running local stack", ru: "Работающий локальный стек" },
    title: { en: "Local AI Infrastructure", ru: "Локальная AI-инфраструктура" },
    subtitle: {
      en: "A local LLM hub with model routing and resource management",
      ru: "Локальный LLM-хаб с маршрутизацией моделей и управлением ресурсами"
    },
    category: { en: "AI Infrastructure · Local inference", ru: "AI-инфраструктура · Локальный инференс" },
    short: {
      en: "A local hub serving multiple LLMs through one OpenAI-compatible endpoint, with explicit presets, VRAM-aware one-model-at-a-time serving, and loopback-only access.",
      ru: "Локальный хаб, обслуживающий несколько LLM через один OpenAI-совместимый endpoint, с явными пресетами, VRAM-осознанной работой «одна модель за раз» и доступом только через loopback."
    },
    problem: {
      en: "Running several models locally competes for VRAM and throughput. Ad-hoc switching is fragile, and a self-written router adds failure points without measured benefit.",
      ru: "Несколько моделей локально конкурируют за VRAM и пропускную способность. Ручное переключение хрупко, а собственный роутер добавляет точки отказа без измеренной выгоды."
    },
    solution: {
      en: "Use llama.cpp router mode as the hub: one process, one endpoint, presets in a models config, one heavy model at a time, loopback-only, with metrics/props for observability.",
      ru: "Использовать роутер-режим llama.cpp как хаб: один процесс, один endpoint, пресеты в конфиге моделей, одна тяжёлая модель за раз, только loopback, с metrics/props для наблюдаемости."
    },
    architecture: {
      en: "Clients → local hub (llama.cpp router, loopback) → model preset (default 27B; 35B experimental; coder). One model loaded at a time; independent from the image-generation service.",
      ru: "Клиенты → локальный хаб (роутер llama.cpp, loopback) → пресет модели (по умолчанию 27B; 35B экспериментальная; coder). Одна модель за раз; независимо от сервиса генерации изображений."
    },
    aiEngineering: {
      en: [
        "Model routing via presets, not a custom router",
        "VRAM-aware scheduling: one heavy model at a time",
        "OpenAI-compatible endpoint for all clients",
        "Observability via /metrics and /props",
        "Security: loopback-only + SSH tunnel, per-client API keys"
      ],
      ru: [
        "Маршрутизация моделей через пресеты, а не собственный роутер",
        "VRAM-осознанное планирование: одна тяжёлая модель за раз",
        "OpenAI-совместимый endpoint для всех клиентов",
        "Наблюдаемость через /metrics и /props",
        "Безопасность: только loopback + SSH-туннель, отдельные API-ключи на клиента"
      ]
    },
    technologies: ["llama.cpp", "OpenAI-compatible API", "AMD iGPU", "Vulkan", "systemd", "Prometheus metrics"],
    engineeringDecisions: {
      en: [
        "Reuse llama.cpp router instead of writing a new router",
        "One heavy model at a time given shared memory bandwidth and host RAM limits",
        "No model auto-loaded at startup",
        "Independent from the image service to avoid mutual failure"
      ],
      ru: [
        "Переиспользовать роутер llama.cpp вместо написания нового",
        "Одна тяжёлая модель за раз из-за общей пропускной способности памяти и лимитов RAM",
        "Ни одна модель не грузится при старте",
        "Независимость от сервиса изображений во избежание взаимных отказов"
      ]
    },
    testing: {
      en: "Operational verification through real use: preset switching, /metrics and /props responses, loopback access. No published benchmark numbers.",
      ru: "Эксплуатационная проверка реальным использованием: переключение пресетов, ответы /metrics и /props, доступ по loopback. Опубликованных бенчмарков нет."
    },
    results: {
      en: "A working local hub serving multiple models to local clients.",
      ru: "Работающий локальный хаб, обслуживающий несколько моделей локальным клиентам."
    },
    limitations: {
      en: "Hardware-bound: VRAM and RAM limit concurrency and context size. Some observability limited to the loaded model.",
      ru: "Ограничено железом: VRAM и RAM ограничивают параллельность и размер контекста. Часть наблюдаемости доступна только для загруженной модели."
    },
    contribution: {
      en: "Designed the hub architecture and decisions; operations and docs; implementation with AI agents under review.",
      ru: "Спроектировал архитектуру хаба и решения; эксплуатация и документация; реализация с AI-агентами под ревью."
    },
    carousel: []
  },
  {
    id: "comfyui-strix-halo",
    featured: false,
    visibility: "private",
    status: { en: "Private · working studio", ru: "Приватный · рабочий studio" },
    title: { en: "Local Image & Video Studio", ru: "Локальный studio изображений и видео" },
    subtitle: {
      en: "A local AI creator studio on an AMD Strix Halo machine",
      ru: "Локальный AI-studio для создания изображений и видео на AMD Strix Halo"
    },
    category: { en: "Generative AI · Local infrastructure", ru: "Генеративный AI · Локальная инфраструктура" },
    short: {
      en: "A local creation studio: a diffusion engine with a curated workflow catalog, a friendly web Studio in front of it, and password-protected LAN access. All local, no cloud inference.",
      ru: "Локальный studio: движок диффузии с каталогом workflow, дружественный веб-Studio поверх него и доступ по LAN под паролем. Всё локально, без облачного инференса."
    },
    problem: {
      en: "Raw diffusion tooling is powerful but rough for daily use; running it well on an AMD iGPU needs resource care, and sharing it on the LAN needs a door with authentication.",
      ru: "Голый инструментарий диффузии мощен, но груб для ежедневного использования; на AMD iGPU нужна забота о ресурсах, а для доступа по LAN — дверь с аутентификацией."
    },
    solution: {
      en: "A curated catalog of workflows with a FastAPI + vanilla-JS Studio UI, resource-aware operation on ROCm/Vulkan, and a password-protected LAN door to the native UI.",
      ru: "Каталог workflow с UI Studio на FastAPI + vanilla-JS, ресурс-осознанная работа на ROCm/Vulkan и доступ к нативному UI по LAN под паролем."
    },
    architecture: {
      en: "Studio (FastAPI + vanilla JS) → workflow catalog → diffusion engine (ComfyUI) → outputs. Runs entirely on-machine; LAN access gated by a password.",
      ru: "Studio (FastAPI + vanilla JS) → каталог workflow → движок диффузии (ComfyUI) → результаты. Работает целиком на машине; доступ по LAN закрыт паролем."
    },
    aiEngineering: {
      en: [
        "Curated workflow catalog for image and video generation",
        "Resource management on an AMD iGPU (ROCm/Vulkan)",
        "Backend/API in front of the engine, job orchestration",
        "Password-protected LAN exposure"
      ],
      ru: [
        "Отобранный каталог workflow для генерации изображений и видео",
        "Управление ресурсами на AMD iGPU (ROCm/Vulkan)",
        "Бэкенд/API перед движком, оркестрация задач",
        "Доступ по LAN под паролем"
      ]
    },
    technologies: ["ComfyUI", "ROCm", "Vulkan", "FastAPI", "Vanilla JS", "AMD Strix Halo"],
    engineeringDecisions: {
      en: [
        "Keep the engine as ComfyUI; build a thin, friendly layer in front",
        "Resource-aware operation given shared VRAM",
        "Authentication required for LAN access"
      ],
      ru: [
        "Оставить движок ComfyUI; построить тонкий дружественный слой сверху",
        "Ресурс-осознанная работа с учётом общей VRAM",
        "Аутентификация обязательна для доступа по LAN"
      ]
    },
    testing: {
      en: "Historical metrics exist but are dated; not re-run for this page. Described as working, not benchmarked here.",
      ru: "Исторические метрики есть, но датированы; для этой страницы не перезапускались. Описано как рабочее, без бенчмарков здесь."
    },
    results: {
      en: "A working local studio for image and video generation.",
      ru: "Работающий локальный studio для генерации изображений и видео."
    },
    limitations: {
      en: "Hardware-bound on an AMD iGPU; private; performance depends on the loaded models.",
      ru: "Ограничено AMD iGPU; приватный; производительность зависит от загруженных моделей."
    },
    contribution: {
      en: "Designed and operate the studio layer; implementation with AI agents under review.",
      ru: "Спроектировал слой studio и эксплуатирую; реализация с AI-агентами под ревью."
    },
    carousel: []
  }
];
