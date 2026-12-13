#!/usr/bin/env python3
"""Exercise the AICC portfolio integration in headless Chrome via CDP."""

from __future__ import annotations

import argparse
import base64
import json
import os
import socket
import struct
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "docs" / "screenshots" / "aicc-portfolio"
EVIDENCE = ROOT / "docs" / "evidence" / "aicc-portfolio"


class WebSocket:
    def __init__(self, url: str):
        parsed = urlsplit(url)
        self.socket = socket.create_connection((parsed.hostname, parsed.port), timeout=15)
        key = base64.b64encode(os.urandom(16)).decode()
        request = (
            f"GET {parsed.path} HTTP/1.1\r\nHost: {parsed.hostname}:{parsed.port}\r\n"
            f"Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\n"
            "Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.socket.sendall(request.encode())
        response = b""
        while b"\r\n\r\n" not in response:
            response += self.socket.recv(4096)
        if b" 101 " not in response.split(b"\r\n", 1)[0]:
            raise RuntimeError(f"WebSocket handshake failed: {response[:200]!r}")

    def _read(self, count: int) -> bytes:
        data = b""
        while len(data) < count:
            chunk = self.socket.recv(count - len(data))
            if not chunk:
                raise RuntimeError("WebSocket closed")
            data += chunk
        return data

    def _frame(self) -> tuple[bool, int, bytes]:
        first, second = self._read(2)
        fin, opcode = bool(first & 0x80), first & 0x0F
        masked, length = bool(second & 0x80), second & 0x7F
        if length == 126:
            length = struct.unpack("!H", self._read(2))[0]
        elif length == 127:
            length = struct.unpack("!Q", self._read(8))[0]
        mask = self._read(4) if masked else None
        payload = self._read(length)
        if mask:
            payload = bytes(value ^ mask[index % 4] for index, value in enumerate(payload))
        return fin, opcode, payload

    def send(self, method: str, params: dict | None = None, identifier: int = 0) -> None:
        payload = json.dumps({"id": identifier, "method": method, "params": params or {}}).encode()
        mask = os.urandom(4)
        length = len(payload)
        header = bytes([0x81])
        if length < 126:
            header += bytes([0x80 | length])
        elif length < 65536:
            header += bytes([0x80 | 126]) + struct.pack("!H", length)
        else:
            header += bytes([0x80 | 127]) + struct.pack("!Q", length)
        masked = bytes(value ^ mask[index % 4] for index, value in enumerate(payload))
        self.socket.sendall(header + mask + masked)

    def receive(self) -> dict:
        fragments = b""
        while True:
            fin, opcode, payload = self._frame()
            if opcode == 9:
                continue
            if opcode in (0, 1):
                fragments += payload
                if fin:
                    return json.loads(fragments)

    def close(self) -> None:
        self.socket.close()


class Browser:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.temp = tempfile.TemporaryDirectory(prefix="aicc-browser-validation-")
        self.events: list[dict] = []
        self.identifier = 0
        self.process = subprocess.Popen(
            [
                "/usr/bin/google-chrome", "--headless", "--disable-gpu", "--no-sandbox",
                "--disable-dev-shm-usage", "--no-first-run", "--no-default-browser-check",
                "--remote-debugging-port=0", "--remote-allow-origins=*",
                f"--user-data-dir={self.temp.name}", "about:blank",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
        )
        port_file = Path(self.temp.name) / "DevToolsActivePort"
        for _ in range(100):
            if port_file.exists():
                break
            if self.process.poll() is not None:
                raise RuntimeError(self.process.stderr.read())
            time.sleep(0.1)
        port = int(port_file.read_text().splitlines()[0])
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list") as response:
            pages = json.load(response)
        page = next(item for item in pages if item["type"] == "page")
        self.ws = WebSocket(page["webSocketDebuggerUrl"])
        for domain in ("Page", "Runtime", "Log", "Network"):
            self.call(f"{domain}.enable")

    def call(self, method: str, params: dict | None = None) -> dict:
        self.identifier += 1
        identifier = self.identifier
        self.ws.send(method, params, identifier)
        while True:
            message = self.ws.receive()
            if "method" in message:
                self.events.append(message)
            if message.get("id") == identifier:
                if "error" in message:
                    raise RuntimeError(f"{method}: {message['error']}")
                return message.get("result", {})

    def evaluate(self, expression: str):
        result = self.call("Runtime.evaluate", {"expression": expression, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in result:
            raise AssertionError(result["exceptionDetails"].get("text", expression))
        return result.get("result", {}).get("value")

    def wait(self, expression: str, timeout: float = 10) -> None:
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            if self.evaluate(expression):
                return
            time.sleep(0.05)
        raise AssertionError(f"Timed out: {expression}")

    def load(self, page: str, lang: str, theme: str, width: int, height: int, mobile: bool) -> None:
        self.call("Emulation.setDeviceMetricsOverride", {
            "width": width, "height": height, "deviceScaleFactor": 1, "mobile": mobile,
        })
        self.call("Emulation.setTouchEmulationEnabled", {"enabled": mobile, "maxTouchPoints": 5})
        self.call("Page.navigate", {"url": f"{self.base_url}/{page}"})
        self.wait("document.readyState === 'complete'")
        self.evaluate(f"localStorage.setItem('language', {json.dumps(lang)}); localStorage.setItem('theme', {json.dumps(theme)}); true")
        self.call("Page.reload", {"ignoreCache": True})
        self.wait("document.readyState === 'complete'")
        if page == "projects.html":
            self.wait("document.querySelectorAll('.project-card').length === 6")
            self.wait("Array.from(document.images).every(i => i.complete)")
        else:
            self.wait("document.querySelectorAll('#distributed-systems .domain').length === 6")
        time.sleep(0.12)

    def key(self, key: str, code: str, virtual_key: int) -> None:
        self.call("Input.dispatchKeyEvent", {"type": "rawKeyDown", "key": key, "code": code, "windowsVirtualKeyCode": virtual_key})
        self.call("Input.dispatchKeyEvent", {"type": "keyUp", "key": key, "code": code, "windowsVirtualKeyCode": virtual_key})

    def scroll_to(self, selector: str, block: str = "center", avoid_header: bool = False) -> None:
        self.evaluate("document.documentElement.style.scrollBehavior = 'auto'; true")
        self.evaluate(f"document.querySelector({json.dumps(selector)}).scrollIntoView({{block: {json.dumps(block)}, behavior: 'instant'}}); true")
        if avoid_header:
            self.evaluate("window.scrollBy({top: -(document.querySelector('header').offsetHeight + 16), behavior: 'instant'}); true")
        self.wait(f"(() => {{ const r = document.querySelector({json.dumps(selector)}).getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }})()")
        time.sleep(0.08)

    def screenshot(self, name: str, page: str, lightbox: bool = False) -> None:
        if not lightbox:
            if page == "projects.html":
                self.evaluate("document.querySelector('#project-ai-command-center .carousel-dot[data-index=\"0\"]').click()")
                self.wait("document.querySelector('#project-ai-command-center .carousel-img').complete && document.querySelector('#project-ai-command-center .carousel-img').src.includes('/slide-01-')")
                desktop = self.evaluate("innerWidth") >= 1000
                selector = "#project-ai-command-center" if desktop else "#project-ai-command-center .carousel"
                block, avoid_header = ("start", True) if desktop else ("center", False)
            else:
                selector = "#distributed-systems"
                block, avoid_header = "start", True
            self.scroll_to(selector, block, avoid_header=avoid_header)
            time.sleep(0.15)
        result = self.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        path = SCREENSHOTS / f"{name}.png"
        path.write_bytes(base64.b64decode(result["data"]))

    def close(self) -> None:
        self.ws.close()
        self.process.terminate()
        try:
            self.process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            self.process.kill()
            self.process.wait()
        for attempt in range(10):
            try:
                self.temp.cleanup()
                break
            except OSError:
                if attempt == 9:
                    raise
                time.sleep(0.1)


def assert_no_overflow(browser: Browser, context: str) -> dict:
    dimensions = browser.evaluate("({viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth})")
    assert dimensions["document"] <= dimensions["viewport"], (context, dimensions)
    assert dimensions["body"] <= dimensions["viewport"], (context, dimensions)
    return dimensions


def validate_projects(browser: Browser, lang: str, viewport: str, full_navigation: bool) -> dict:
    result: dict = {"language": lang, "viewport": viewport}
    assert browser.evaluate("document.documentElement.lang") == lang
    assert browser.evaluate("document.querySelectorAll('.project-card').length") == 6
    assert browser.evaluate("document.querySelectorAll('#project-ai-command-center .carousel-dot').length") == 9
    assert browser.evaluate("document.querySelector('#project-ai-command-center [data-carousel]').dataset.lang") == lang
    layout = browser.evaluate("""(() => {
      const card = document.querySelector('#project-ai-command-center');
      const image = card.querySelector('.carousel-img');
      const frame = card.querySelector('.carousel-frame').getBoundingClientRect();
      const button = card.querySelector('.carousel-expand').getBoundingClientRect();
      const imageRect = image.getBoundingClientRect();
      const others = Array.from(document.querySelectorAll('.project-card:not(#project-ai-command-center) .carousel-frame')).map(el => {
        const rect = el.getBoundingClientRect();
        return {ratio: rect.width / rect.height, fit: getComputedStyle(el.querySelector('img')).objectFit};
      });
      return {ratio: frame.width / frame.height, fit: getComputedStyle(image).objectFit,
        naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
        frameRect: {top: frame.top, width: frame.width, height: frame.height},
        buttonRect: {top: button.top, width: button.width, height: button.height},
        imageRect: {top: imageRect.top, width: imageRect.width, height: imageRect.height},
        dialogOpen: card.querySelector('dialog').open, others};
    })()""")
    assert abs(layout["ratio"] - 16 / 9) < 0.01, layout
    assert layout["fit"] == "contain", layout
    assert (layout["naturalWidth"], layout["naturalHeight"]) == (1920, 1080), layout
    for rect_name in ("buttonRect", "imageRect"):
        rect = layout[rect_name]
        assert abs(rect["width"] - layout["frameRect"]["width"]) <= 2.1, layout
        assert abs(rect["height"] - layout["frameRect"]["height"]) <= 2.1, layout
        assert abs(rect["top"] - layout["frameRect"]["top"]) <= 1.1, layout
    assert not layout["dialogOpen"], layout
    assert all(abs(item["ratio"] - 4 / 5) < 0.01 and item["fit"] == "cover" for item in layout["others"]), layout
    result["layout"] = layout
    result["overflow"] = assert_no_overflow(browser, f"projects-{lang}-{viewport}")

    if full_navigation:
        seen = []
        for index in range(9):
            browser.evaluate(f"document.querySelector('#project-ai-command-center .carousel-dot[data-index=\"{index}\"]').click()")
            browser.wait(f"document.querySelector('#project-ai-command-center .carousel-img').complete && document.querySelector('#project-ai-command-center .carousel-img').src.endsWith('slide-{index + 1:02d}-{lang}.webp')")
            state = browser.evaluate("""(() => { const car = document.querySelector('#project-ai-command-center [data-carousel]'); return {
              counter: car.querySelector('.carousel-counter').textContent,
              src: car.querySelector('.carousel-img').getAttribute('src'),
              lightbox: car.querySelector('.lightbox-img').getAttribute('src'),
              width: car.querySelector('.carousel-img').naturalWidth,
              active: car.querySelectorAll('.carousel-dot[aria-current="true"]').length }; })()""")
            assert state["counter"].strip() == f"{index + 1} / 9", state
            assert state["src"] == state["lightbox"], state
            assert state["width"] == 1920 and state["active"] == 1, state
            seen.append(state["src"])
        assert len(set(seen)) == 9
        result["visitedSlides"] = seen
        browser.evaluate("document.querySelector('#project-ai-command-center .carousel-next').click()")
        assert browser.evaluate("document.querySelector('#project-ai-command-center .carousel-counter').textContent.trim()") == "1 / 9"
        browser.evaluate("document.querySelector('#project-ai-command-center .carousel-prev').click()")
        assert browser.evaluate("document.querySelector('#project-ai-command-center .carousel-counter').textContent.trim()") == "9 / 9"
        browser.evaluate("document.querySelector('#project-ai-command-center .carousel-next').click()")
        assert browser.evaluate("document.querySelector('#project-ai-command-center .carousel-counter').textContent.trim()") == "1 / 9"
        browser.evaluate("document.querySelector('#project-ai-command-center [data-carousel]').focus()")
        browser.key("ArrowRight", "ArrowRight", 39)
        assert browser.evaluate("document.querySelector('#project-ai-command-center .carousel-counter').textContent.trim()") == "2 / 9"
        result["previousNextWrapAndKeyboard"] = "PASS"

    browser.evaluate("document.querySelector('#project-ai-command-center .carousel-expand').click()")
    browser.wait("document.querySelector('#project-ai-command-center dialog').open")
    assert browser.evaluate("document.querySelector('#project-ai-command-center dialog').contains(document.activeElement)")
    assert browser.evaluate("document.querySelector('#project-ai-command-center .lightbox-img').naturalWidth") == 1920
    if viewport == "mobile":
        browser.screenshot(f"projects-mobile-{lang}-dark-lightbox", "projects.html", lightbox=True)
    browser.key("Escape", "Escape", 27)
    browser.wait("!document.querySelector('#project-ai-command-center dialog').open")
    browser.wait("document.activeElement === document.querySelector('#project-ai-command-center .carousel-expand')")
    browser.evaluate("document.querySelector('#project-ai-command-center .carousel-expand').click()")
    browser.evaluate("document.querySelector('#project-ai-command-center .lightbox-close').click()")
    browser.wait("!document.querySelector('#project-ai-command-center dialog').open")
    result["dialogKeyboardCloseFocus"] = "PASS"

    if viewport == "mobile":
        browser.scroll_to("#project-ai-command-center .carousel-frame")
        point = browser.evaluate("""(() => { const r = document.querySelector('#project-ai-command-center .carousel-frame').getBoundingClientRect();
          return {left: r.left + r.width * .8, right: r.left + r.width * .2, y: r.top + r.height / 2}; })()""")
        before = browser.evaluate("document.querySelector('#project-ai-command-center .carousel-counter').textContent.trim()")
        browser.call("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": point["left"], "y": point["y"]}]})
        time.sleep(0.05)
        for step in range(1, 6):
            x = point["left"] + (point["right"] - point["left"]) * step / 5
            browser.call("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": point["y"]}]})
            time.sleep(0.02)
        browser.call("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        time.sleep(0.05)
        after = browser.evaluate("document.querySelector('#project-ai-command-center .carousel-counter').textContent.trim()")
        assert before != after, (before, after, point)
        result["touchSwipe"] = f"{before} -> {after}"
    return result


def validate_ai_engineer(browser: Browser, lang: str) -> dict:
    expected = "Microservices & Distributed Systems" if lang == "en" else "Микросервисы и распределённые системы"
    assert browser.evaluate("document.querySelector('#distributed-systems h3').textContent") == expected
    assert browser.evaluate("document.querySelectorAll('#distributed-systems .domain').length") == 6
    assert browser.evaluate("document.querySelector('#distributed-systems a').getAttribute('href')") == "projects.html#project-ai-command-center"
    journey = browser.evaluate("document.querySelectorAll('.journey > li')[5].textContent")
    assert "Outbox/Inbox" in journey and "Kubernetes" in journey and "Jenkins" in journey
    return {"language": lang, "cards": 6, "caseStudyLink": True, "overflow": assert_no_overflow(browser, f"ai-engineer-{lang}")}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="http://127.0.0.1:41737")
    args = parser.parse_args()
    SCREENSHOTS.mkdir(parents=True, exist_ok=True)
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    browser = Browser(args.base_url)
    results: dict = {"baseUrl": args.base_url, "checks": [], "screenshots": []}
    viewports = [("desktop", 1440, 900, False), ("tablet", 768, 1024, True), ("mobile", 390, 844, True)]
    try:
        for page in ("projects.html", "ai-engineer.html"):
            for lang in ("en", "ru"):
                for viewport, width, height, mobile in viewports:
                    browser.load(page, lang, "dark", width, height, mobile)
                    name = f"{page.removesuffix('.html')}-{viewport}-{lang}-dark"
                    if page == "projects.html":
                        browser.screenshot(name, page)
                        check = validate_projects(browser, lang, viewport, viewport == "desktop")
                    else:
                        check = validate_ai_engineer(browser, lang)
                        browser.screenshot(name, page)
                    results["screenshots"].append(str((SCREENSHOTS / f"{name}.png").relative_to(ROOT)))
                    check.update({"page": page, "theme": "dark", "width": width, "height": height})
                    results["checks"].append(check)
                    print(f"PASS {page} · {lang} · {viewport} · dark")
                browser.load(page, lang, "light", 1440, 900, False)
                before = browser.evaluate("getComputedStyle(document.body).backgroundColor")
                browser.evaluate("document.querySelector('#theme-toggle').click()")
                browser.wait(f"getComputedStyle(document.body).backgroundColor !== {json.dumps(before)}")
                after = browser.evaluate("getComputedStyle(document.body).backgroundColor")
                browser.evaluate("document.querySelector('#theme-toggle').click()")
                browser.wait(f"getComputedStyle(document.body).backgroundColor === {json.dumps(before)}")
                name = f"{page.removesuffix('.html')}-desktop-{lang}-light"
                browser.screenshot(name, page)
                results["screenshots"].append(str((SCREENSHOTS / f"{name}.png").relative_to(ROOT)))
                results["checks"].append({"page": page, "language": lang, "theme": "light", "toggleColors": [before, after], "overflow": assert_no_overflow(browser, f"{page}-{lang}-light")})
                print(f"PASS {page} · {lang} · desktop · light + theme toggle")
        browser.load("projects.html", "ru", "dark", 1440, 900, False)
        browser.evaluate("document.querySelector('#lang-toggle').click()")
        browser.wait("document.querySelector('#project-ai-command-center [data-carousel]').dataset.lang === 'en'")
        assert browser.evaluate("document.querySelector('#project-ai-command-center .carousel-img').src.endsWith('slide-01-en.webp')")
        browser.evaluate("document.querySelector('#lang-toggle').click()")
        browser.wait("document.querySelector('#project-ai-command-center [data-carousel]').dataset.lang === 'ru'")
        assert browser.evaluate("document.querySelector('#project-ai-command-center .carousel-img').src.endsWith('slide-01-ru.webp')")
        results["languageSwitchWithoutStaleImages"] = "PASS"
        exceptions = [event for event in browser.events if event["method"] == "Runtime.exceptionThrown"]
        console_errors = [event for event in browser.events if event["method"] == "Runtime.consoleAPICalled" and event["params"].get("type") == "error"]
        all_log_errors = [event for event in browser.events if event["method"] == "Log.entryAdded" and event["params"]["entry"].get("level") == "error"]
        favicon_warnings = [event for event in all_log_errors if event["params"]["entry"].get("url", "").endswith("/favicon.ico")]
        log_errors = [event for event in all_log_errors if not event["params"]["entry"].get("url", "").endswith("/favicon.ico")]
        results["runtimeExceptions"] = exceptions
        results["consoleErrors"] = console_errors
        results["logErrors"] = log_errors
        results["preExistingFaviconWarnings"] = favicon_warnings
        assert not exceptions, exceptions
        assert not console_errors, console_errors
        assert not log_errors, log_errors
        results["verdict"] = "PASS"
    except Exception as error:
        results["verdict"] = "FAIL"
        results["failure"] = repr(error)
        raise
    finally:
        (EVIDENCE / "browser-validation.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        browser.close()
    print(f"PASS: {len(results['checks'])} page/viewport/theme checks; evidence: {(EVIDENCE / 'browser-validation.json').relative_to(ROOT)}")


if __name__ == "__main__":
    main()
