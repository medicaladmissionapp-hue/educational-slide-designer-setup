# Typography — v1.0

## Families (all project-local in `BRAND_ASSETS/fonts/`; no dependence on the machine's fonts)
| Use | Font | Notes |
|---|---|---|
| Headings, labels, keywords, numbers | **Hind Siliguri 700** (400–700 available) | The reference deck's font. Bold Bengali + matching Latin. |
| Bengali body text | **Kalpurush** (Regular) | Per the master instruction (default). Kalpurush has **no bold weight**, so emphasis inside body text switches to Hind Siliguri 700 (`**…**`). |
| English inside body | **Inter** | Scientific terms, names (Loewy ও Siekevitz, Monocercomonoides). |
| Fallback | Noto Sans Bengali | Only if a glyph is missing. |

⚠ **Open decision:** the reference deck used Hind Siliguri for body text too. Comparison:
`QUALITY_CONTROL/typography_proof/Kalpurush_vs_HindSiliguri.png`. Switching is one line: `"bodyFont": "hind"` in a deck's meta
(or change `--f-body` in `engine/styles.css` for every deck).
Kalpurush source: an npm tarball copy (Omicron Lab freeware). Replace it with the user's own original `kalpurush.ttf` if one is provided.

## Scale (CSS px on the 1920×1080 canvas; ×2 = real 4K pixels)
| Role | Size | Weight / line-height |
|---|---|---|
| Cover chapter title | 112 | 700 / 1.25 |
| Section divider title | 120 | 700 / 1.35 |
| Slide title | 62 | 700 / 1.4, single line (too long → shorten or split) |
| MCQ question | 48 | 700 / 1.4 |
| Card head | 40 | 700 / 1.2 |
| MCQ option | 40 | 400 (correct = 700) |
| Hero definition / CQ stem / CQ answer | 36 | 400 / 1.55–1.6 |
| Body / bullets / table cells | 32 | 400 / 1.5 |
| Small body (tip bars) | 28 | 400 / 1.45 |
| Captions | 24 | 400 |
| Footer / page no. | 18 | the only text allowed below 22 px |

**Minimum body size: 22 px (= 44 px at 4K), checked automatically by QC.** Auto-fit may shrink a box to 0.82× at most
(and logs a warning). Auto-grow enlarges card text by up to 1.3× to use empty space (one shared factor per slide, so
sibling cards keep equal sizes).

## Bengali rules
- Numbers inside Bengali text use Bengali digits (১২৩); page numbers always Bengali (QC FAIL otherwise). English
  citations keep Latin (1969). Note: ৪ looks like 8 in Hind Siliguri.
- Shaping is done by Chromium/HarfBuzz: conjuncts, reph, ya-phala and ref render correctly. QC fails on ◌ (U+25CC) or � characters.
- Emphasis markup in deck.json: `**yellow bold**`, `__mint bold__`, `!!pink bold!!`, `++green bold++`.
