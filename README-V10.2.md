# V10.2 — index alignment and publication arrow hotfix

Apply to the complete V10.1 installation. From the repository root run:

    unzip -o ~/Downloads/Portfolio_V10.2_update.zip -d .

Do not replace directories in Finder. Existing assets and other pages are required.

Changes: remove the old INDEX-only scroll translation and extra artificial scroll range. When all rows fit, the index is one screen; when they do not, the complete table scrolls together. Preserve row heights, column widths, sorting and cursor-preview logic. Publication arrows are mirrored SVG shapes (28 × 24 CSS px, #00FF15), visually reconstructed from the supplied Figma screenshot, independent of font rendering. No changes to scan dimensions, gallery scaling, page-turn logic or media.

QA: inline Chromium tests at 1440×900, 1920×1080, 1440×310, 390×844, 1280×200: all eight index rows remain aligned; scroll range is zero when content fits, 91px at 1280×200. Sorting and hover highlighting, arrow visibility, next/previous and wraparound source selection tested without JS exceptions. Local navigation is blocked in this environment; tests inline the actual CSS/JS and a reduced original first scan, without loading remote fonts or subsequent scans. Live deployment and exact pixel-level Figma matching not verified.
