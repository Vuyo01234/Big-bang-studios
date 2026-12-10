# Placeholder media (replace with your own)

This folder is a convenient place to put your real images/videos. Most sections still use **stock placeholder URLs** so content is visible immediately.

## Real content already in place

- `Portrait Series 01` (`portrait-01`) now uses the portfolio shoot:
  - originals: `../portfolio shoot/IMG_1080.JPG` … `IMG_1172.JPG`
  - web versions: `../portfolio/portrait-series-01/01.jpg` … `09.jpg`
  - card cover: `../portfolio/portrait-series-01/thumb.jpg`
- The project modal renders `images` from `content/projects.json` as a slideshow
  (prev/next, dots, arrow keys, swipe). Any project with 2+ `images` gets one.
- `Soul'd Skool Sessions` (`event-01`) uses the event shoot:
  - originals: `../soul'd skool sessions/IMG_0514.jpg` … `IMG_0901.jpg` (70 frames)
  - web versions: `../portfolio/event-coverage-01/` (all 70 exported, same filenames)
  - the case study currently shows a 15-frame edit; add or swap frames by editing the
    `images` array in `content/projects.json` (any of the 70 files work as-is)
  - card cover: `../portfolio/event-coverage-01/thumb.jpg` (4:5 crop)
  - galleries over 20 frames hide the dots and rely on the arrows + counter
  - each slide sets its own frame shape, so portrait and landscape frames both fit
- `i'skorobho Pop-Up` (`brand-01`) uses the pop-up shop shoot:
  - originals: `../i'skorobho clothing/IMG_0040.jpg` … `IMG_0440.jpg` (15 frames)
  - web versions: `../portfolio/iskorobho-popup/` (max 1200px, ~170 KB each)
  - card cover: `../portfolio/iskorobho-popup/thumb.jpg` (4:5 crop)
- `Nokubonga's Vlog` (`interactive-01`) is video-led:
  - original: `../Vlogs/nokubonga's Official vlog introduction.mp4`
  - web version: `../portfolio/nokubonga-vlog/nokubonga-vlog-intro.mp4` (remuxed with faststart)
  - `poster.jpg` (video poster) and `thumb.jpg` (16:11 card cover)
  - planning boards: originals `../Vlogs/01.jpg` … `07.jpg` → `planning-01.jpg` … `planning-07.jpg`,
    exported in numeric order; the `planning` array in `content/projects.json` keeps that order
  - the video renders on its own (no image fallback below it); the boards sit behind the
    `SEE PLANNING PHASE` button and are only loaded when it is opened

## Selected Work (portfolio)
- Source: `content/projects.json`
- For each project, replace:
  - `image`: URL or local path to your image (e.g. `images/placeholders/portrait-01.jpg`)
  - `visualText`, `title`, `description`, `overview`, `disciplines`, `category`, etc. with your real copy
- Optional: add a `video` field (plus `poster`) for video-led case studies, and a `planning`
  array for boards shown behind a toggle button. See `interactive-01` in `content/projects.json`.

## Instagram / Live Feed
- Source: `content/instagram.json`
- For each post, replace:
  - `src`: image/video URL or local path (e.g. `images/instagram/my-post.jpg`)
  - `poster`: (videos) thumbnail image path
  - `alt`, `caption`, `title`, `date`, `category`, `permalink`
- Local feed assets are typically stored in `images/instagram/` (see `tools/build-content.mjs`).

## Hero / other sections
- Hero currently uses the SVG orbit mark (no photo/video). To add a hero background image or reel, place the asset here (e.g. `hero.jpg`, `hero.mp4`) and update `index.html` + `style.css` accordingly.

## Tips
- Prefer optimized images (JPEG/WebP) and compressed MP4/WebM for video.
- Keep filenames simple and update the JSON paths to match exactly.
- After replacing local files, refresh the browser (manifests are fetched with cache-busting in `script.js`).
