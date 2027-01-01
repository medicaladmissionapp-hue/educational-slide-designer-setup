# educational-slide-designer-setup

Educational slide studio for **ACS · DMC Dreamers · Mega Prep · ACS Future School** (Dr. Tofael Ahmed):
branded, 4K (3840×2160) Bengali classroom decks with automated quality control.

- `CLAUDE.md`: standing instructions and pipeline (start here)
- `DESIGN_SYSTEM/`: brand, colour, typography and layout rules (v1.0, from the SSC Biology Ch-2 reference deck)
- `engine/`: renderer + QC (`build.mjs`), layouts, styles, logo registry, source indexer, PPTX packer
- `SLIDE_TEMPLATES/master_template/deck.json`: one slide of every layout; `SLIDE_TEMPLATES/LAYOUTS.md` documents the fields

Build a deck (needs Node + Playwright/Chromium, ImageMagick, poppler, python-pptx):

    bash engine/studio.sh build SLIDE_TEMPLATES/master_template/deck.json

Output (4K PNGs, vector PDF, PPTX, contact sheet, QC report) goes to the deck's `build/` folder, which is not committed.
Brand logos, the presenter photo and the reference deck in this repo belong to their owners.
