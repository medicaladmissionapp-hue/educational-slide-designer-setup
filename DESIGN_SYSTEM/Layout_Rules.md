# Layout Rules — v1.0

## Canvas & grid
- 16:9, designed at 1920×1080 CSS px, rendered at deviceScaleFactor 2 → **3840×2160 PNG** (text and shapes are vector,
  rasterised directly at 4K, never upscaled). The PDF is fully vector, with embedded fonts.
- Margins: 64 px left/right. Tag pill top 40 px. Title top 104 px (one line, ends ≥ 560 px from the right so it clears the logos).
  Content box: y 224 → 1000 px. Footer baseline ≈ 1054 px.
- Gaps: 28 px between cards; 14–22 px between rows.
- Radii: cards 28, hero 36, rows 16–22, pills fully round. Borders 4 px (correct answer 5 px white).

## Fixed chrome on every content slide
Tag pill (topic / phase, coloured) · Title · Logo bar top-right · Footer "অধ্যায় N • টপিক • Dr. Tofael Ahmed • ACS × DMC Dreamers" · Bengali page number bottom-right.

## Layout catalogue (fields: `SLIDE_TEMPLATES/LAYOUTS.md`)
cover · roadmap · divider · concept · figures · figure_side · table · flow · memory (মনে রাখবে) · cq_question ·
cq_answer · mcq (question / reveal / AI practice) · revision · end

## Composition rules
- One idea per slide. If QC reports overflow, or text would drop below body size → **split** into "(১/২)", "(২/২)".
- Vary layouts across consecutive slides (avoid three identical card slides in a row unless it's an MCQ sequence).
- Every element straight and aligned to the grid: no tilted banners, no decorative clutter, gradients only in backgrounds.
- MCQ sequence: question slide, then reveal slide (same layout; correct option turns solid green with a ✓, optional "কারণ" line).
- Textbook diagrams sit on white rounded panels with a caption that names the source figure (e.g. "চিত্র ২.০১ (পাঠ্যবই)").
  Diagrams upscaled more than 1.5× at 4K raise a QC warning → find a better scan or redraw as vector.

## Improvements over the reference (kept identity, fixed defects)
1. The background was a 1920×1080 raster → now pure CSS (sharp at any resolution).
2. One subtitle fell back to a different font (slide 3) → fonts are bundled and checked.
3. Cards left large empty areas (slides 4, 31) → text now grows to fill the card.
4. LibreOffice conversion → direct Chromium rendering: exact Bengali shaping and a vector PDF.
