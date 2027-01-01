#!/usr/bin/env python3
"""
Pack rendered 4K slides into a 16:9 PowerPoint for classroom playback.
  python3 -I engine/pptx_pack.py <build_dir> [--notes deck.json]

Each slide = one full-bleed 3840×2160 PNG (pixel-perfect Bengali on any PC, no font install needed).
Speaker notes carry the slide's text (answers, sources) when --notes is given.
NOTE: this file is for PRESENTING. The editable master is deck.json (+ engine) — edit that and rebuild.
A natively-editable PPTX exporter (real text boxes) is a planned phase-2 tool (see SKILLS/INSTALL_PLAN.md).
"""
import sys, json, re, pathlib
from pptx import Presentation
from pptx.util import Emu

def main(a):
    build = pathlib.Path(a[0]).resolve()
    pngs = sorted((build / "4K_PNG").glob("*_slide_*.png"))
    if not pngs: sys.exit("no PNGs in " + str(build / "4K_PNG"))
    deck = json.loads(pathlib.Path(a[a.index("--notes") + 1]).read_text()) if "--notes" in a else None
    prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)   # 13.333 × 7.5 in (16:9)
    blank = prs.slide_layouts[6]
    for i, p in enumerate(pngs):
        s = prs.slides.add_slide(blank)
        s.shapes.add_picture(str(p), 0, 0, prs.slide_width, prs.slide_height)
        if deck and i < len(deck["slides"]):
            sl = deck["slides"][i]
            txt = json.dumps({k: v for k, v in sl.items() if k not in ("layout",)}, ensure_ascii=False, indent=1)
            s.notes_slide.notes_text_frame.text = re.sub(r"[*_!+]{2}", "", txt)[:5000]
    name = re.sub(r"_slide_\d+\.png$", "", pngs[0].name)
    out = build / f"{name}.pptx"; prs.save(out); print(out)

if __name__ == "__main__":
    main(sys.argv[1:])
