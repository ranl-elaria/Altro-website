# Altro design system: "One day in the business"

> Written 2026-12-30 from the homepage as built. It replaces an earlier file that described another company's site. Scope: the homepage (`/`, `/he`). The legal pages and the admin still use the older dark styles in `src/index.css`.

## The idea

The page is one working day in a small business: a shop, an office and a warehouse on one island. In the morning people carry papers between the buildings. By noon a track carries the parcels. In the evening people leave, and at 02:05 an order still goes through. Scrolling moves the clock. The scene explains what Altro does, so it leads and the interface stays quiet.

## Colour

| Token | Value | Use |
|---|---|---|
| `--sky` | set by the scene | Page background during the story |
| `--ink` | `#1d2a2c` | Text and primary buttons |
| `--paper` | `#fbf6ef` | The sheet after the story, the contact form |
| `--sand` | `#f2e4d3` | Process cards, image placeholders |
| `--teal-brand` | `#3c6e71` | Logo mark, button hover (from the brandbook) |
| `--teal-ink` | `#2d5659` | Small teal text on paper or sand |

Skies: 07:40 `#f2dcc8`, 09:15 `#f3e6cf`, 12:30 `#cfe3e0`, 18:30 `#eeb08c`, 02:05 `#13242f`. They live in `STOPS` in `src/lib/day-scene.js`, and in `home.css` for browsers without WebGL. Text is ink on every sky except the night, where it is white. Orange belongs to the scene only (awning, warehouse roof, parcels); never use it for interface.

## Type

- **Fredoka** 500/600: headings, clock, names, FAQ questions. Tracking -0.015em, line height 1.08.
- **Assistant** 400/600/700: everything else, 19px on wide screens, 18px in the story on phones.
- Both cover Hebrew and Latin. No text above headings, no gradient text, no all caps.

## Shape and spacing

- Radius grows with size: buttons 15-18, cards and images 26, form 28, photo 40, the paper sheet 56 (36 on phones).
- No borders and no shadows on content. Hairlines only between FAQ questions. Shadows only on what floats: the form and the cookie notice.
- `--gutter` is `clamp(20px, 6vw, 96px)`. Sections are 88 to 170px apart.

## Layout

- Wide screens: text on the reading side, island on the other. Hebrew and English mirror each other.
- Under 820px: island on top, text at the bottom. Text fades before it climbs over the island, but never while it is at rest.
- Breakpoints: 1100, 960 (menu button), 819, 380.

## Motion

- Only the scene moves by itself. Interface motion is `transform` and colour, 0.25 to 0.5s, `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- No scroll hijacking: native scrolling drives the clock.
- `prefers-reduced-motion`: each section shows one settled hour, nothing walks or slides.
- Without WebGL: the poster picture in the hero, and a plain sky per hour.

## The scene and its poster

`day-poster.webp` is the first frame, shown until the canvas draws. Its position in `home.css` (`--u`, `top`, `left`) uses the camera numbers in `day-scene.js`. Change both together, and take the poster again if the first scene changes.

## Accessibility

WCAG AA. Touch targets are at least 44px. The canvas is decorative and hidden from screen readers, so the story must also read as plain text.
