# Capability audit & installation plan (awaiting authorisation)

## Available now (verified 2026-12-09)
| Capability | Tool | Status |
|---|---|---|
| 4K rendering, Bengali shaping, vector PDF | Playwright 1.63 + Chromium (preinstalled) | ✅ in use |
| PDF text / page render / image extraction | poppler: pdftotext, pdftoppm, pdfimages, pdffonts | ✅ in use |
| Image processing, contact sheets | ImageMagick 6 | ✅ in use |
| PPTX writing | python-pptx 1.0.2 | ✅ in use (image-based classroom PPTX) |
| Office conversion | LibreOffice 24 | ✅ available |
| Fonts | Kalpurush, Hind Siliguri 400–700, Noto Sans Bengali (project-local), Inter (system) | ✅ |

## Missing: proposed installs (nothing installed yet; needs your OK)
| # | Install | Why | Risk |
|---|---|---|---|
| 1 | `apt: tesseract-ocr tesseract-ocr-ben` + `pip: pytesseract` | **OCR for scanned textbooks/question banks** (most NCTB scans and board-question PDFs) | Low: standard packages from the Ubuntu/PyPI mirrors |
| 2 | `pip: pymupdf` | Faster, more precise text+layout extraction and figure cropping by coordinates | Low |
| 3 | `pip: fonttools brotli` | Verify/subset fonts, inspect glyph coverage | Low |
| 4 | `npm (project-local): pptxgenjs` | Phase 2: **natively editable PPTX** (real text boxes) from the same deck.json | Low: pure JS, installed in the project folder |
| 5 | Bijoy→Unicode converter (small script written by me, no install) | Old SutonnyMJ-encoded PDFs extract as garbage Latin | None |

## Persistence
✅ Resolved 2027-01-01: the studio is stored in the public GitHub repo `medicaladmissionapp-hue/educational-slide-designer-setup`
(branch `main`). Build output is gitignored and rebuilt on demand.
