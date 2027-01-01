---
name: edu-slide-studio
description: Build branded 4K Bengali educational slide decks (ACS / DMC Dreamers / Mega Prep / ACS Future School) from a topic + source books — theory, মনে রাখবে, source CQ/MCQ, AI practice MCQ, revision — with automated QC. Use whenever the user gives a chapter/topic/source to turn into slides, or asks to edit an existing deck.
---

# Educational slide production

Read `CLAUDE.md`, `FEEDBACK_LOG.md` and `DESIGN_SYSTEM/*` first (short). Layout fields: `SLIDE_TEMPLATES/LAYOUTS.md`.

## Steps
1. **Sources**: `python3 -I engine/source_index.py list`. Index any new upload in `SOURCE_BOOKS/` (`add … --kind textbook|qbank`).
   Check the quality verdict: `scanned` / `legacy-encoding` pages → render them (`render <slug> <page>`) and read them visually
   (or OCR once installed). Read the whole assigned chapter (`pages <slug> a-b`), not only search hits.
2. **Plan** → `ACTIVE_PROJECTS/<Class>_<Subj>_Ch<NN>_<slug>/PLAN.md`: topics in textbook order; for each topic, theory slides →
   মনে রাখবে (only where it earns its place) → source CQ (verbatim, with board+year) → source MCQ (verbatim, with
   answer verified) → AI practice MCQ (marked `practice`) → final revision (if requested). Record source page per slide.
3. **Write deck.json**. Prefer variety: concept / figure_side / table / flow for theory. Split, never cram.
   Diagrams: crop the textbook figure (`render` at 300 dpi + ImageMagick crop) into `SCIENTIFIC_DIAGRAMS/<subject>/`
   with a caption citing the figure number, or redraw as accurate SVG. Never invent labels.
4. **Question bank**: append each CQ/MCQ to `QUESTION_BANK/{CQ,MCQ}/<subject>_ch<NN>.json`:
   `{id, type, source_slug, page, board, year, stem/question, parts/options, answer, verified_by: "source p.N" | "reasoning", ai_generated}`.
   An answer that cannot be verified from a source gets flagged in ANSWER_KEY.md, never silently given.
5. **Build**: `bash engine/studio.sh build ACTIVE_PROJECTS/<deck>/deck.json` (iterate with `--only`).
6. **QC**: zero FAILs. Then Read the contact sheet and spot-check dense slides at full size (crop the PNG). Check science,
   spelling, যুক্তাক্ষর, answer keys, source labels. Write `QUALITY_CONTROL/<deck>_QC.md`.
7. **Deliver** to `FINAL_PRESENTATIONS/<deck>/` (PDF, PPTX, 4K_PNG/, SOURCES.md, ANSWER_KEY.md, QC_REPORT.md), send the
   contact sheet + PDF to the user, and commit/push if a repo is connected.
8. **Feedback** → update DESIGN_SYSTEM / CLAUDE.md and log it in `FEEDBACK_LOG.md` the same turn.
