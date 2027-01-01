# Brand Guidelines — v1.0 (from reference deck "SSC Biology অধ্যায় ২ — জীবকোষ ও টিস্যু", 123 slides)

## Identity in one line
Deep near-black green canvas · one luminous brand green · four soft accents (mint, teal, pink, yellow) · rounded
cards with thick coloured outlines · bold Bengali headings · logos top-right on every slide.

## Logos (PROTECTED: see `engine/brand.json`)
| Key | Brand | File | Source status |
|---|---|---|---|
| `future_school` | ACS Future School | `BRAND_ASSETS/Future_School/ACS_Future_School_logo_300x370.png` | extracted from reference PDF |
| `dmc` | DMC Dreamers | `BRAND_ASSETS/DMC_Dreamers/DMC_Dreamers_logo_500x544.png` | extracted from reference PDF |
| `acs` | ACS (white wordmark + blue arrow) | `BRAND_ASSETS/ACS/ACS_logo_white_700x287.png` | extracted from reference PDF |
| `mega_prep` | Mega Prep | `BRAND_ASSETS/Mega_Prep/` | **not supplied yet** |

- The files are the exact embedded images from the reference PDF, with their original alpha masks: unaltered, but
  only as large as the PDF carried. **Replace with the original master files** (SVG / large transparent PNG) when supplied;
  keep the same keys in `brand.json`.
- Placement: content slides → top-right, right edge 64 px from slide edge, top 34 px; order Future School · (Mega Prep) · DMC · ACS;
  gap 22 px; height-locked (FS 70, DMC 66, ACS 50 px @1920). Cover → top-left large bar; end slide → centred large bar.
- Clear space ≥ 22 px all round; nothing may overlap the bar (QC `logo-collision`).
- Logos are drawn on dark green only. The ACS wordmark is white: never place it on a light background.
- QC enforces: required logos present, loaded, aspect ratio within 1 % of original (no stretching).

## Presenter
Portrait `BRAND_ASSETS/Presenter/Dr_Tofael_Ahmed_portrait_1400.png` (circle crop on cover only), name card:
"Dr. Tofael Ahmed" / "DMC • জাতীয় মেধায় ৫ম".

## Voice on slides
Short teacher-voice Bengali headings ("নিজে আগে উত্তর দাও", "চিত্রে দেখি"); keywords highlighted, not whole sentences;
exam cues labelled (খ-প্রশ্ন, MCQ ফাঁদ, CQ চাবি).
