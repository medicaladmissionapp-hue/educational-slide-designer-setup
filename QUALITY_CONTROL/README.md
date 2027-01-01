# Quality control system

## Automated (engine/build.mjs, every build → build/QC_REPORT.md + qc.json)
FAIL (blocks delivery): text overflow · element off-canvas · text colliding with logo bar · text < 22 px (footer < 18) ·
required logo missing / not loaded / distorted (>1 % aspect change) · PNG not 3840×2160 · Latin page number ·
broken Bengali shaping (◌ / �) · font not loaded.
WARN: auto-shrunk box · figure upscaled > 1.5× at 4K · logo source smaller than displayed size · Latin digits beside Bengali.

## Manual (Claude, every deck, before delivery)
1. Contact sheet review: rhythm, variety, alignment, colour consistency.
2. Full-size crops of every dense slide: যুক্তাক্ষর, spelling, clipping, label lines on diagrams.
3. Science check against the source pages (cite page in the deck's QC file).
4. Source/board/year check against SOURCE_INDEX; answer keys re-verified; AI questions marked.
Result goes in `QUALITY_CONTROL/<deck>_QC.md`.

`typography_proof/`: font decision material.
