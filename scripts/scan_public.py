#!/usr/bin/env python3
import argparse
import re
import shutil
import subprocess
from pathlib import Path


TEXT_SUFFIXES = {
    ".atom",
    ".css",
    ".html",
    ".js",
    ".json",
    ".md",
    ".rss",
    ".svg",
    ".txt",
    ".webmanifest",
    ".xml",
}
FORBIDDEN_TERMS = (
    "AI Command Center",
    "AI-Command-Center",
    "ComfyUI",
    "CrewAI",
    "Travel Blog Automation",
    "travel-blog",
    "hermes_agents",
    "obsidians",
    "33 passed",
    "894 passed",
    "1,036 passed",
    "79.4%",
    "407 passed",
    "GITHUB_ECOSYSTEM_INVENTORY.md",
    "REPOSITORY_TECHNICAL_AUDIT.md",
    "PORTFOLIO_CANDIDATES.md",
    "PROJECT_MATURITY_REPORT.md",
    "PRIVATE_PROJECT_PUBLICATION_GUIDE.md",
    "PROFESSIONAL_POSITIONING.md",
    "PORTFOLIO_CONTENT_PLAN.md",
    "TECHNICAL_BLOG_ROADMAP.md",
    "PORTFOLIO_IMPLEMENTATION_PLAN.md",
    "FINAL_PORTFOLIO_CONTENT.md",
    "FINAL_PORTFOLIO_DESIGN.md",
    "FINAL_PUBLICATION_PRIVACY_REVIEW.md",
    "FINAL_IMPLEMENTATION_REPORT.md",
)
PATTERNS = (
    ("absolute filesystem path", re.compile(r"(?:file://|/(?:home|Users|tmp|etc|var|root)/|[A-Z]:\\\\(?:Users|temp))", re.IGNORECASE)),
    ("local or private network address", re.compile(r"(?<![\w.])(?:localhost|127\.0\.0\.1|0\.0\.0\.0|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?![\w.])", re.IGNORECASE)),
    ("GitHub credential", re.compile(r"(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})")),
    ("generic assigned credential", re.compile(r"(?:api[_-]?key|access[_-]?token|secret|password)\s*[:=]\s*[\"']?[A-Za-z0-9_\-]{16,}", re.IGNORECASE)),
)


def extract_text(path):
    if path.suffix.lower() == ".pdf":
        executable = shutil.which("pdftotext")
        if not executable:
            return None
        result = subprocess.run(
            [executable, "-layout", str(path), "-"],
            capture_output=True,
            timeout=30,
        )
        if result.returncode != 0:
            raise ValueError(f"Could not extract PDF text: {path}")
        return result.stdout.decode("utf-8", errors="replace")
    return path.read_text(encoding="utf-8")


def scan_public(root):
    root = Path(root)
    if not root.is_dir():
        raise ValueError(f"Public artifact directory does not exist: {root}")
    findings = []
    scanned = 0
    pdfs = 0
    skipped_pdfs = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        is_pdf = path.suffix.lower() == ".pdf"
        if not is_pdf and path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        text = extract_text(path)
        if text is None:
            skipped_pdfs.append(str(path.relative_to(root)))
            continue
        scanned += 1
        pdfs += int(is_pdf)
        folded = text.casefold()
        for term in FORBIDDEN_TERMS:
            if term.casefold() in folded:
                findings.append(f"{path.relative_to(root)}: forbidden term: {term}")
        for label, pattern in PATTERNS:
            match = pattern.search(text)
            if match:
                findings.append(f"{path.relative_to(root)}: {label}: {match.group(0)}")
    return scanned, pdfs, skipped_pdfs, findings


def main():
    parser = argparse.ArgumentParser(description="Scan generated public output for forbidden content")
    parser.add_argument("artifact", type=Path)
    args = parser.parse_args()
    scanned, pdfs, skipped_pdfs, findings = scan_public(args.artifact)
    for finding in findings:
        print(f"FAIL: {finding}")
    for path in skipped_pdfs:
        print(f"SKIP: pdftotext unavailable for {path}")
    if findings:
        raise SystemExit(1)
    print(f"PASS: scanned {scanned} text-extractable public files, including {pdfs} PDFs; no forbidden content found")


if __name__ == "__main__":
    main()
