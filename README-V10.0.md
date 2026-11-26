# Portfolio V10.0 — viewport cover

Based on V9.9. Agreed desktop architecture: only upper header sticky; project title at the bottom of the initial viewport, then scrolls normally; Pylon-style cover for every standard project; fixed desktop typography. This intentionally changes V9.9's first-screen height and permits responsive cropping, not image distortion.

## Implementation
- Seven standard projects: native CSS Grid intro, height 100dvh minus 39px header (100vh fallback). Hero fills the remaining grid row; title is the last row. Header remains in flow and sticky. No JS global scale or pixel-coordinate layout for standard projects.
- Header: black 4px gutter + white 35px bar. Desktop title: minimum 37px (wrap if necessary); header/title 24px Geist Mono, description 12px/16px. Below 700px a smaller readable header and wrapped title are used, not a dedicated mobile Figma design.
- Hero images and videos: object-fit:cover. Shahed retains V9.9 overscan width 1742/1440, offset -278/1440 and vertical focal position 30.13%; other heroes centered. Cropping varies with viewport by design. Design video uses its existing original video/poster, not a replacement screenshot.
- Description follows title in normal flow with 27px top margin (14px compact). First documentation image follows description with 40px gap. Current documentation photos all use 100% width, natural aspect ratio, no crop, no artificial inter-image gaps. Width/height attributes reserve space before loading.
- IRL Glitch remains its own existing gallery layout (220px thumbnails) and is exempt from viewport intro/title requirement. Existing close links, Escape, video click sound toggles and IRL interactions retained. Project CSS/JS filenames retained, version query strings bumped to 10.0.
- Home page, project data, media and non-project code unchanged.

## Validation
Chromium geometry checks: seven standard projects and IRL on 1440x900, 1440x1024, 1920x1080, 1280x800, 2560x1080, 1440x310, 1440x150, 390x844 (64 total). For standard projects: full width hero, cover, top and bottom bar adjacency, title bottom equals viewport height, description below fold, fixed desktop font sizes, no horizontal overflow; all documentation photos full width and intrinsic ratio. Sticky header and scrolling title checked on Shahed and Design as Epistemic Instrument. For IRL: checked horizontal overflow and JS errors (existing gallery geometry retained). Node syntax check. Browser navigation blocked by environment, so tests used actual HTML/CSS/JS in standalone pages with resized original images and existing video posters. Google Fonts network unavailable; fallback monospace used in QA. Actual video playback, remote font rendering and published website not verified. No current Figma source file: exact visual match not certified; responsive cover is an intentional departure from fixed artboard geometry.

## Installation
Unzip the update archive and copy its projects directory into the existing repo, replacing matching files. Do not replace assets, index.html, home.js, home.css, or .git. Full archive is for a clean local copy. Test with Live Server, zoom 100%, refresh cache; then commit and push if satisfactory.
