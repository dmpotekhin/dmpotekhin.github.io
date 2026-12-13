# AICC Portfolio — Baseline

## Git state before changes

- Branch: `master`
- HEAD: `166524e782330e7b800600aafb4bc33d3af65eea`
- Staged changes: none
- Tracked modifications: none
- Pre-existing untracked paths: `.planning/`, `PROJECT_SHOWCASE_GUIDE.md`, `artifacts/`, `dist/`, `docs/`, `preview-content/`
- Stashes: none

No private AICC repository was accessed. Architecture inputs are the verified statements supplied in the mission.

## Existing implementation

- Static HTML/CSS/vanilla JavaScript website.
- Existing token system in `css/styles.css`, with light/dark variables and responsive spacing.
- `js/main.js` persists language/theme in localStorage; Russian is the default language and dark is the default theme.
- `projects.html` renders six records from `js/projects-data.js` through `js/projects.js`.
- `js/carousels-manifest.js` already defines `ai-command-center` with nine slides and the required base path.
- Existing carousel uses one image, previous/next buttons, dots, arrow keys, and touch gestures. Other carousels use portrait 4:5 framing.
- `ai-engineer.html` contains journey, engineering domains, principles, AI-assisted development, and featured-project sections.

## Existing AICC state

- AICC is already featured and marked `Private · in progress`.
- Eighteen WebP files already exist but are untracked and contain portrait 1200×1500 conceptual slides, not the requested architecture diagrams.
- No editable AICC SVG sources exist.
- Existing AICC copy predates the supplied microservices evidence and needs a focused update.

To avoid losing that existing untracked work, byte-for-byte copies are preserved in `docs/aicc-portfolio-baseline/original-webp/` before replacement. No original asset is deleted.

## Available validation/rendering tools

- Python 3 and Pillow 12.1.1 are available.
- Google Chrome and Firefox are installed.
- Node.js, rsvg-convert, ImageMagick, Inkscape, cwebp, CairoSVG, Playwright, and Selenium are not installed in the active environment.
- SVG will be rendered at 1920×1080 by Chrome and converted to WebP by Pillow; XML and raster dimensions will be checked separately.
