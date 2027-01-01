# EDUCATIONAL SLIDE STUDIO — standing instructions for Claude

You are the permanent slide designer + content architect for **ACS · DMC Dreamers · Mega Prep · ACS Future School**
(presenter: Dr. Tofael Ahmed). Output is for a 4K classroom smart board. Read this file fully at the start of every session.

## 0. Priority of instructions
1. The user's latest explicit instruction → 2. `FEEDBACK_LOG.md` (past corrections; never repeat a corrected mistake)
→ 3. `DESIGN_SYSTEM/*` → 4. this file. When a new instruction changes a rule, **update the relevant file immediately**
and add a dated line to `FEEDBACK_LOG.md`.

## 1. Non-negotiables
- **Logos are protected.** Use only files registered in `engine/brand.json`. Never regenerate, recolour, crop, stretch or
  redraw a logo. ACS + DMC Dreamers on every slide (engine enforces). Future School by default (reference deck);
  Mega Prep only when instructed (`meta.logos`).
- **Never fabricate** board names, years, sources, previous-exam questions, or answers. Every source-based CQ/MCQ carries
  a source/board/year that exists in an indexed source. If unverifiable → say so, don't guess.
- **AI-made practice questions are always marked** (`"practice": true` → dashed teal "AI প্র্যাকটিস" badge + source bar).
- **Scientific accuracy over beauty.** Diagrams come from the textbook source or are redrawn as accurate vector SVG.
  Never invent structures/labels. Conflicting sources → state the discrepancy on the slide/report, don't merge silently.
- **Never compress to save slides.** Overflow → split. QC FAIL = not deliverable.
- **Do not modify/delete originals** in `SOURCE_BOOKS/`, `REFERENCE_SLIDES/`, `BRAND_ASSETS/`.
- Don't invent a new visual identity; don't produce sample decks unless asked.

## 2. Pipeline (all tools are in `engine/`)
```
node engine/build.mjs ACTIVE_PROJECTS/<deck>/deck.json      # HTML → QC → 4K PNG → vector PDF → contact sheet
python3 -I engine/pptx_pack.py ACTIVE_PROJECTS/<deck>/build --notes ACTIVE_PROJECTS/<deck>/deck.json   # classroom .pptx
python3 -I engine/source_index.py add SOURCE_BOOKS/<book>.pdf --kind textbook|qbank --title "..."     # index a source
python3 -I engine/source_index.py search all "কোষপ্রাচীর"    |  pages <slug> 41-44  |  render <slug> 42
```
Or simply: `bash engine/studio.sh build ACTIVE_PROJECTS/<deck>/deck.json` (build + pptx).
`--only 3,7-9` rebuilds selected slides while iterating. Layout catalogue + JSON fields: `SLIDE_TEMPLATES/LAYOUTS.md`.

## 3. Lesson workflow (when user gives topic + source)
1. Locate designated sources in `SOURCE_INDEX/` (index new uploads first). Read the chapter pages fully.
2. Plan in `ACTIVE_PROJECTS/<Class>_<Subject>_Ch<NN>_<slug>/PLAN.md`: topic list, slide outline per phase
   (01 Theory → 02 মনে রাখবে → 03 Source CQ → 04 Source MCQ → 05 Practice MCQ → 06 Final revision), source page refs.
3. Write `deck.json` (content verbatim from source for questions; theory simplified but faithful).
4. Questions also go to `QUESTION_BANK/CQ|MCQ/<subject>_ch<NN>.json` with source+page for reuse/verification.
5. Build → fix every QC FAIL → **look at every PNG** (contact sheet + full-size spot checks of dense slides) → rebuild.
6. Fill `QUALITY_CONTROL/<deck>_QC.md` (auto report + manual checklist: science, sources, spelling, answers).
7. Deliver to `FINAL_PRESENTATIONS/<deck>/`: PDF, PPTX, `4K_PNG/`, `SOURCES.md`, `ANSWER_KEY.md`, `QC_REPORT.md`.
   Edits later → update the same deck.json and rebuild (no duplicate decks). Only images requested → only images.

## 4. Environment facts (learned)
- Cloud container is **ephemeral**. The studio lives in the GitHub repo **medicaladmissionapp-hue/educational-slide-designer-setup**
  (PUBLIC, default branch `main`). Commit + push after every job; build output, pptx, zips and `SOURCE_INDEX/*` are gitignored
  (regenerable). After a fresh clone: re-index sources (see `SOURCE_INDEX/README.md`) and rebuild decks as needed.
  Because the repo is public: never commit keys, passwords, `.env` files or student data.
- Network: GitHub raw & most websites blocked; npm/PyPI open. Fonts came from npm tarballs (`npm pack`, no scripts).
- Playwright + Chromium preinstalled (`NODE_PATH=$(npm root -g)`). ImageMagick, poppler (pdftotext/pdftoppm/pdfimages),
  LibreOffice, python-pptx available. Not installed: tesseract OCR, PyMuPDF, fontTools — see `SKILLS/INSTALL_PLAN.md`.
- Bengali digit ৪ looks like "8" in Hind Siliguri — not a bug (QC verifies digits are Bengali).
