// Engineering Project Showcase data.
//
// Adding a project means adding one object to `projects`. The rendering engine
// in js/projects-showcase.js never needs to change: it dispatches on slide
// `type` and reads only the fields documented in PROJECT_SHOWCASE_GUIDE.md.
//
// Rules that keep this file publication-safe:
// - Only projects with "published": true belong here. Private or draft
//   projects must NOT appear in this file at all; the build copies it verbatim.
// - Every user-facing text field is a {"en": ..., "ru": ...} pair. No mixed
//   languages, no silent fallback.
// - Test evidence must state its source, date and scope, and must distinguish
//   historical results from freshly verified ones.
// - No local paths, hostnames, tokens or personal vault content.

window.PORTFOLIO_PROJECTS = {
  "schemaVersion": 1,
  "projects": [
    {
      "id": "obsidian-brain",
      "featured": true,
      "published": true,
      "status": { "en": "Prototype", "ru": "Прототип" },
      "category": { "en": "AI Systems Engineering", "ru": "AI-инжиниринг систем" },
      "title": { "en": "Obsidian Brain", "ru": "Obsidian Brain" },
      "description": {
        "en": "A public TypeScript MCP tool server that turns feedback signals and evidence into versioned preferences, searchable knowledge, snapshots and token-budgeted context packs.",
        "ru": "Публичный TypeScript MCP-сервер инструментов, преобразующий сигналы обратной связи и доказательства в версионируемые предпочтения, поиск по знаниям, снапшоты и контекстные пакеты с ограничением токенов."
      },
      "technologies": ["TypeScript", "Bun", "MCP", "SQLite FTS5"],
      "links": {
        "github": "https://github.com/dmpotekhin/obsidian-brain",
        "demo": null
      },
      "caseStudy": "projects/case-studies/obsidian-brain.html",
      "cover": null,
      "slides": [
        {
          "type": "overview",
          "title": { "en": "Overview", "ru": "Обзор" },
          "content": {
            "en": {
              "paragraphs": [
                "AI agents can forget preferences, repeat mistakes or accumulate contradictory instructions when memory is only an expanding prompt. Obsidian Brain explores local, inspectable agent memory where every change can be explained, tested, dry-run and reversed.",
                "The project is a coherent prototype: real MCP tool handling, deterministic memory transitions, search, context assembly and tests. It is not an LLM, a vector database, a grounded-answer RAG system or an autonomous agent by itself."
              ],
              "bullets": [
                "Who benefits: engineers building MCP-based agents that need auditable memory instead of prompt accumulation.",
                "Current status: public repository, coherent prototype; fresh runtime validation and real-client interoperability are not yet established."
              ]
            },
            "ru": {
              "paragraphs": [
                "AI-агенты могут забывать предпочтения, повторять ошибки или накапливать противоречивые инструкции, если память — это лишь растущий prompt. Obsidian Brain исследует локальную и проверяемую память агента, каждое изменение которой можно объяснить, протестировать, выполнить в dry-run и отменить.",
                "Проект — целостный прототип: реальная обработка MCP-инструментов, детерминированные переходы памяти, поиск, сборка контекста и тесты. Это не LLM, не векторная база, не grounded-answer RAG и не автономный агент сам по себе."
              ],
              "bullets": [
                "Кому полезно: инженерам, которые строят MCP-агентов с аудируемой памятью вместо накопления prompt.",
                "Текущий статус: публичный репозиторий, целостный прототип; свежая runtime-проверка и совместимость с реальным клиентом пока не подтверждены."
              ]
            }
          }
        },
        {
          "type": "architecture",
          "title": { "en": "Architecture", "ru": "Архитектура" },
          "diagram": {
            "en": "projects/diagrams/obsidian-brain.svg",
            "ru": "projects/diagrams/obsidian-brain-ru.svg"
          },
          "content": {
            "en": {
              "caption": "Conceptual architecture illustration based on the public repository. All notes and preferences in examples are synthetic.",
              "bullets": [
                "MCP stdio server exposes tools for signals, evidence, context, search, audit and health.",
                "A deterministic Dream engine processes signals into preference lifecycle states and writes Markdown preferences, logs and snapshots.",
                "SQLite FTS5 supports full-text search; context readers assemble bounded packs within a token budget.",
                "Implemented: MCP tool handling, preference lifecycle, snapshots and rollback, FTS5 search, budgeted context. Not verified: real MCP-client interoperability and operational hardening."
              ]
            },
            "ru": {
              "caption": "Концептуальная архитектурная иллюстрация по публичному репозиторию. Все заметки и предпочтения в примерах синтетические.",
              "bullets": [
                "MCP stdio-сервер предоставляет инструменты сигналов, доказательств, контекста, поиска, аудита и состояния.",
                "Детерминированный Dream engine обрабатывает сигналы в состояния жизненного цикла предпочтений и записывает Markdown-предпочтения, журналы и снапшоты.",
                "SQLite FTS5 обеспечивает полнотекстовый поиск; context readers собирают ограниченные пакеты в пределах token budget.",
                "Реализовано: обработка MCP-инструментов, жизненный цикл предпочтений, снапшоты и rollback, FTS5-поиск, контекст с лимитом. Не проверено: совместимость с реальными MCP-клиентами и operational hardening."
              ]
            }
          }
        },
        {
          "type": "stack",
          "title": { "en": "Technology Stack", "ru": "Технологический стек" },
          "content": {
            "en": {
              "paragraphs": [],
              "bullets": [
                "Language and runtime: TypeScript on Bun.",
                "Interface: JSON-RPC / MCP over stdio.",
                "Storage: Markdown with frontmatter plus SQLite FTS5 for full-text search (not vector search).",
                "Quality tooling: Bun test, TypeScript compiler, oxlint, oxfmt."
              ]
            },
            "ru": {
              "paragraphs": [],
              "bullets": [
                "Язык и рантайм: TypeScript на Bun.",
                "Интерфейс: JSON-RPC / MCP через stdio.",
                "Хранилище: Markdown с frontmatter плюс SQLite FTS5 для полнотекстового поиска (не векторного).",
                "Инструменты качества: Bun test, TypeScript compiler, oxlint, oxfmt."
              ]
            }
          }
        },
        {
          "type": "aiIntegration",
          "title": { "en": "AI Integration", "ru": "AI-интеграция" },
          "content": {
            "en": {
              "paragraphs": [
                "Obsidian Brain is a tool server for AI agents rather than an agent itself. It integrates with MCP clients through a stdio server and keeps memory decisions deterministic: lifecycle transitions are rule-based instead of delegating every decision to another LLM call.",
                "Context is assembled within an explicit token budget, and memory mutations are snapshot-backed and reversible."
              ],
              "bullets": [
                "MCP tools: signals, evidence, context, search, audit, health.",
                "Deterministic memory lifecycle with evidence-driven preference states.",
                "No vector store, no RAG pipeline and no autonomous orchestration are claimed."
              ]
            },
            "ru": {
              "paragraphs": [
                "Obsidian Brain — сервер инструментов для AI-агентов, а не агент сам по себе. Он интегрируется с MCP-клиентами через stdio-сервер, а решения о памяти остаются детерминированными: переходы жизненного цикла основаны на правилах, а не на очередном LLM-вызове.",
                "Контекст собирается в явном лимите токенов, а изменения памяти поддержаны снапшотами и обратимы."
              ],
              "bullets": [
                "MCP-инструменты: сигналы, доказательства, контекст, поиск, аудит, состояние.",
                "Детерминированный жизненный цикл памяти с состояниями предпочтений на доказательствах.",
                "Не заявляются: векторное хранилище, RAG-пайплайн и автономная оркестрация."
              ]
            }
          }
        },
        {
          "type": "aiDevelopment",
          "title": { "en": "AI-Assisted Development", "ru": "AI-assisted разработка" },
          "content": {
            "en": {
              "paragraphs": [
                "The project was built with a human-directed AI-assisted workflow. The owner defined the specifications and the deterministic memory lifecycle, directed the AI-assisted TypeScript implementation, integrated MCP tools and storage, reviewed behavior and added corrective changes and tests.",
                "This workflow does not imply manual authorship of every generated line, and generated code was not accepted without review."
              ],
              "bullets": [
                "Problem definition and lifecycle specification: owner.",
                "Implementation: AI-assisted TypeScript under owner direction and review.",
                "Integration, corrective changes and tests: owner-directed.",
                "Lesson: deterministic lifecycle logic proved more inspectable than delegating every memory decision to an LLM."
              ]
            },
            "ru": {
              "paragraphs": [
                "Проект построен по процессу AI-assisted разработки под руководством человека. Владелец определил спецификации и детерминированный жизненный цикл памяти, руководил AI-assisted TypeScript-реализацией, интегрировал MCP-инструменты и хранение, проверял поведение и добавлял исправления и тесты.",
                "Этот процесс не означает ручное написание каждой сгенерированной строки, и сгенерированный код не принимался без проверки."
              ],
              "bullets": [
                "Постановка задачи и спецификация жизненного цикла: владелец.",
                "Реализация: AI-assisted TypeScript под руководством и ревью владельца.",
                "Интеграция, исправления и тесты: под руководством владельца.",
                "Урок: детерминированная логика жизненного цикла оказалась прозрачнее, чем передача каждого решения о памяти LLM."
              ]
            }
          }
        },
        {
          "type": "challenges",
          "title": { "en": "Challenges and Decisions", "ru": "Сложности и решения" },
          "content": {
            "en": {
              "paragraphs": [],
              "bullets": [
                "Idempotent signal processing: the same signal must not mutate memory twice.",
                "Contradictory and stale evidence: preferences carry explicit lifecycle states and supporting evidence instead of being overwritten silently.",
                "Safe dry runs and reversible mutations: snapshots are created before changes so memory can be rolled back.",
                "Malformed files: silent handling can conceal health problems, so hygiene utilities report them.",
                "Token budgets: useful context has to be bounded, not maximal."
              ]
            },
            "ru": {
              "paragraphs": [],
              "bullets": [
                "Идемпотентная обработка сигналов: один сигнал не должен изменять память дважды.",
                "Противоречивые и устаревшие доказательства: предпочтения несут явные состояния жизненного цикла и подтверждающие доказательства вместо тихой перезаписи.",
                "Безопасный dry-run и обратимые изменения: снапшоты создаются до изменений, чтобы память можно было откатить.",
                "Повреждённые файлы: тихая обработка скрывает проблемы, поэтому hygiene-утилиты их сообщают.",
                "Лимиты токенов: полезный контекст должен быть ограниченным, а не максимальным."
              ]
            }
          }
        },
        {
          "type": "testing",
          "title": { "en": "Testing and Validation", "ru": "Тестирование и проверка" },
          "content": {
            "en": {
              "paragraphs": [],
              "bullets": [
                "Static inspection, 2026-12-06: 24 test files found in the public repository, including temporary-vault tests and a combined typecheck/lint/test command. This is an inspected file count, not a passing-test result.",
                "No fresh test run is claimed: Bun was unavailable in the audit environment.",
                "Pending: full validation and a real MCP-client flow against a synthetic vault."
              ]
            },
            "ru": {
              "paragraphs": [],
              "bullets": [
                "Статический анализ, 06.12.2026: в публичном репозитории найдено 24 тестовых файла, включая тесты с временными vault и объединённую команду typecheck/lint/test. Это количество просмотренных файлов, а не результат пройденных тестов.",
                "Свежий прогон тестов не заявляется: Bun отсутствовал в окружении аудита.",
                "Впереди: полная валидация и сценарий реального MCP-клиента с синтетическим vault."
              ]
            }
          }
        },
        {
          "type": "results",
          "title": { "en": "Results and Next Steps", "ru": "Результаты и следующие шаги" },
          "content": {
            "en": {
              "paragraphs": [
                "What works today: a coherent prototype with real MCP tool handling, deterministic memory transitions, FTS5 search, context assembly and tests.",
                "What is not established: no memory-accuracy, token-saving, latency or reliability percentage is asserted; the number of test files describes inspected scope, not passing tests."
              ],
              "bullets": [
                "Next: fresh full validation and a real MCP-client interoperability check.",
                "Next: owner review of the README licensing wording before stronger public promotion.",
                "Limitations: this is not an LLM, vector database, grounded-answer RAG system or autonomous agent by itself."
              ]
            },
            "ru": {
              "paragraphs": [
                "Что работает сегодня: целостный прототип с реальной обработкой MCP-инструментов, детерминированными переходами памяти, FTS5-поиском, сборкой контекста и тестами.",
                "Что не установлено: не заявляются точность памяти, экономия токенов, задержка или процент надёжности; число тестовых файлов описывает объём инспекции, а не пройденные тесты."
              ],
              "bullets": [
                "Далее: свежая полная валидация и проверка совместимости с реальным MCP-клиентом.",
                "Далее: проверка владельцем формулировки лицензии README перед более активным публичным продвижением.",
                "Ограничения: это не LLM, не векторная база, не grounded-answer RAG и не автономный агент сам по себе."
              ]
            }
          }
        }
      ]
    },
    {
      "id": "dadata-parser",
      "featured": false,
      "published": true,
      "status": { "en": "Completed utility", "ru": "Завершённая утилита" },
      "category": { "en": "Backend Engineering", "ru": "Backend-инжиниринг" },
      "title": { "en": "DaData Parser", "ru": "DaData Parser" },
      "description": {
        "en": "A public Python CLI that processes DaData API responses into Excel workbooks with checkpoint/resume, file locking, rate limiting and spreadsheet-injection protection.",
        "ru": "Публичный Python CLI, обрабатывающий ответы DaData API в Excel-книги с checkpoint/resume, блокировкой файлов, ограничением скорости и защитой от spreadsheet-инъекций."
      },
      "technologies": ["Python", "DaData API", "Excel", "CLI"],
      "links": {
        "github": "https://github.com/dmpotekhin/dadata-parser",
        "demo": null
      },
      "caseStudy": null,
      "cover": null,
      "slides": [
        {
          "type": "overview",
          "title": { "en": "Overview", "ru": "Обзор" },
          "content": {
            "en": {
              "paragraphs": [
                "DaData Parser is a small, focused CLI utility that turns DaData API responses into structured Excel workbooks. It was built for repeated batch processing where interruptions are normal: the tool checkpoints progress, resumes from the last completed step, holds a lock against concurrent runs, respects API rate limits and neutralizes spreadsheet-injection payloads in output.",
                "The repository is public and small (six commits); it is presented as a defensive data-processing utility, not a framework."
              ],
              "bullets": [
                "Who benefits: QA and data engineers who need reliable, auditable batch enrichment against an external API.",
                "Current status: completed utility with an offline test suite."
              ]
            },
            "ru": {
              "paragraphs": [
                "DaData Parser — небольшая целенаправленная CLI-утилита, преобразующая ответы DaData API в структурированные Excel-книги. Она создана для повторяющейся пакетной обработки, где прерывания нормальны: инструмент сохраняет прогресс в checkpoint, продолжает с последнего завершённого шага, удерживает блокировку от параллельных запусков, соблюдает лимиты скорости API и нейтрализует spreadsheet-инъекции в выводе.",
                "Репозиторий публичный и небольшой (шесть коммитов); он представлен как защищённая утилита обработки данных, а не фреймворк."
              ],
              "bullets": [
                "Кому полезно: QA и data-инженерам, которым нужна надёжная аудируемая пакетная обработка через внешний API.",
                "Текущий статус: завершённая утилита с офлайн-набором тестов."
              ]
            }
          }
        },
        {
          "type": "architecture",
          "title": { "en": "Architecture", "ru": "Архитектура" },
          "diagram": {
            "en": "projects/diagrams/dadata-parser-en.svg",
            "ru": "projects/diagrams/dadata-parser-ru.svg"
          },
          "content": {
            "en": {
              "caption": "Component diagram of the public repository. In the offline test suite the DaData API is replaced by a local mock server.",
              "bullets": [
                "Implemented: CLI entry point, response processing, checkpoint/resume state, file locking, rate limiter, Excel writer with injection protection.",
                "Test-only: a local mock server stands in for the DaData API in the offline suite.",
                "The live DaData API is not exercised by the test suite."
              ]
            },
            "ru": {
              "caption": "Диаграмма компонентов публичного репозитория. В офлайн-наборе тестов DaData API заменяет локальный mock-сервер.",
              "bullets": [
                "Реализовано: точка входа CLI, обработка ответов, состояние checkpoint/resume, блокировка файлов, rate limiter, запись Excel с защитой от инъекций.",
                "Только для тестов: локальный mock-сервер заменяет DaData API в офлайн-наборе.",
                "Живой DaData API тестовым набором не используется."
              ]
            }
          }
        },
        {
          "type": "stack",
          "title": { "en": "Technology Stack", "ru": "Технологический стек" },
          "content": {
            "en": {
              "paragraphs": [],
              "bullets": [
                "Language: Python.",
                "Interface: command-line tool.",
                "External API: DaData API with rate limiting.",
                "Output: Excel workbooks with spreadsheet-injection protection.",
                "Testing: offline suite against a local mock server."
              ]
            },
            "ru": {
              "paragraphs": [],
              "bullets": [
                "Язык: Python.",
                "Интерфейс: инструмент командной строки.",
                "Внешний API: DaData API с ограничением скорости.",
                "Вывод: Excel-книги с защитой от spreadsheet-инъекций.",
                "Тестирование: офлайн-набор против локального mock-сервера."
              ]
            }
          }
        },
        {
          "type": "workflow",
          "title": { "en": "Engineering Workflow", "ru": "Инженерный процесс" },
          "content": {
            "en": {
              "paragraphs": [],
              "bullets": [
                "Input: a list of organization identifiers (synthetic ones in tests).",
                "Processing: each identifier is resolved through the DaData API client under a rate limit.",
                "Durability: progress is checkpointed; an interrupted run resumes from the last completed step.",
                "Safety: a file lock prevents concurrent runs; output cells are neutralized against spreadsheet injection.",
                "Output: an Excel workbook with the processed records."
              ]
            },
            "ru": {
              "paragraphs": [],
              "bullets": [
                "Вход: список идентификаторов организаций (в тестах — синтетические).",
                "Обработка: каждый идентификатор проходит через DaData API-клиент с ограничением скорости.",
                "Надёжность: прогресс сохраняется в checkpoint; прерванный запуск продолжается с последнего завершённого шага.",
                "Безопасность: блокировка файла предотвращает параллельные запуски; ячейки вывода нейтрализуются против spreadsheet-инъекций.",
                "Вывод: Excel-книга с обработанными записями."
              ]
            }
          }
        },
        {
          "type": "testing",
          "title": { "en": "Testing and Validation", "ru": "Тестирование и проверка" },
          "content": {
            "en": {
              "paragraphs": [],
              "bullets": [
                "Offline suite: 46 tests passed against a local mock server (owner-reported result; historical, not a fresh verification for this page).",
                "Scope boundary: these tests validate the parser, checkpointing, locking and injection protection offline; they do not verify the live DaData API.",
                "Test data uses synthetic organization identifiers only."
              ]
            },
            "ru": {
              "paragraphs": [],
              "bullets": [
                "Офлайн-набор: 46 тестов пройдено против локального mock-сервера (результат владельца; исторический, а не свежая проверка для этой страницы).",
                "Граница проверки: эти тесты проверяют парсер, checkpointing, блокировку и защиту от инъекций офлайн; они не проверяют живой DaData API.",
                "Тестовые данные используют только синтетические идентификаторы организаций."
              ]
            }
          }
        },
        {
          "type": "results",
          "title": { "en": "Results and Next Steps", "ru": "Результаты и следующие шаги" },
          "content": {
            "en": {
              "paragraphs": [
                "What works today: a completed CLI utility with checkpoint/resume, locking, rate limiting and injection-safe Excel output, covered by an offline suite.",
                "Current limitations: no live-API verification in tests; no CI in the repository."
              ],
              "bullets": [
                "Possible next step: a small CI workflow running the offline suite (not implemented yet).",
                "Not claimed: any live DaData API coverage or production hardening."
              ]
            },
            "ru": {
              "paragraphs": [
                "Что работает сегодня: завершённая CLI-утилита с checkpoint/resume, блокировкой, ограничением скорости и защитой от инъекций в Excel-выводе, покрытая офлайн-набором тестов.",
                "Текущие ограничения: нет проверки живого API в тестах; нет CI в репозитории."
              ],
              "bullets": [
                "Возможный следующий шаг: небольшой CI-workflow для офлайн-набора тестов (ещё не реализовано).",
                "Не заявляется: покрытие живого DaData API или production hardening."
              ]
            }
          }
        }
      ]
    },
    {
      "id": "local-ai-infrastructure",
      "featured": false,
      "published": true,
      "status": { "en": "Public case study", "ru": "Публичный разбор" },
      "category": { "en": "Generative AI", "ru": "Генеративный AI" },
      "title": { "en": "Local AI Infrastructure on AMD ROCm", "ru": "Локальная AI-инфраструктура на AMD ROCm" },
      "description": {
        "en": "Two independent public workstreams: Hunyuan3D shape-generation compatibility and an owner-scoped ACE-Step ROCm launcher contribution, with explicit upstream attribution.",
        "ru": "Два независимых публичных направления: совместимость Hunyuan3D для генерации 3D-форм и вклад владельца в ROCm-launcher ACE-Step с явной атрибуцией upstream."
      },
      "technologies": ["Python", "ROCm", "PyTorch", "Bash"],
      "links": {
        "github": "https://github.com/dmpotekhin/hunyuan3d",
        "demo": null
      },
      "githubLabel": { "en": "Wrapper repository →", "ru": "Wrapper-репозиторий →" },
      "caseStudy": "projects/case-studies/local-ai-infrastructure.html",
      "viewer": false,
      "cover": null,
      "slides": []
    }
  ]
};
