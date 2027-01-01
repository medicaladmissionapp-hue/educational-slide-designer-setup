# Source index (generated, not committed)
Each indexed PDF gets a folder here (per-page text + index.json). It is rebuilt from the originals in
`SOURCE_BOOKS/` / `REFERENCE_SLIDES/` and is not stored in git. After a fresh clone, re-index, e.g.:

    python3 -I engine/source_index.py add REFERENCE_SLIDES/SSC_Bio_Ch02_Jibkosh_o_Tissue/reference_deck_123slides.pdf --slug REF_SSC_Bio_Ch02_deck --kind notes --title "Reference deck: SSC Biology Ch-2"
