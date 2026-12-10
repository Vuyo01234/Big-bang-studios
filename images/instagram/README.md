# Instagram media drop folder

Put the post media here, then rebuild the manifest:

```powershell
node tools/build-content.mjs
```

## File naming

```
YYYY-MM-DD_short-slug.jpg
```

Examples:

- `2026-10-14_chrome-type-study.jpg`
- `2026-10-02_takumi-lab-reel.mp4`

The date prefix is used for sorting (newest first). Anything after it becomes
the post ID and the default title.

Supported extensions: `.jpg` `.jpeg` `.png` `.webp` `.avif` `.gif` `.mp4` `.webm` `.mov`

## Captions and metadata

Create a sidecar file in `content/captions/` with the **same base name** as the media:

```
content/captions/2026-10-14_chrome-type-study.md
```

Sidecar format:

```
title: Chrome Type Study
client: Internal
category: brand
date: 2026-10-14
permalink: https://www.instagram.com/p/XXXXXXXXXXX/
---
First line of the caption.
Remaining lines become the post body.
```

Everything above `---` is optional metadata. Everything below is the caption.

### Categories

`category` must be one of: `portrait`, `event`, `brand`, `interactive`.

### Promoting a post into the Selected Work grid

Add `portfolio: true` to the sidecar. Extra metadata controls the case-study card
and its modal:

```
title: Chrome Type Study
category: brand
date: 2026-10-14
portfolio: true
project-title: Chrome Type Study
project-client: Client Name
project-award: Award Name
project-year: 2026
project-description: One line that appears on the card.
project-overview: The brief and overview paragraph.
project-challenge: Optional challenge paragraph.
project-solution: Optional solution paragraph.
project-disciplines: Art Direction, Photography, Retouching
gradient: 3
---
Caption text.
```

Flags that matter:

- `portrait`, `event`, `brand`, `interactive` drive the filter tabs.
- Only posts with `portfolio: true` appear in the work grid.
- If no post is flagged, `content/projects.json` is left untouched.

Media without a sidecar still appears in the feed, but never in the work grid.
