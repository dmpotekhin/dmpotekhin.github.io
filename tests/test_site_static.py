import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
PUBLIC_PAGES = (
    "index.html",
    "books.html",
    "travel.html",
    "projects/index.html",
    "projects/qa-automation.html",
    "projects/case-studies/local-ai-infrastructure.html",
    "projects/case-studies/obsidian-brain.html",
    "notes/index.html",
)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.attributes = []
        self.ids = []
        self.references = []
        self.images = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.attributes.append((tag, attrs))
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for name in ("href", "src"):
            if name in attrs:
                self.references.append((tag, name, attrs[name]))
        if tag == "img":
            self.images.append(attrs)


class StaticSiteTests(unittest.TestCase):
    def test_shared_script_implements_safe_defaults_and_language_attributes(self):
        script = (ROOT / "js" / "main.js").read_text(encoding="utf-8")
        self.assertIn("savedLang === 'ru' || savedLang === 'en' ? savedLang : 'en'", script)
        self.assertIn("data-language", script)
        self.assertIn("data-alt-", script)
        self.assertIn("data-aria-", script)
        self.assertIn("data-content-", script)
        self.assertIn("aria-expanded", script)
        self.assertIn("prefers-reduced-motion", script)
        self.assertNotIn("|| 'ru'", script)

    def test_public_pages_have_complete_bilingual_markup_and_metadata(self):
        for relative in PUBLIC_PAGES:
            with self.subTest(page=relative):
                path = ROOT / relative
                self.assertTrue(path.is_file(), relative)
                parser = parse_page(path)
                self.assertEqual(parser.attributes[0][1].get("lang"), "en")
                self.assertTrue(any("data-lang-en" in attrs for _, attrs in parser.attributes))
                self.assertTrue(any("data-lang-ru" in attrs for _, attrs in parser.attributes))
                for tag, attrs in parser.attributes:
                    for prefix in ("data-lang-", "data-alt-", "data-aria-", "data-content-", "data-placeholder-"):
                        if prefix + "en" in attrs:
                            self.assertIn(prefix + "ru", attrs, f"{tag}: {prefix}")
                        if prefix + "ru" in attrs:
                            self.assertIn(prefix + "en", attrs, f"{tag}: {prefix}")
                for image in parser.images:
                    self.assertIn("alt", image)
                    self.assertIn("data-alt-en", image)
                    self.assertIn("data-alt-ru", image)
                self.assertEqual(len(parser.ids), len(set(parser.ids)), "duplicate IDs")
                self.assertEqual(sum(tag == "h1" for tag, _ in parser.attributes), 1, "exactly one main heading")
                self.assertTrue(any(tag == "main" and attrs.get("id") == "main-content" for tag, attrs in parser.attributes))
                names = {name for _, attrs in parser.attributes for name in attrs}
                self.assertIn("data-title-ru", names)
                self.assertIn("data-description-ru", names)

    def test_local_links_and_assets_resolve(self):
        for relative in PUBLIC_PAGES:
            with self.subTest(page=relative):
                path = ROOT / relative
                self.assertTrue(path.is_file(), relative)
                parser = parse_page(path)
                for tag, attribute, reference in parser.references:
                    parsed = urlsplit(reference)
                    if parsed.scheme or reference.startswith(("//", "mailto:", "tel:", "#", "data:")):
                        continue
                    target = path.parent / unquote(parsed.path)
                    self.assertTrue(target.exists(), f"{tag} {attribute}={reference}")

    def test_home_preserves_required_existing_content(self):
        text = (ROOT / "index.html").read_text(encoding="utf-8")
        for content in (
            "Alfa-Bank",
            "Technocode",
            "Key Achievements",
            "Technical Stack",
            "Education",
            "Certifications",
            "Languages",
            "resume_en.pdf",
            "resume_ru.pdf",
            "dvpotekhin@gmail.com",
            "https://t.me/dmpotekhin",
            "https://github.com/dmpotekhin",
            "books.html",
            "travel.html",
        ):
            self.assertIn(content, text)

    def test_books_and_travel_preserve_script_order_and_reduced_motion(self):
        books = (ROOT / "books.html").read_text(encoding="utf-8")
        book_scripts = ["js/books-data.js", "js/notes-data.js", "js/books.js", "js/main.js?v=20261207"]
        self.assertEqual([books.index(src) for src in book_scripts], sorted(books.index(src) for src in book_scripts))
        travel = (ROOT / "travel.html").read_text(encoding="utf-8")
        travel_scripts = ["js/main.js?v=20261207", "js/travel-data.js", "js/travel-media.js", "js/travel.js", "js/travel-globe.js"]
        self.assertEqual([travel.index(src) for src in travel_scripts], sorted(travel.index(src) for src in travel_scripts))
        globe = (ROOT / "js" / "travel-globe.js").read_text(encoding="utf-8")
        flat_map = (ROOT / "js" / "travel.js").read_text(encoding="utf-8")
        self.assertIn("controls.autoRotate = !reducedMotion", globe)
        self.assertIn("prefers-reduced-motion: reduce", globe)
        self.assertIn("function motionDuration", flat_map)

    def test_declared_text_color_pairs_meet_wcag_aa(self):
        pairs = (
            ("#e6edf7", "#070b14"),
            ("#a4b1c3", "#070b14"),
            ("#a4b1c3", "#0d1422"),
            ("#5de2c2", "#070b14"),
            ("#b3a1ff", "#070b14"),
            ("#07130f", "#5de2c2"),
            ("#101827", "#f4f7fb"),
            ("#4d5d70", "#f4f7fb"),
            ("#4d5d70", "#ffffff"),
            ("#087f6b", "#f4f7fb"),
            ("#6550bd", "#f4f7fb"),
            ("#ffffff", "#087f6b"),
            ("#ffffff", "#05584c"),
        )
        for foreground, background in pairs:
            with self.subTest(foreground=foreground, background=background):
                self.assertGreaterEqual(contrast_ratio(foreground, background), 4.5)

    def test_no_unfinished_article_links_are_published(self):
        path = ROOT / "notes" / "index.html"
        self.assertTrue(path.is_file())
        parser = parse_page(path)
        article_links = [
            attrs["href"]
            for tag, attrs in parser.attributes
            if tag == "a" and attrs.get("href", "").endswith(".html")
            and "notes/" in attrs["href"] and attrs["href"] != "index.html"
        ]
        self.assertEqual(article_links, [])


def contrast_ratio(foreground, background):
    def luminance(color):
        channels = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
        linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
        return sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))
    high, low = sorted((luminance(foreground), luminance(background)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def parse_page(path):
    parser = PageParser()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser


if __name__ == "__main__":
    unittest.main()
