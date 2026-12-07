#!/usr/bin/env python3
import argparse
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PUBLIC_ROOT_FILES = (
    "index.html",
    "ai-engineer.html",
    "books.html",
    "travel.html",
    "projects.html",
    "robots.txt",
    "sitemap.xml",
)
PUBLIC_DIRECTORIES = (
    "assets",
    "css",
    "data",
    "downloads",
    "images",
    "js",
    "notes",
    "photos",
    "projects",
)
BUILD_MARKER = ".portfolio-build"


def copy_public_sources(destination):
    for relative in PUBLIC_ROOT_FILES:
        source = ROOT / relative
        if source.is_file():
            target = destination / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    for relative in PUBLIC_DIRECTORIES:
        source = ROOT / relative
        if source.is_dir():
            shutil.copytree(
                source,
                destination / relative,
                ignore=shutil.ignore_patterns("__pycache__", "*.pyc"),
            )


def prepare_output(destination, mode):
    if destination == ROOT:
        raise ValueError("The repository root cannot be used as build output")
    if destination.is_symlink():
        raise ValueError("Build output cannot be a symlink")
    if destination.exists():
        if not destination.is_dir() or not (destination / BUILD_MARKER).is_file():
            raise ValueError("Refusing to replace an unrecognized output directory")
        shutil.rmtree(destination)
    destination.mkdir(parents=True)
    (destination / BUILD_MARKER).write_text(mode + "\n", encoding="utf-8")


def build_portfolio(mode="public", output_dir=None, preview_root=None):
    if mode not in {"public", "internal"}:
        raise ValueError("Build mode must be public or internal")
    destination = Path(output_dir) if output_dir else ROOT / "dist" / mode
    prepare_output(destination, mode)
    copy_public_sources(destination)
    if mode == "internal":
        preview = Path(preview_root) if preview_root else ROOT / "preview-content"
        if not preview.is_dir():
            prepare_output(destination, mode)
            raise FileNotFoundError("Internal preview content directory is required")
        for source in preview.rglob("*"):
            if source.is_file():
                target = destination / source.relative_to(preview)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, target)
    return destination


def parse_args():
    parser = argparse.ArgumentParser(description="Build the allowlisted portfolio artifact")
    parser.add_argument("--mode", choices=("public", "internal"))
    parser.add_argument("--internal", action="store_true")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--preview-root", type=Path)
    args = parser.parse_args()
    if args.internal and args.mode == "public":
        parser.error("--internal conflicts with --mode public")
    args.resolved_mode = "internal" if args.internal or args.mode == "internal" else "public"
    return args


def main():
    args = parse_args()
    output = build_portfolio(args.resolved_mode, args.output, args.preview_root)
    print(f"Built {args.resolved_mode} artifact: {output}")


if __name__ == "__main__":
    main()
