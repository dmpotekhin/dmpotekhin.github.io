"""Validation for the Engineering Project Showcase data, engine and build.

The showcase is data-driven: js/projects-data.js is the only file that needs to
change when a project is added. These tests keep that promise honest:

- every published project is fully bilingual (no silent English fallback),
- every referenced diagram exists and parses as SVG,
- no unpublished entry can leak into the public data file,
- a fresh public build passes the privacy scanner.
"""

import json
import re
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ElementTree
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from scan_public import scan_public  # noqa: E402

DATA_FILE = ROOT / "js" / "projects-data.js"
ENGINE_FILE = ROOT / "js" / "projects-showcase.js"
INDEX_FILE = ROOT / "index.html"

BILINGUAL_FIELDS = ("status", "category", "title", "description")
SLIDE_CONTENT_LANGS = ("en", "ru")


def load_projects():
    text = DATA_FILE.read_text(encoding="utf-8")
    match = re.search(r"window\.PORTFOLIO_PROJECTS\s*=\s*(\{.*\})\s*;\s*$", text, re.DOTALL)
    assert match, "js/projects-data.js must assign window.PORTFOLIO_PROJECTS = {...};"
    return json.loads(match.group(1))


def assert_bilingual(test, field, name):
    test.assertIsInstance(field, dict, f"{name} must be an object")
    for lang in SLIDE_CONTENT_LANGS:
        test.assertIn(lang, field, f"{name} is missing '{lang}'")
        test.assertTrue(str(field.get(lang, "")).strip(), f"{name}.{lang} is empty")


class ProjectDataTests(unittest.TestCase):
    def setUp(self):
        self.data = load_projects()

    def test_schema_version_and_project_list(self):
        self.assertEqual(self.data.get("schemaVersion"), 1)
        self.assertIsInstance(self.data.get("projects"), list)
        self.assertTrue(self.data["projects"], "no projects defined")

    def test_every_entry_is_published(self):
        # Private or draft projects must not exist in the public data file at all.
        for project in self.data["projects"]:
            with self.subTest(project=project.get("id")):
                self.assertIs(project.get("published"), True)

    def test_ids_are_unique_and_url_safe(self):
        ids = [project["id"] for project in self.data["projects"]]
        self.assertEqual(len(ids), len(set(ids)))
        for project_id in ids:
            self.assertRegex(project_id, r"^[a-z0-9-]+$")

    def test_card_fields_are_bilingual(self):
        for project in self.data["projects"]:
            with self.subTest(project=project["id"]):
                for field in BILINGUAL_FIELDS:
                    assert_bilingual(self, project[field], f"{project['id']}.{field}")

    def test_github_links_point_to_public_repository(self):
        for project in self.data["projects"]:
            with self.subTest(project=project["id"]):
                github = project["links"].get("github")
                if github is not None:
                    self.assertTrue(
                        github.startswith("https://github.com/dmpotekhin/"),
                        f"{project['id']}: unexpected GitHub link {github}",
                    )

    def test_slides_are_bilingual_and_references_exist(self):
        for project in self.data["projects"]:
            slides = project.get("slides") or []
            if project.get("viewer") is False:
                self.assertEqual(slides, [], "case-study-only entries must not carry slides")
                self.assertTrue(project.get("caseStudy"))
                continue
            self.assertTrue(slides, f"{project['id']}: interactive entries need slides")
            for index, slide in enumerate(slides):
                name = f"{project['id']}.slides[{index}]"
                with self.subTest(slide=name):
                    assert_bilingual(self, slide["title"], f"{name}.title")
                    content = slide.get("content") or {}
                    for lang in SLIDE_CONTENT_LANGS:
                        block = content.get(lang)
                        self.assertIsNotNone(block, f"{name}.{lang} content missing")
                        self.assertTrue(
                            (block.get("paragraphs") or []) + (block.get("bullets") or []),
                            f"{name}.{lang} has no content",
                        )
                    diagram = slide.get("diagram")
                    if diagram is not None:
                        for lang in SLIDE_CONTENT_LANGS:
                            path = ROOT / diagram[lang]
                            self.assertTrue(path.is_file(), f"{name}: missing {diagram[lang]}")
                            ElementTree.parse(path)  # must be well-formed XML/SVG


class IntegrationTests(unittest.TestCase):
    def test_index_page_wires_the_showcase(self):
        html = INDEX_FILE.read_text(encoding="utf-8")
        self.assertIn('id="project-showcase"', html)
        self.assertIn("js/projects-data.js", html)
        self.assertIn("js/projects-showcase.js", html)

    def test_engine_filters_unpublished_entries(self):
        engine = ENGINE_FILE.read_text(encoding="utf-8")
        self.assertIn("project.published === true", engine)

    def test_data_file_passes_privacy_patterns(self):
        # Local paths / private addresses / credential shapes must not ship.
        from scan_public import PATTERNS

        text = DATA_FILE.read_text(encoding="utf-8")
        for label, pattern in PATTERNS:
            match = pattern.search(text)
            self.assertIsNone(match, f"projects-data.js: {label}: {match.group(0) if match else ''}")


class PublicBuildTests(unittest.TestCase):
    def test_public_build_copies_showcase_and_passes_scan(self):
        from build_portfolio import build_portfolio

        with tempfile.TemporaryDirectory() as tmp:
            output = build_portfolio("public", Path(tmp) / "public")
            self.assertTrue((output / "js" / "projects-data.js").is_file())
            self.assertTrue((output / "js" / "projects-showcase.js").is_file())
            self.assertTrue((output / "projects" / "diagrams" / "obsidian-brain-ru.svg").is_file())
            self.assertTrue((output / "projects" / "diagrams" / "dadata-parser-en.svg").is_file())
            self.assertTrue((output / "projects" / "diagrams" / "dadata-parser-ru.svg").is_file())
            scanned, pdfs, skipped, findings = scan_public(output)
            self.assertEqual(findings, [], f"privacy findings: {findings}")
            self.assertGreater(scanned, 0)


if __name__ == "__main__":
    unittest.main()
