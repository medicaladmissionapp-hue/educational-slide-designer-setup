# Colour Palette — v1.0
Sampled by pixel histogram from the reference deck rendered at native 3840×2160. Tokens live in `engine/styles.css`.

| Token | Hex | Role |
|---|---|---|
| `--ink-950` | `#070D09` | Base background of content slides |
| `--ink-900` | `#06200F` | Text on bright fills (pills, hero card, option letters); cover edges |
| `--surface` | `#0F2418` | Card / table-cell fill |
| `--surface-2` | `#143322` | MCQ option + CQ part rows |
| `--green` | `#39E75F` | **Primary brand green**: tags, hero definition card, borders, ক badge |
| `--green-ok` | `#22C55E` | Correct-answer fill (with 5 px white border + ✓) |
| `--mint` | `#9BE7B4` | Accent 2: খ / secondary cards |
| `--teal` | `#5FD3C6` | Accent 3: গ / third cards, "next class" pill, AI-practice marker |
| `--pink` | `#F7A1B8` | Questions: CQ stem border, MCQ question box, board tag, traps |
| `--yellow` | `#FFD54F` | Keywords, MCQ source bar, tips, মনে রাখবে, cover promise pill |
| `--text` | `#F2F7F3` | Body text on dark |
| `--muted` | `#A9C7B2` | Secondary text, captions |
| `--faint` | `#7E9C88` | Footer + page number |

## Backgrounds (pure CSS, resolution-independent: replaces the reference's 1920×1080 raster)
- **Content**: `#070D09` + green glow top-right (rgba(16,104,54,.62) → transparent) + faint glow bottom-left.
- **Hero** (cover, section divider, end): radial `#1D6E33` centre → `#051E0E` edges.

## Accent rotation
Lists and rows cycle **green → mint → teal → pink** (roadmap rows, ক-খ-গ-ঘ badges, MCQ options). Yellow is reserved for
emphasis (keywords, tips, memory items), not for rotation.

## Contrast (WCAG ratios, computed)
White on surface 16.3:1 · yellow on surface 11.6:1 · ink on green 10.5:1 · ink on teal 9.5:1 · ink on pink 8.8:1 ·
ink on correct-green 7.5:1 · muted on base 10.7:1 · body text on option rows 12.7:1. All exceed AAA (7:1).
Footer `#7E9C88` on base is 6.5:1 (AA). It is acceptable for non-essential footer text only.
