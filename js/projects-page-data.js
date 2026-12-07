/*
 * Projects page data — the catalog behind projects.html.
 *
 * This file is the single source of truth for the public Projects page.
 * It is intentionally separate from js/projects-data.js (the curated
 * interactive showcase on the home page) so the home showcase can stay a
 * small highlight reel while this catalog grows.
 *
 * The `portfolio-project-add` skill appends new entries here. Each entry is
 * rendered as a card with a slide carousel: Overview -> Stack -> How it works
 * -> Result. Every text field is bilingual {en, ru}.
 *
 * Publication rules (enforced by scripts/scan_public.py at build time):
 *   - Public repositories only. No private infrastructure, no hostnames,
 *     no local paths, no tokens, no personal vault data.
 *   - Do not name private projects or forbidden terms in any field.
 *   - Wrapper repositories must be labelled as wrappers, not owned upstreams.
 *   - Test results are historical unless freshly verified; never imply a
 *     fresh run that did not happen.
 */

const PROJECTS_PAGE_DATA = [
  {
    id: "obsidian-brain",
    title: { en: "Obsidian Brain", ru: "Obsidian Brain" },
    category: { en: "AI Systems", ru: "AI-системы" },
    status: { en: "Public", ru: "Публичный" },
    summary: {
      en: "A local-first knowledge and agent-memory system for an Obsidian vault: a deterministic rule engine turns raw signals into durable preferences with evidence and quarantine.",
      ru: "Локальная система знаний и агентной памяти для хранилища Obsidian: детерминированный rule-engine превращает сырые сигналы в устойчивые предпочтения с доказательной базой и карантином."
    },
    stack: ["TypeScript", "Bun", "MCP", "Rule engine", "Local-first"],
    github: "https://github.com/dmpotekhin/obsidian-brain",
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "An agent memory layer that runs entirely on the local machine. It ingests interaction signals, distils them into preferences, and keeps an auditable trail so nothing is remembered without evidence.",
          ru: "Слой агентной памяти, работающий полностью на локальной машине. Он принимает сигналы взаимодействия, сводит их в предпочтения и ведёт аудируемый журнал, чтобы ничего не запоминалось без доказательств."
        }
      },
      {
        type: "stack",
        title: { en: "Stack", ru: "Стек" },
        bullets: {
          en: ["TypeScript on Bun (v1.1+)", "Model Context Protocol (MCP) tools", "Deterministic rule engine (no hidden LLM writes)", "Local-first storage in an Obsidian vault"],
          ru: ["TypeScript на Bun (v1.1+)", "Инструменты Model Context Protocol (MCP)", "Детерминированный rule-engine (без скрытых LLM-записей)", "Локальное хранение в хранилище Obsidian"]
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        body: {
          en: "A fixed lifecycle moves data through five stages: Signals -> Preferences -> Dream (rule engine) -> Evidence -> Quarantine. Each transition is rule-based and reversible, so the memory can be inspected and corrected.",
          ru: "Фиксированный жизненный цикл проводит данные через пять стадий: Signals -> Preferences -> Dream (rule engine) -> Evidence -> Quarantine. Каждый переход основан на правилах и обратим, поэтому память можно проверять и исправлять."
        }
      },
      {
        type: "result",
        title: { en: "Why it matters", ru: "Зачем это" },
        body: {
          en: "It demonstrates agentic systems engineering with a QA mindset: deterministic, auditable behaviour instead of opaque model writes — the same discipline I apply to test automation.",
          ru: "Это демонстрация инженерии агентных систем с QA-подходом: детерминированное, аудируемое поведение вместо непрозрачных LLM-записей — та же дисциплина, что я применяю в тест-автоматизации."
        }
      }
    ]
  },
  {
    id: "dadata-parser",
    title: { en: "DaData Parser", ru: "DaData Parser" },
    category: { en: "Python CLI", ru: "Python CLI" },
    status: { en: "Public · MIT", ru: "Публичный · MIT" },
    summary: {
      en: "A resilient command-line tool that normalises Russian company and person data through the DaData API, with checkpoint/resume, cross-platform file locking, rate limiting and spreadsheet-injection protection.",
      ru: "Отказоустойчивый CLI-инструмент, нормализующий данные российских компаний и людей через API DaData, с checkpoint/resume, блокировкой файлов между платформами, ограничением частоты запросов и защитой от CSV-инъекций."
    },
    stack: ["Python", "CLI", "REST API", "Rate limiting", "Offline tests"],
    github: "https://github.com/dmpotekhin/dadata-parser",
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "Batch-enriches spreadsheets with official registry data. Built to run unattended for large inputs without corrupting state or exceeding API limits.",
          ru: "Пакетно обогащает таблицы данными официальных реестров. Создан для автономной работы на больших объёмах без порчи состояния и без превышения лимитов API."
        }
      },
      {
        type: "stack",
        title: { en: "Stack", ru: "Стек" },
        bullets: {
          en: ["Python 3, command-line interface", "DaData REST API", "Sliding-window rate limiter", "Local offline mock server for tests"],
          ru: ["Python 3, интерфейс командной строки", "REST API DaData", "Скользящий ограничитель частоты запросов", "Локальный offline mock-сервер для тестов"]
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        bullets: {
          en: ["Checkpoint/resume via a state file (dadata_state.json)", "Cross-platform locking: fcntl on POSIX, msvcrt on Windows", "Rate limit: 30 req/min sliding window, 10 000/day cap", "Spreadsheet-injection neutralisation of formulas", "Offline architecture: a threaded mock server stands in for the live API in tests"],
          ru: ["Checkpoint/resume через файл состояния (dadata_state.json)", "Блокировка между платформами: fcntl на POSIX, msvcrt на Windows", "Лимит: 30 запросов/мин скользящим окном, потолок 10 000/день", "Нейтрализация CSV-инъекций в формулах", "Offline-архитектура: потоковый mock-сервер заменяет живой API в тестах"]
        }
      },
      {
        type: "result",
        title: { en: "Verification", ru: "Проверка" },
        body: {
          en: "46 test functions across CLI, identifier selection, rate limiter and review fixes. Historical offline result last reported 2026-12-06; offline mocks do not prove live API behaviour and no fresh run is claimed here.",
          ru: "46 тест-функций: CLI, выбор идентификаторов, ограничитель частоты, правки по ревью. Исторический offline-результат, в последний раз зафиксирован 2026-12-06; offline-mocks не доказывают поведение живого API, и свежий запуск здесь не заявляется."
        }
      }
    ]
  },
  {
    id: "rag-assistant",
    title: { en: "RAG Assistant", ru: "RAG-ассистент" },
    category: { en: "RAG / LLM", ru: "RAG / LLM" },
    status: { en: "Public · MIT", ru: "Публичный · MIT" },
    summary: {
      en: "A retrieval-augmented generation assistant that answers from a personal knowledge vault, combining a local LLM, a vector store and voice input.",
      ru: "RAG-ассистент, отвечающий из личного хранилища знаний: локальная LLM, векторное хранилище и голосовой ввод."
    },
    stack: ["Python", "FastAPI", "DeepSeek", "ChromaDB", "Voice input"],
    github: "https://github.com/dmpotekhin/Rag-assistant",
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "Ask questions in natural language or by voice; the assistant retrieves relevant notes from an Obsidian vault and grounds the answer with a local LLM.",
          ru: "Задавай вопросы текстом или голосом; ассистент находит нужные заметки в хранилище Obsidian и строит ответ на локальной LLM."
        }
      },
      {
        type: "stack",
        title: { en: "Stack", ru: "Стек" },
        bullets: {
          en: ["FastAPI backend", "DeepSeek LLM", "ChromaDB vector store", "Handy.app voice input", "Serves on a local port (8765)"],
          ru: ["Бэкенд на FastAPI", "LLM DeepSeek", "Векторное хранилище ChromaDB", "Голосовой ввод Handy.app", "Локальный порт (8765)"]
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        body: {
          en: "Documents are chunked and embedded into ChromaDB; a query retrieves the top passages, which are passed to DeepSeek with a grounding prompt. Voice input is transcribed before retrieval.",
          ru: "Документы разбиваются на чанки и индексируются в ChromaDB; запрос извлекает лучшие фрагменты, которые передаются DeepSeek с промптом заземления. Голосовой ввод транскрибируется до поиска."
        }
      }
    ]
  },
  {
    id: "japanese-reader",
    title: { en: "Japanese Reader", ru: "Japanese Reader" },
    category: { en: "Web App", ru: "Веб-приложение" },
    status: { en: "Public", ru: "Публичный" },
    summary: {
      en: "A web app for practising Japanese reading: automatic furigana, dictionary lookup, text-to-speech and a kanji stroke-order trainer, with a library of graded texts.",
      ru: "Веб-приложение для практики чтения японского: автоматическая фуригана, словарь, озвучка и тренажёр порядка черт иероглифов, с библиотекой текстов по уровням."
    },
    stack: ["TypeScript", "React", "Tailwind", "KanjiVG", "TTS"],
    github: "https://github.com/dmpotekhin/japanese-reader",
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "Inspired by Satori Reader. Read graded Japanese texts with instant help: furigana for unknown readings, tap-to-translate dictionary, audio, and a stroke-order trainer for kanji.",
          ru: "Вдохновлено Satori Reader. Читай японские тексты по уровням с моментальной помощью: фуригана для незнакомых чтений, словарь по тапу, озвучка и тренажёр порядка черт для кандзи."
        }
      },
      {
        type: "stack",
        title: { en: "Stack", ru: "Стек" },
        bullets: {
          en: ["TypeScript + React", "Tailwind CSS (dark mode, JP font sizes)", "KanjiVG for stroke-order animation", "Text-to-speech playback"],
          ru: ["TypeScript + React", "Tailwind CSS (тёмная тема, JP-шрифты)", "KanjiVG для анимации порядка черт", "Озвучка (text-to-speech)"]
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        body: {
          en: "A library of 125 texts across 25 topics and 5 JLPT levels. Each kanji embeds a KanjiVG iframe with step-by-step stroke order, auto-play and speed control; a known-kanji list tracks progress.",
          ru: "Библиотека из 125 текстов по 25 темам и 5 уровням JLPT. Для каждого кандзи встроен KanjiVG-iframe с пошаговым порядком черт, автопроигрышем и регулировкой скорости; список «известных» кандзи отслеживает прогресс."
        }
      }
    ]
  },
  {
    id: "hunyuan3d-wrapper",
    title: { en: "Hunyuan3D (local install wrapper)", ru: "Hunyuan3D (wrapper локальной установки)" },
    category: { en: "Local AI / 3D", ru: "Локальный AI / 3D" },
    status: { en: "Public · wrapper", ru: "Публичный · wrapper" },
    summary: {
      en: "A wrapper repository that documents and automates a local installation of the open-source Hunyuan3D-2.1 model on AMD hardware, with a loopback-only Gradio launcher. Not the upstream model itself.",
      ru: "Wrapper-репозиторий, который документирует и автоматизирует локальную установку открытой модели Hunyuan3D-2.1 на оборудовании AMD, с Gradio-лаунчером только на loopback. Не сама upstream-модель."
    },
    stack: ["Python", "AMD ROCm", "Gradio", "Local install"],
    github: "https://github.com/dmpotekhin/hunyuan3d",
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "Helps run the open-source Hunyuan3D-2.1 text-to-3D model locally on an AMD GPU. The repository is a setup/launcher wrapper; credit for the model belongs to its upstream authors.",
          ru: "Помогает запускать открытую модель text-to-3D Hunyuan3D-2.1 локально на AMD GPU. Репозиторий — wrapper установки/запуска; права на модель принадлежат её upstream-авторам."
        }
      },
      {
        type: "stack",
        title: { en: "Stack", ru: "Стек" },
        bullets: {
          en: ["Python environment for the model", "AMD ROCm GPU stack", "Gradio web launcher on loopback only (not network-exposed)", "License-compliant weight download"],
          ru: ["Python-окружение для модели", "GPU-стек AMD ROCm", "Gradio-лаунчер только на loopback (не доступен из сети)", "Скачивание весов с соблюдением лицензии"]
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        body: {
          en: "Configures the ROCm environment, downloads weights under the model license, and starts a Gradio interface on the loopback address only — the service is not exposed to the network.",
          ru: "Настраивает окружение ROCm, скачивает веса по лицензии модели и запускает интерфейс Gradio только на loopback-адресе — сервис не доступен из сети."
        }
      }
    ]
  },
  {
    id: "qa-interview-trainer",
    title: { en: "QA Interview Trainer", ru: "Тренажёр собеседований QA" },
    category: { en: "QA Tooling", ru: "QA-инструменты" },
    status: { en: "Public", ru: "Публичный" },
    summary: {
      en: "A browser-based trainer for QA interview preparation: question practice across testing theory, automation and API topics.",
      ru: "Browser-тренажёр для подготовки к собеседованиям QA: практика вопросов по теории тестирования, автоматизации и API."
    },
    stack: ["JavaScript", "Web", "QA theory"],
    github: "https://github.com/dmpotekhin/qa-interview-trainer",
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "Practice common QA interview questions and reinforce the fundamentals of test design, automation and API testing.",
          ru: "Практика типичных вопросов на собеседовании QA и закрепление основ тест-дизайна, автоматизации и тестирования API."
        }
      },
      {
        type: "stack",
        title: { en: "Stack", ru: "Стек" },
        bullets: {
          en: ["Plain JavaScript, runs in the browser", "No backend — fully client-side", "Question bank across QA topics"],
          ru: ["Чистый JavaScript, работает в браузере", "Без бэкенда — полностью на клиенте", "Банк вопросов по темам QA"]
        }
      }
    ]
  },
  {
    id: "agent-control-plane",
    title: { en: "Agent Control Plane", ru: "Control-plane AI-агентов" },
    category: { en: "AI Infrastructure", ru: "AI-инфраструктура" },
    status: { en: "Private", ru: "Приватный" },
    summary: {
      en: "Agent Control Plane — governance for local AI agents: a capability registry, evidence-based routing and an audit trail of agent actions.",
      ru: "Control-plane для локальных AI-агентов: реестр возможностей, маршрутизация на основе доказательств и аудит действий агентов."
    },
    stack: ["Agent governance", "Capability registry", "Evidence-based routing", "Audit trail"],
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "A governance layer for local AI agents. It records what each agent is allowed to do, routes work to agents by verified capability, and keeps an audit trail of actions.",
          ru: "Слой управления для локальных AI-агентов. Он фиксирует, что разрешено каждому агенту, направляет работу агентам по проверенным возможностям и ведёт аудит действий."
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        body: {
          en: "Capabilities are registered and verified against evidence; routing selects only agents whose capabilities are proven, and every action is logged for review.",
          ru: "Возможности регистрируются и проверяются по доказательствам; маршрутизация выбирает только агентов с доказанными возможностями, а каждое действие логируется для ревью."
        }
      }
    ]
  },
  {
    id: "japanese-ai-tutor",
    title: { en: "Japanese AI Tutor (Sato-sensei)", ru: "AI-репетитор японского (Sato-sensei)" },
    category: { en: "AI Agent", ru: "AI-агент" },
    status: { en: "Private", ru: "Приватный" },
    summary: {
      en: "Japanese AI Tutor (Sato-sensei) — a personal language tutor: adaptive lessons from N5 to N1, conversational practice and grammar explained with examples.",
      ru: "AI-репетитор японского (Sato-sensei) — персональный tutor: адаптивные уроки от N5 до N1, разговорная практика и грамматика с примерами."
    },
    stack: ["AI agent", "LLM", "Conversation", "Language learning"],
    slides: [
      {
        type: "overview",
        title: { en: "Overview", ru: "Обзор" },
        body: {
          en: "A personal AI language tutor. It adapts lessons to the learner's level (N5–N1), practises conversation and explains grammar with examples.",
          ru: "Персональный AI-репетитор языка. Он адаптирует уроки под уровень ученика (N5–N1), практикует разговорную речь и объясняет грамматику с примерами."
        }
      },
      {
        type: "implementation",
        title: { en: "How it works", ru: "Как реализовано" },
        body: {
          en: "The tutor runs structured lessons and interactive practice, adjusting difficulty and topics to the learner's pace and goals.",
          ru: "Репетитор ведёт структурированные уроки и интерактивную практику, подстраивая сложность и темы под темп и цели ученика."
        }
      }
    ]
  }
];

if (typeof window !== "undefined") {
  window.PROJECTS_PAGE_DATA = PROJECTS_PAGE_DATA;
}