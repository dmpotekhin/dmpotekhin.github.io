import hashlib
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "scripts" / "build_portfolio.py"
SCANNER = ROOT / "scripts" / "scan_public.py"


class PublicBuildTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.temp = Path(self.temp_dir.name)
        self.output = self.temp / "public"

    def run_build(self, *args):
        return subprocess.run(
            [sys.executable, str(BUILDER), "--output", str(self.output), *args],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )

    def test_default_build_contains_expected_public_pages(self):
        result = self.run_build()
        self.assertEqual(result.returncode, 0, result.stderr)
        expected = (
            "index.html",
            "books.html",
            "travel.html",
            "projects/index.html",
            "projects/qa-automation.html",
            "projects/case-studies/local-ai-infrastructure.html",
            "projects/case-studies/obsidian-brain.html",
            "notes/index.html",
            "robots.txt",
            "sitemap.xml",
            "assets/favicon.svg",
        )
        for relative in expected:
            self.assertTrue((self.output / relative).is_file(), relative)
        self.assertFalse((self.output / "docs").exists())
        self.assertFalse((self.output / "scripts").exists())
        self.assertFalse((self.output / "tests").exists())
        self.assertFalse((self.output / ".planning").exists())
        self.assertFalse((self.output / "preview-content").exists())

    def test_public_artifact_passes_forbidden_content_scan(self):
        result = self.run_build()
        self.assertEqual(result.returncode, 0, result.stderr)
        scan = subprocess.run(
            [sys.executable, str(SCANNER), str(self.output)],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )
        self.assertEqual(scan.returncode, 0, scan.stdout + scan.stderr)
        self.assertIn("PASS", scan.stdout)

    def test_internal_mode_overlays_preview_without_changing_public_mode(self):
        preview = self.temp / "preview"
        (preview / "projects").mkdir(parents=True)
        marker = "INTERNAL ONLY TEST MARKER — AI Command Center"
        (preview / "internal-preview.html").write_text(marker, encoding="utf-8")
        (preview / "projects" / "index.html").write_text(
            "<!doctype html><title>Internal projects</title>", encoding="utf-8"
        )

        public = self.run_build("--preview-root", str(preview))
        self.assertEqual(public.returncode, 0, public.stderr)
        self.assertFalse((self.output / "internal-preview.html").exists())
        public_hashes = tree_hashes(self.output)

        internal_output = self.temp / "internal"
        internal = subprocess.run(
            [
                sys.executable,
                str(BUILDER),
                "--internal",
                "--preview-root",
                str(preview),
                "--output",
                str(internal_output),
            ],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )
        self.assertEqual(internal.returncode, 0, internal.stderr)
        self.assertEqual(
            (internal_output / "internal-preview.html").read_text(encoding="utf-8"),
            marker,
        )
        self.assertIn(
            "Internal projects",
            (internal_output / "projects" / "index.html").read_text(encoding="utf-8"),
        )

        public_again = self.run_build("--preview-root", str(preview))
        self.assertEqual(public_again.returncode, 0, public_again.stderr)
        self.assertEqual(public_hashes, tree_hashes(self.output))

    def test_repository_internal_preview_contains_private_and_blocked_drafts_only_in_internal_output(self):
        public = self.run_build()
        self.assertEqual(public.returncode, 0, public.stderr)
        public_hashes = tree_hashes(self.output)

        internal_output = self.temp / "internal"
        internal = subprocess.run(
            [sys.executable, str(BUILDER), "--internal", "--output", str(internal_output)],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )
        self.assertEqual(internal.returncode, 0, internal.stderr)
        for relative in (
            "projects/case-studies/ai-command-center.html",
            "projects/case-studies/local-ai-infrastructure.html",
            "projects/case-studies/travel-blog-automation.html",
        ):
            self.assertTrue((internal_output / relative).is_file(), relative)
        for relative in (
            "projects/case-studies/ai-command-center.html",
            "projects/case-studies/travel-blog-automation.html",
        ):
            self.assertFalse((self.output / relative).exists(), relative)
        public_local_ai = (self.output / "projects" / "case-studies" / "local-ai-infrastructure.html").read_text(encoding="utf-8")
        self.assertNotIn("ComfyUI", public_local_ai)
        self.assertNotIn("1,036", public_local_ai)
        self.assertIn("INTERNAL PREVIEW", (internal_output / "index.html").read_text(encoding="utf-8"))
        self.assertIn("BLOCKED", (internal_output / "projects" / "case-studies" / "travel-blog-automation.html").read_text(encoding="utf-8"))
        self.assertIn("33 passed", (internal_output / "projects" / "case-studies" / "ai-command-center.html").read_text(encoding="utf-8"))
        self.assertIn("1,036", (internal_output / "projects" / "case-studies" / "local-ai-infrastructure.html").read_text(encoding="utf-8"))

        public_again = self.run_build()
        self.assertEqual(public_again.returncode, 0, public_again.stderr)
        self.assertEqual(public_hashes, tree_hashes(self.output))

    def test_sitemap_contains_only_existing_public_routes(self):
        result = self.run_build()
        self.assertEqual(result.returncode, 0, result.stderr)
        sitemap = ET.parse(self.output / "sitemap.xml")
        locations = sitemap.findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
        self.assertTrue(locations)
        for location in locations:
            with self.subTest(url=location.text):
                parsed = urlsplit(location.text)
                self.assertEqual(parsed.scheme, "https")
                self.assertEqual(parsed.netloc, "dmpotekhin.github.io")
                route = parsed.path.lstrip("/")
                relative = route + "index.html" if route.endswith("/") else route
                if not relative:
                    relative = "index.html"
                self.assertTrue((self.output / relative).is_file(), relative)
                self.assertFalse(relative.startswith(("docs/", "preview-content/", "dist/", "artifacts/")))

    def test_scanner_rejects_planted_private_text(self):
        artifact = self.temp / "planted"
        artifact.mkdir()
        (artifact / "index.html").write_text(
            "AI Command Center private draft", encoding="utf-8"
        )
        result = subprocess.run(
            [sys.executable, str(SCANNER), str(artifact)],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("AI Command Center", result.stdout + result.stderr)

    def test_ambiguous_mode_is_rejected_before_output_is_created(self):
        result = subprocess.run(
            [
                sys.executable,
                str(BUILDER),
                "--mode",
                "ambiguous",
                "--output",
                str(self.output),
            ],
            cwd=ROOT,
            text=True,
            capture_output=True,
            timeout=30,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse(self.output.exists())


def tree_hashes(root):
    return {
        str(path.relative_to(root)): hashlib.sha256(path.read_bytes()).hexdigest()
        for path in root.rglob("*")
        if path.is_file()
    }


if __name__ == "__main__":
    unittest.main()
