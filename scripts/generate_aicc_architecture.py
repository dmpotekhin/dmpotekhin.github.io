#!/usr/bin/env python3
"""Generate the bilingual AICC architecture slide deck as SVG and WebP."""

from __future__ import annotations

import argparse
import subprocess
import tempfile
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "images" / "carousels" / "ai-command-center"
SOURCE = OUT / "source"
W, H = 1920, 1080

BG = "#07111f"
PANEL = "#0d1b2d"
CARD = "#11243a"
TEXT = "#f2f7fc"
MUTED = "#a7b8ca"
CYAN = "#55d6e8"
VIOLET = "#ad91ff"
GREEN = "#54d6a2"
AMBER = "#f4bd65"
RED = "#ff8f8f"
LINE = "#284158"


def tr(lang: str, en: str, ru: str) -> str:
    return ru if lang == "ru" else en


def width(text: str, size: float) -> float:
    total = 0.0
    for char in text:
        if char in "iljI.,:;|!'`":
            factor = 0.28
        elif char in "mwMWШМЮЖ":
            factor = 0.88
        elif char.isupper() or "А" <= char <= "Я":
            factor = 0.62
        elif char == " ":
            factor = 0.30
        else:
            factor = 0.53
        total += factor * size
    return total


def wrap(text: str, size: float, max_width: float) -> list[str]:
    lines: list[str] = []
    for paragraph in text.split("\n"):
        words = paragraph.split()
        if not words:
            lines.append("")
            continue
        line = words[0]
        for word in words[1:]:
            candidate = f"{line} {word}"
            if width(candidate, size) <= max_width:
                line = candidate
            else:
                lines.append(line)
                line = word
        lines.append(line)
    return lines


class Canvas:
    def __init__(self, lang: str, number: int, title: str, subtitle: str):
        self.lang = lang
        self.number = number
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title>',
            f'<desc id="desc">{escape(subtitle)}</desc>',
            "<defs>",
            '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset="0.55" stop-color="#0a1728"/><stop offset="1" stop-color="#10182b"/></linearGradient>',
            '<radialGradient id="halo"><stop stop-color="#1b6575" stop-opacity=".22"/><stop offset="1" stop-color="#07111f" stop-opacity="0"/></radialGradient>',
            '<pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#6f96b8" stroke-opacity=".045"/></pattern>',
            f'<marker id="arrow-cyan" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L8 3L0 6Z" fill="{CYAN}"/></marker>',
            f'<marker id="arrow-violet" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L8 3L0 6Z" fill="{VIOLET}"/></marker>',
            f'<marker id="arrow-green" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L8 3L0 6Z" fill="{GREEN}"/></marker>',
            f'<marker id="arrow-amber" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L8 3L0 6Z" fill="{AMBER}"/></marker>',
            "</defs>",
            '<rect width="1920" height="1080" fill="url(#bg)"/>',
            '<rect width="1920" height="1080" fill="url(#grid)"/>',
            '<ellipse cx="1550" cy="20" rx="760" ry="500" fill="url(#halo)"/>',
            f'<rect x="60" y="48" width="8" height="76" rx="4" fill="{CYAN}"/>',
        ]
        self.text(90, 67, tr(lang, "AICC / ARCHITECTURE CASE STUDY", "AICC / АРХИТЕКТУРНЫЙ КЕЙС"), 17, CYAN, 700, spacing=2.3)
        self.text(90, 119, title, 45, TEXT, 700)
        self.text(1860, 68, f"{number:02d} / 09", 20, MUTED, 700, "end", spacing=1.5)
        self.text(1860, 111, subtitle, 20, MUTED, 400, "end")
        self.add(f'<path d="M60 145H1860" stroke="{LINE}"/>')
        self.add(f'<path d="M60 1010H1860" stroke="{LINE}"/>')
        self.text(60, 1047, tr(lang, "PRIVATE · IN PROGRESS  /  VERIFIED IN ISOLATED KIND, NOT PRODUCTION", "ПРИВАТНЫЙ · В РАБОТЕ  /  ПРОВЕРЕНО В ИЗОЛИРОВАННОМ KIND, НЕ В PRODUCTION"), 17, MUTED, 600, spacing=0.7)
        self.text(1860, 1047, "AICC · 2026", 17, MUTED, 600, "end", spacing=1.2)

    def add(self, value: str) -> None:
        self.parts.append(value)

    def rect(self, x: float, y: float, w: float, h: float, fill: str = CARD, stroke: str = LINE, radius: float = 18, dashed: bool = False) -> None:
        dash = ' stroke-dasharray="9 8"' if dashed else ""
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"{dash}/>')

    def text(self, x: float, y: float, value: str, size: float = 22, color: str = TEXT, weight: int = 400, anchor: str = "start", spacing: float = 0) -> None:
        self.add(f'<text x="{x}" y="{y}" fill="{color}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" letter-spacing="{spacing}">{escape(value)}</text>')

    def block(self, x: float, y: float, value: str, max_width: float, size: float = 21, color: str = MUTED, weight: int = 400, line_height: float | None = None, anchor: str = "start") -> float:
        lines = wrap(value, size, max_width)
        line_height = line_height or size * 1.35
        for index, line in enumerate(lines):
            self.text(x, y + index * line_height, line, size, color, weight, anchor)
        return y + len(lines) * line_height

    def pill(self, x: float, y: float, label: str, color: str = CYAN, w: float | None = None, size: float = 17) -> float:
        if w is not None:
            size = min(size, size * (w - 28) / max(width(label, size), 1))
        w = w or width(label, size) + 34
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="36" rx="18" fill="{color}" fill-opacity=".10" stroke="{color}" stroke-opacity=".5"/>')
        self.text(x + w / 2, y + 24, label, size, color, 700, "middle", 0.5)
        return w

    def label(self, x: float, y: float, value: str, color: str = CYAN) -> None:
        self.text(x, y, value.upper(), 16, color, 700, spacing=1.8)

    def card(self, x: float, y: float, w: float, h: float, title: str, body: str = "", accent: str = CYAN, badge: str | None = None, title_size: float = 24, body_size: float = 20, fill: str = CARD) -> None:
        self.rect(x, y, w, h, fill=fill)
        self.add(f'<rect x="{x}" y="{y + 18}" width="4" height="{max(30, h - 36)}" rx="2" fill="{accent}"/>')
        title_lines = wrap(title, title_size, w - 48)
        for index, line in enumerate(title_lines[:2]):
            self.text(x + 24, y + 40 + index * title_size * 1.18, line, title_size, TEXT, 650)
        body_y = y + 43 + len(title_lines[:2]) * title_size * 1.18
        if body:
            self.block(x + 24, body_y, body, w - 48, body_size, MUTED, line_height=body_size * 1.35)
        if badge:
            badge_width = w - 40
            badge_size = min(15, 15 * badge_width / max(width(badge, 15), 1))
            self.pill(x + 20, y + h - 48, badge, accent, w=badge_width, size=max(11, badge_size))

    def connector(self, points: list[tuple[float, float]], color: str = CYAN, dashed: bool = False, arrow: bool = True, width_px: float = 2.2) -> None:
        path = "M" + " L".join(f"{x} {y}" for x, y in points)
        dash = ' stroke-dasharray="9 8"' if dashed else ""
        marker = f' marker-end="url(#arrow-{color[1:] and {CYAN: "cyan", VIOLET: "violet", GREEN: "green", AMBER: "amber"}.get(color, "cyan")})"' if arrow else ""
        self.add(f'<path d="{path}" fill="none" stroke="{color}" stroke-width="{width_px}" stroke-linecap="round" stroke-linejoin="round"{dash}{marker}/>')

    def note(self, x: float, y: float, w: float, h: float, title: str, body: str, color: str = AMBER) -> None:
        self.rect(x, y, w, h, fill=color + "12", stroke=color, radius=16, dashed=True)
        self.text(x + 22, y + 34, title, 20, color, 700)
        self.block(x + 22, y + 66, body, w - 44, 18, TEXT, line_height=25)

    def save(self, path: Path) -> None:
        self.parts.append("</svg>")
        path.write_text("\n".join(self.parts) + "\n", encoding="utf-8")


def slide01(lang: str) -> Canvas:
    c = Canvas(lang, 1, "AICC — AI Command Center", tr(lang, "Distributed AI control plane", "Распределённая платформа управления ИИ"))
    c.card(60, 330, 200, 130, tr(lang, "Users / Clients", "Пользователи / клиенты"), tr(lang, "External access", "Внешний доступ"), CYAN)
    c.card(330, 330, 240, 130, "API Gateway", tr(lang, "Single external entry point", "Единая внешняя точка входа"), CYAN)
    c.card(650, 185, 280, 130, "Control Plane", tr(lang, "Projects, configuration and administration", "Проекты, конфигурация и администрирование"), CYAN)
    c.card(650, 385, 280, 155, "Task Orchestrator", tr(lang, "Plans, approvals and task state", "Планы, согласования и состояние задач"), VIOLET, tr(lang, "SOLE EXECUTION AUTHORITY", "ЕДИНСТВЕННЫЙ ОРКЕСТРАТОР"), 24, 19)
    c.card(1000, 180, 240, 125, "Agent Registry", tr(lang, "Capabilities and eligibility", "Возможности и допуск агентов"), CYAN)
    c.card(1000, 360, 240, 145, "Runtime Integration", tr(lang, "Adapter and forwarding only", "Только адаптер и перенаправление"), VIOLET)
    c.card(1330, 180, 240, 125, "Model Catalog", tr(lang, "Model metadata and selection", "Метаданные и выбор моделей"), CYAN)
    c.card(1330, 350, 240, 120, "Evaluation", tr(lang, "Quality and performance", "Качество и производительность"), VIOLET)
    c.card(1330, 520, 240, 115, "Asset Service", tr(lang, "Artifacts and metadata", "Артефакты и метаданные"), GREEN)
    c.card(1000, 550, 240, 110, "Audit Service", tr(lang, "Durable event history", "Надёжная история событий"), GREEN)
    c.card(1620, 335, 230, 175, tr(lang, "External agent runtimes", "Внешние runtime агентов"), tr(lang, "Independent execution tools", "Независимые инструменты выполнения"), AMBER, title_size=22, body_size=18)
    c.connector([(260, 395), (330, 395)])
    c.connector([(570, 375), (610, 375), (610, 250), (650, 250)])
    c.connector([(570, 415), (650, 415), (650, 445)])
    c.connector([(930, 425), (965, 425), (965, 242), (1000, 242)])
    c.connector([(930, 465), (1000, 465)], VIOLET)
    c.connector([(1240, 420), (1330, 420)], VIOLET)
    c.connector([(1570, 425), (1620, 425)], CYAN)
    c.connector([(1120, 360), (1120, 305)], CYAN, dashed=True)
    c.connector([(1330, 242), (1240, 242)], CYAN, dashed=True)
    c.rect(330, 720, 1260, 82, fill=VIOLET + "12", stroke=VIOLET)
    c.text(365, 754, "Kafka", 26, VIOLET, 700)
    c.text(465, 753, tr(lang, "Asynchronous events · at-least-once delivery", "Асинхронные события · доставка at-least-once"), 21, TEXT)
    c.text(465, 781, tr(lang, "Publishers: Orchestrator · Registry · Evaluation · Runtime Integration", "Издатели: Orchestrator · Registry · Evaluation · Runtime Integration"), 17, MUTED)
    for x in (790, 1120, 1450):
        c.connector([(x, 635 if x != 790 else 540), (x, 720)], VIOLET)
    c.connector([(1120, 660), (1120, 685), (1050, 685), (1050, 720)], VIOLET, dashed=True)
    c.card(330, 840, 530, 110, "PostgreSQL", tr(lang, "Service-owned persistent data · no shared tables", "Данные принадлежат сервисам · нет общих таблиц"), GREEN, title_size=23, body_size=18)
    c.card(900, 840, 330, 110, "Redis", tr(lang, "Cache and temporary state where applicable", "Кеш и временное состояние там, где применимо"), GREEN, title_size=23, body_size=18)
    c.card(1270, 840, 590, 110, tr(lang, "Explicit boundaries", "Явные границы"), tr(lang, "REST for requests · events for asynchronous facts", "REST для запросов · события для асинхронных фактов"), CYAN, title_size=23, body_size=18)
    return c


def slide02(lang: str) -> Canvas:
    c = Canvas(lang, 2, tr(lang, "Nine Independently Deployable Services", "Девять независимо развёртываемых сервисов"), tr(lang, "Business responsibility and data ownership", "Бизнес-ответственность и владение данными"))
    services = [
        ("API Gateway", tr(lang, "Routes external requests and enforces entry policies.", "Маршрутизирует внешние запросы и применяет политики входа.")),
        ("Control Plane", tr(lang, "Manages projects, workspaces and platform configuration.", "Управляет проектами, рабочими областями и конфигурацией.")),
        ("Task Orchestrator", tr(lang, "Owns task lifecycle, plans, approvals and assignment.", "Владеет жизненным циклом задач, планами и назначением.")),
        ("Agent Registry", tr(lang, "Owns agent capabilities, availability and eligibility.", "Владеет возможностями, доступностью и допуском агентов.")),
        ("Runtime Integration", tr(lang, "Connects external runtimes through adapter contracts.", "Подключает внешние runtime через контракты адаптеров.")),
        ("Model Catalog", tr(lang, "Provides model metadata and routing information.", "Предоставляет метаданные моделей и сведения для маршрутизации.")),
        ("Evaluation", tr(lang, "Records quality evaluation and performance results.", "Фиксирует оценку качества и результаты производительности.")),
        ("Asset Service", tr(lang, "Manages generated artifacts and asset metadata.", "Управляет созданными артефактами и их метаданными.")),
        ("Audit Service", tr(lang, "Stores durable audit history with deduplication.", "Хранит надёжную историю аудита с дедупликацией.")),
    ]
    accents = [CYAN, CYAN, VIOLET, CYAN, VIOLET, CYAN, VIOLET, GREEN, GREEN]
    for i, ((title, body), accent) in enumerate(zip(services, accents)):
        col, row = i % 3, i // 3
        x, y = 60 + col * 600, 180 + row * 230
        c.card(x, y, 560, 195, title, body, accent, title_size=25, body_size=20)
        c.pill(x + 340, y + 145, "PostgreSQL · owned DB", GREEN, w=195, size=14)
    c.rect(60, 890, 1760, 78, fill=CYAN + "0d", stroke=CYAN)
    c.text(90, 923, tr(lang, "Independent build · test · container · deployment", "Независимые сборка · тесты · контейнер · развёртывание"), 22, TEXT, 650)
    c.text(90, 951, tr(lang, "Kafka connects asynchronous workflows; Redis holds only appropriate temporary state. No shared database ownership.", "Kafka связывает асинхронные процессы; Redis хранит только подходящее временное состояние. Нет общего владения базами данных."), 18, MUTED)
    return c


def slide03(lang: str) -> Canvas:
    c = Canvas(lang, 3, tr(lang, "Distributed Communication Model", "Модель распределённого взаимодействия"), tr(lang, "Request/response versus asynchronous facts", "Запрос/ответ против асинхронных фактов"))
    c.rect(60, 180, 850, 675, fill=CYAN + "08", stroke=CYAN)
    c.label(90, 220, tr(lang, "Synchronous · immediate response", "Синхронно · немедленный ответ"), CYAN)
    c.text(90, 263, "REST APIs", 32, TEXT, 700)
    c.card(100, 310, 210, 115, tr(lang, "Client", "Клиент"), tr(lang, "Command or query", "Команда или запрос"), CYAN)
    c.card(405, 310, 210, 115, "API Gateway", tr(lang, "Routing and validation", "Маршрутизация и проверка"), CYAN)
    c.card(670, 310, 190, 115, tr(lang, "Service API", "API сервиса"), tr(lang, "Business action", "Бизнес-действие"), CYAN, title_size=22)
    c.connector([(310, 367), (405, 367)])
    c.connector([(615, 367), (670, 367)])
    c.card(270, 515, 420, 125, tr(lang, "Service-to-service request", "Запрос между сервисами"), tr(lang, "Use when the caller needs an immediate result or validation.", "Используется, когда вызывающей стороне нужен немедленный результат или проверка."), CYAN)
    c.connector([(765, 425), (765, 577), (690, 577)], CYAN, dashed=True)
    c.note(100, 700, 760, 110, tr(lang, "Explicit operational contract", "Явный эксплуатационный контракт"), tr(lang, "Versioned APIs · validation · timeouts · bounded retries · correlation IDs", "Версионированные API · проверка · таймауты · ограниченные повторы · correlation ID"), CYAN)

    c.rect(1010, 180, 850, 675, fill=VIOLET + "08", stroke=VIOLET)
    c.label(1040, 220, tr(lang, "Asynchronous · durable event flow", "Асинхронно · надёжный поток событий"), VIOLET)
    c.text(1040, 263, "Kafka", 32, TEXT, 700)
    c.card(1050, 310, 220, 115, tr(lang, "Publisher", "Издатель"), tr(lang, "Records a business fact", "Фиксирует бизнес-факт"), VIOLET)
    c.card(1320, 310, 210, 115, tr(lang, "Kafka topics", "Топики Kafka"), tr(lang, "Transport and retention", "Транспорт и хранение"), VIOLET, title_size=22)
    c.card(1580, 310, 230, 115, tr(lang, "Consumer", "Потребитель"), tr(lang, "Reacts independently", "Реагирует независимо"), VIOLET)
    c.connector([(1270, 367), (1320, 367)], VIOLET)
    c.connector([(1530, 367), (1580, 367)], VIOLET)
    c.card(1190, 515, 500, 125, tr(lang, "Decoupled event processing", "Независимая обработка событий"), tr(lang, "Use for workflows that can proceed without an immediate response.", "Используется для процессов, которым не нужен немедленный ответ."), VIOLET)
    c.connector([(1695, 425), (1695, 577), (1690, 577)], VIOLET, dashed=True)
    c.note(1050, 700, 760, 110, tr(lang, "Delivery contract", "Контракт доставки"), tr(lang, "At-least-once · event IDs · consumer deduplication · retries · recovery", "At-least-once · ID событий · дедупликация · повторы · восстановление"), VIOLET)
    c.text(960, 912, tr(lang, "Kafka is not used for every interaction.", "Kafka не используется для каждого взаимодействия."), 24, TEXT, 650, "middle")
    c.text(960, 947, tr(lang, "The communication style follows the business need.", "Способ взаимодействия определяется бизнес-задачей."), 20, MUTED, 400, "middle")
    return c


def slide04(lang: str) -> Canvas:
    c = Canvas(lang, 4, tr(lang, "Reliable Event Processing", "Надёжная обработка событий"), tr(lang, "Transactional Outbox and durable Audit Inbox", "Transactional Outbox и надёжный Audit Inbox"))
    c.pill(1390, 165, "AT-LEAST-ONCE DELIVERY", VIOLET, w=420, size=20)
    c.text(60, 190, tr(lang, "OUTBOX IMPLEMENTED IN FOUR PUBLISHERS", "OUTBOX РЕАЛИЗОВАН В ЧЕТЫРЁХ ИЗДАТЕЛЯХ"), 17, VIOLET, 700, spacing=1.2)
    publishers = ["Task Orchestrator", "Agent Registry", "Evaluation", "Runtime Integration"]
    for i, name in enumerate(publishers):
        c.pill(60 + i * 325, 215, name, VIOLET, w=295, size=17)
    chain = [
        (tr(lang, "Business transaction", "Бизнес-транзакция"), tr(lang, "State change begins", "Начало изменения состояния")),
        (tr(lang, "Transactional Outbox", "Transactional Outbox"), tr(lang, "State + event written atomically", "Состояние + событие записаны атомарно")),
        (tr(lang, "Outbox relay", "Outbox relay"), tr(lang, "Publishes pending events", "Публикует ожидающие события")),
        ("Kafka", tr(lang, "Durable event transport", "Надёжный транспорт событий")),
        (tr(lang, "Consumer", "Потребитель"), tr(lang, "Receives event ID", "Получает ID события")),
        (tr(lang, "Durable Audit Inbox", "Надёжный Audit Inbox"), tr(lang, "PostgreSQL deduplication", "Дедупликация в PostgreSQL")),
        (tr(lang, "Business processing", "Бизнес-обработка"), tr(lang, "Idempotent effect", "Идемпотентный результат")),
    ]
    x_positions = [45, 310, 575, 840, 1105, 1370, 1635]
    for i, ((title, body), x) in enumerate(zip(chain, x_positions)):
        accent = GREEN if i in (0, 1, 5, 6) else VIOLET
        c.card(x, 355, 240, 190, title, body, accent, title_size=21, body_size=18)
        if i < len(chain) - 1:
            c.connector([(x + 240, 450), (x_positions[i + 1], 450)], VIOLET)
    c.note(60, 610, 550, 145, tr(lang, "Atomic write", "Атомарная запись"), tr(lang, "Business state and the Outbox record commit in one database transaction.", "Состояние бизнес-данных и запись Outbox фиксируются в одной транзакции базы данных."), GREEN)
    c.note(650, 610, 550, 145, tr(lang, "Duplicate-safe consumption", "Защита от дубликатов"), tr(lang, "Stable event IDs and durable Inbox records make repeated delivery safe.", "Стабильные ID событий и записи Inbox делают повторную доставку безопасной."), VIOLET)
    c.note(1240, 610, 580, 145, tr(lang, "Recovery is explicit", "Восстановление управляемо"), tr(lang, "A consumer restart does not require an exactly-once claim.", "Перезапуск потребителя не требует утверждения об exactly-once."), CYAN)
    features = [
        (tr(lang, "Retry + backoff", "Повтор + backoff"), tr(lang, "Temporary failures are retried with bounded delay.", "Временные сбои повторяются с ограниченной задержкой.")),
        (tr(lang, "Lease recovery", "Восстановление lease"), tr(lang, "Abandoned processing can be reclaimed safely.", "Заброшенная обработка может быть безопасно возобновлена.")),
        (tr(lang, "DEAD letter state", "Состояние DEAD"), tr(lang, "Exhausted events remain visible for intervention.", "Исчерпавшие попытки события остаются видимыми для вмешательства.")),
    ]
    for i, (title, body) in enumerate(features):
        c.card(60 + i * 600, 805, 560, 150, title, body, AMBER if i == 2 else CYAN, title_size=23, body_size=19)
    return c


def slide05(lang: str) -> Canvas:
    c = Canvas(lang, 5, tr(lang, "Data Ownership and Persistence", "Владение данными и постоянное хранение"), tr(lang, "No cross-service table access", "Нет доступа к таблицам других сервисов"))
    names = ["API Gateway", "Control Plane", "Task Orchestrator", "Agent Registry", "Runtime Integration", "Model Catalog", "Evaluation", "Asset Service", "Audit Service"]
    c.rect(60, 180, 1130, 665, fill=GREEN + "06", stroke=GREEN)
    c.label(90, 220, tr(lang, "Nine bounded persistence domains", "Девять ограниченных доменов данных"), GREEN)
    for i, name in enumerate(names):
        col, row = i % 3, i // 3
        x, y = 90 + col * 365, 255 + row * 185
        c.card(x, y, 335, 150, name, "", CYAN if i < 6 else VIOLET, title_size=20)
        c.pill(x + 20, y + 99, "PostgreSQL · owned", GREEN, w=200, size=14)
    c.card(1250, 180, 610, 185, "PostgreSQL", tr(lang, "Authoritative persistent state belongs to exactly one service boundary.", "Авторитетное постоянное состояние принадлежит ровно одной границе сервиса."), GREEN, title_size=28, body_size=21)
    c.card(1250, 405, 610, 170, "Redis", tr(lang, "Cache, rate-limit or temporary state where appropriate; never the system of record.", "Кеш, rate-limit или временное состояние там, где уместно; никогда не основной источник данных."), AMBER, title_size=28, body_size=21)
    c.card(1250, 615, 610, 170, "Kafka", tr(lang, "Event transport connects boundaries without sharing their database tables.", "Транспорт событий связывает границы без совместного использования таблиц."), VIOLET, title_size=28, body_size=21)
    c.note(60, 875, 850, 90, tr(lang, "Forbidden", "Запрещено"), tr(lang, "Direct reads or writes to another service's tables.", "Прямое чтение или запись в таблицы другого сервиса."), RED)
    c.note(950, 875, 910, 90, tr(lang, "Allowed integration", "Разрешённая интеграция"), tr(lang, "Versioned service APIs and durable business events.", "Версионированные API сервисов и надёжные бизнес-события."), CYAN)
    return c


def slide06(lang: str) -> Canvas:
    c = Canvas(lang, 6, tr(lang, "Agent Runtime Integration", "Интеграция runtime агентов"), tr(lang, "One orchestrator, independent execution tools", "Один оркестратор, независимые инструменты выполнения"))
    c.rect(60, 180, 1190, 765, fill=CYAN + "06", stroke=CYAN)
    c.label(90, 220, tr(lang, "AICC · governance and execution control", "AICC · управление и контроль выполнения"), CYAN)
    c.card(100, 265, 320, 135, "Control Plane", tr(lang, "Projects, configuration and permissions", "Проекты, конфигурация и разрешения"), CYAN)
    c.card(520, 265, 330, 135, "Agent Registry", tr(lang, "Capabilities, availability and eligibility", "Возможности, доступность и допуск"), CYAN)
    c.card(890, 265, 300, 135, "Model Catalog", tr(lang, "Model metadata and selection context", "Метаданные моделей и контекст выбора"), CYAN)
    c.card(330, 490, 540, 190, "Task Orchestrator", tr(lang, "Owns task plans, approvals, assignment and authoritative state transitions.", "Владеет планами задач, согласованиями, назначением и авторитетными переходами состояний."), VIOLET, tr(lang, "ONLY AUTHORITATIVE EXECUTION ORCHESTRATOR", "ЕДИНСТВЕННЫЙ АВТОРИТЕТНЫЙ ОРКЕСТРАТОР"), 27, 21)
    c.card(330, 755, 540, 135, "Runtime Integration", tr(lang, "Adapter / forwarder — not a second orchestration engine.", "Адаптер / перенаправление — не второй оркестратор."), VIOLET, title_size=26)
    c.connector([(420, 350), (600, 350), (600, 490)])
    c.connector([(685, 400), (685, 490)], CYAN, dashed=True)
    c.connector([(1040, 400), (1040, 580), (870, 580)], CYAN, dashed=True)
    c.connector([(600, 680), (600, 755)], VIOLET)
    c.rect(1320, 180, 540, 765, fill=AMBER + "06", stroke=AMBER, dashed=True)
    c.label(1350, 220, tr(lang, "External boundary", "Внешняя граница"), AMBER)
    c.card(1370, 310, 440, 200, tr(lang, "Independent agent runtimes", "Независимые runtime агентов"), tr(lang, "Execution tools remain outside AICC and usable independently.", "Инструменты выполнения остаются вне AICC и доступны независимо."), AMBER, title_size=26, body_size=22)
    c.card(1370, 590, 440, 190, tr(lang, "Adapter contract", "Контракт адаптера"), tr(lang, "AICC forwards execution requests and receives runtime results.", "AICC передаёт запросы на выполнение и получает результаты runtime."), CYAN, title_size=26, body_size=22)
    c.connector([(870, 822), (1270, 822), (1270, 685), (1370, 685)], CYAN)
    c.connector([(1370, 510), (1270, 510), (1270, 410), (1190, 410)], AMBER, dashed=True)
    c.text(1590, 855, tr(lang, "Runtimes are not embedded in AICC.", "Runtime не встроены в AICC."), 20, AMBER, 650, "middle")
    return c


def slide07(lang: str) -> Canvas:
    c = Canvas(lang, 7, tr(lang, "CI/CD and Software Supply Chain", "CI/CD и цепочка поставки ПО"), tr(lang, "Reproducible builds, scanning and evidence", "Воспроизводимые сборки, проверки и доказательства"))
    c.pill(60, 175, tr(lang, "IMPLEMENTED / TESTED LOCALLY", "РЕАЛИЗОВАНО · ЛОКАЛЬНЫЕ ТЕСТЫ"), GREEN, w=400, size=17)
    stages = [
        (tr(lang, "Source code", "Исходный код"), tr(lang, "Versioned input", "Версионированный вход"), CYAN),
        ("Jenkins", tr(lang, "Pipeline execution and history", "Выполнение pipeline и история"), CYAN),
        (tr(lang, "Tests", "Тесты"), tr(lang, "Unit, contract and integration", "Unit, contract и integration"), GREEN),
        (tr(lang, "Dependency validation", "Проверка зависимостей"), tr(lang, "Build inputs verified", "Проверка входов сборки"), GREEN),
        ("Docker", tr(lang, "Reproducible service images", "Воспроизводимые образы сервисов"), CYAN),
        ("Trivy", tr(lang, "Container security scanning", "Проверка безопасности контейнеров"), AMBER),
        ("Syft", "CycloneDX / SPDX SBOM", VIOLET),
        (tr(lang, "Image validation", "Проверка образа"), tr(lang, "Digest recorded and verified", "Digest зафиксирован и проверен"), GREEN),
        ("Helm", tr(lang, "Deployment artifacts", "Артефакты развёртывания"), GREEN),
    ]
    positions = [(60 + i * 445, 260, 385) for i in range(4)] + [(60 + i * 355, 580, 320) for i in range(5)]
    for i, ((title, body, accent), (x, y, w)) in enumerate(zip(stages, positions)):
        c.card(x, y, w, 190, title, body, accent, title_size=25 if i < 4 else 23, body_size=20 if i < 4 else 18)
        c.pill(x + w - 75, y + 145, f"{i + 1:02d}", accent, w=55, size=15)
        if i < 3:
            c.connector([(x + w, y + 95), (positions[i + 1][0], y + 95)], CYAN)
        if i >= 4 and i < 8:
            c.connector([(x + w, y + 95), (positions[i + 1][0], y + 95)], CYAN)
    c.connector([(1640, 450), (1770, 450), (1770, 530), (250, 530), (250, 580)], CYAN)
    c.note(60, 835, 1760, 125, tr(lang, "PLANNED / NOT COMPLETED", "ЗАПЛАНИРОВАНО / НЕ ЗАВЕРШЕНО"), tr(lang, "GHCR publication · GitOps promotion · Argo CD deployment are not claimed as completed. Local pipeline execution, security scanning and SBOM generation are the verified scope.", "Публикация в GHCR · GitOps promotion · развёртывание Argo CD не считаются завершёнными. Проверенный объём: локальное выполнение pipeline, проверки безопасности и генерация SBOM."), AMBER)
    return c


def slide08(lang: str) -> Canvas:
    c = Canvas(lang, 8, tr(lang, "Cloud-Native Deployment", "Cloud-native развёртывание"), tr(lang, "Nine healthy services in an isolated kind cluster", "Девять работоспособных сервисов в изолированном kind"))
    c.rect(60, 180, 1270, 780, fill=CYAN + "05", stroke=CYAN)
    c.label(90, 220, "Kubernetes · isolated kind", CYAN)
    c.card(90, 245, 350, 100, "Helm", tr(lang, "Chart-managed deployment", "Развёртывание через chart"), CYAN, title_size=24, body_size=18)
    c.card(480, 245, 390, 100, tr(lang, "Migration Jobs", "Migration Jobs"), tr(lang, "All nine Jobs completed", "Все девять Jobs завершены"), GREEN, title_size=23, body_size=18)
    c.card(910, 245, 360, 100, tr(lang, "Configuration", "Конфигурация"), "ConfigMaps · Secrets", CYAN, title_size=23, body_size=18)
    names = ["API Gateway", "Control Plane", "Task Orchestrator", "Agent Registry", "Runtime Integration", "Model Catalog", "Evaluation", "Asset Service", "Audit Service"]
    for i, name in enumerate(names):
        col, row = i % 3, i // 3
        x, y = 90 + col * 400, 390 + row * 155
        c.card(x, y, 360, 125, name, tr(lang, "Deployment + Service", "Deployment + Service"), VIOLET if i in (2, 4, 6) else CYAN, title_size=20, body_size=17)
        c.text(x + 24, y + 108, tr(lang, "readiness · liveness · resource limits", "readiness · liveness · resource limits"), 14, GREEN, 600)
    c.rect(90, 865, 1180, 65, fill=GREEN + "0e", stroke=GREEN)
    c.text(680, 906, tr(lang, "Verified: nine healthy services · digest-pinned images · service discovery", "Проверено: девять healthy-сервисов · образы с digest · service discovery"), 19, GREEN, 650, "middle")
    c.card(1370, 180, 490, 220, tr(lang, "Deployment evidence", "Доказательства развёртывания"), tr(lang, "Pod readiness and liveness checked. Gateway routing and migration completion verified.", "Проверены readiness и liveness Pod. Маршрутизация Gateway и завершение миграций подтверждены."), GREEN, tr(lang, "ISOLATED KIND · NOT PRODUCTION", "ИЗОЛИРОВАННЫЙ KIND · НЕ PRODUCTION"), 25, 20)
    c.note(1370, 440, 490, 290, "NetworkPolicies", tr(lang, "Policies exist as deployment configuration, but enforcement was NOT VERIFIED: the tested kind cluster had no enforcing CNI.", "Политики присутствуют в конфигурации развёртывания, но применение НЕ ПРОВЕРЕНО: в тестовом kind не было enforcing CNI."), AMBER)
    c.note(1370, 770, 490, 190, tr(lang, "Remaining publication work", "Оставшаяся публикация"), tr(lang, "GitOps publication and Argo CD deployment are not complete.", "Публикация GitOps и развёртывание Argo CD не завершены."), AMBER)
    return c


def slide09(lang: str) -> Canvas:
    c = Canvas(lang, 9, tr(lang, "Observability and Operational Reliability", "Наблюдаемость и эксплуатационная надёжность"), tr(lang, "Verified signals and explicit telemetry gaps", "Проверенные сигналы и явные пробелы телеметрии"))
    c.card(60, 190, 350, 175, tr(lang, "Application services", "Сервисы приложения"), tr(lang, "Health, errors, latency and runtime signals", "Health, ошибки, latency и runtime-сигналы"), CYAN, title_size=25)
    c.card(60, 405, 350, 150, tr(lang, "Infrastructure exporters", "Exporters инфраструктуры"), "PostgreSQL · Redis · Kafka", CYAN, title_size=23)
    c.card(555, 275, 350, 190, "Prometheus", tr(lang, "Metrics collection, target health and alert rules", "Сбор метрик, health targets и правила алертов"), GREEN, tr(lang, "TARGETS VERIFIED HEALTHY", "HEALTHY TARGETS ПРОВЕРЕНЫ"), 28, 21)
    c.card(1050, 190, 350, 150, "Grafana", tr(lang, "Dashboards and operational visibility", "Дашборды и операционная видимость"), VIOLET, title_size=27)
    c.card(1050, 405, 350, 150, "Alertmanager", tr(lang, "Loaded alert definitions and routing", "Загруженные правила и маршрутизация алертов"), AMBER, title_size=27)
    c.card(1530, 275, 330, 190, tr(lang, "Operators", "Инженеры эксплуатации"), tr(lang, "Inspect health, diagnose failures and respond to alerts", "Контроль health, диагностика сбоев и реакция на алерты"), CYAN, title_size=25)
    c.connector([(410, 275), (555, 275), (555, 335)], GREEN)
    c.connector([(410, 480), (555, 480), (555, 405)], GREEN)
    c.connector([(905, 330), (1050, 330), (1050, 265)], VIOLET)
    c.connector([(905, 410), (1050, 410), (1050, 480)], AMBER)
    c.connector([(1400, 265), (1530, 265), (1530, 335)], CYAN)
    c.connector([(1400, 480), (1530, 480), (1530, 405)], AMBER)
    c.label(60, 625, tr(lang, "Verified monitoring capabilities", "Проверенные возможности мониторинга"), GREEN)
    metrics = [
        tr(lang, "Service health", "Health сервисов"),
        tr(lang, "Request errors", "Ошибки запросов"),
        "Latency",
        "PostgreSQL health",
        "Redis health",
        "Kafka broker health",
        tr(lang, "Container memory", "Память контейнеров"),
        tr(lang, "Restart signals", "Сигналы перезапусков"),
    ]
    for i, label in enumerate(metrics):
        x = 60 + (i % 4) * 445
        y = 655 + (i // 4) * 72
        c.pill(x, y, label, GREEN, w=410, size=18)
    c.note(60, 825, 1760, 140, tr(lang, "KNOWN GAPS — NOT CLAIMED AS IMPLEMENTED", "ИЗВЕСТНЫЕ ПРОБЕЛЫ — НЕ СЧИТАЮТСЯ РЕАЛИЗОВАННЫМИ"), tr(lang, "Outbox pending/dead metrics · consumer lag metrics · Loki log aggregation not confirmed · distributed tracing not confirmed", "Метрики Outbox pending/dead · метрики consumer lag · агрегация логов Loki не подтверждена · distributed tracing не подтверждён"), AMBER)
    return c


BUILDERS = [slide01, slide02, slide03, slide04, slide05, slide06, slide07, slide08, slide09]


def render_webp(svg_paths: list[Path]) -> None:
    from PIL import Image

    chrome = "/usr/bin/google-chrome"
    with tempfile.TemporaryDirectory(prefix="aicc-slide-render-") as temporary:
        temp = Path(temporary)
        profile = temp / "chrome-profile"
        for svg in svg_paths:
            png = temp / f"{svg.stem}.png"
            output = OUT / f"{svg.stem}.webp"
            command = [
                chrome,
                "--headless",
                "--disable-gpu",
                "--disable-dev-shm-usage",
                "--no-sandbox",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                "--window-size=1920,1080",
                f"--user-data-dir={profile}",
                f"--screenshot={png}",
                svg.resolve().as_uri(),
            ]
            result = subprocess.run(command, capture_output=True, text=True, timeout=60)
            if result.returncode != 0 or not png.exists():
                raise RuntimeError(f"Chrome failed for {svg.name}: {result.stderr.strip()}")
            with Image.open(png) as image:
                if image.size != (W, H):
                    raise RuntimeError(f"Unexpected render size for {svg.name}: {image.size}")
                image.convert("RGB").save(output, "WEBP", quality=94, method=6)
            print(f"rendered {output.relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--webp", action="store_true", help="Render WebP files with headless Chrome and Pillow")
    parser.add_argument("--only", type=int, choices=range(1, 10), help="Generate one slide number in both languages")
    args = parser.parse_args()
    SOURCE.mkdir(parents=True, exist_ok=True)
    generated: list[Path] = []
    for number, builder in enumerate(BUILDERS, start=1):
        if args.only and number != args.only:
            continue
        for lang in ("en", "ru"):
            canvas = builder(lang)
            path = SOURCE / f"slide-{number:02d}-{lang}.svg"
            canvas.save(path)
            generated.append(path)
            print(f"wrote {path.relative_to(ROOT)}")
    if args.webp:
        render_webp(generated)


if __name__ == "__main__":
    main()
