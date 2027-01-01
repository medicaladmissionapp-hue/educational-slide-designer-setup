#!/usr/bin/env python3
"""
SOURCE LIBRARY INDEXER — read-only: never modifies the original source files.

  python3 -I engine/source_index.py add  SOURCE_BOOKS/<file>.pdf  [--slug NAME] [--kind textbook|qbank|notes] [--title "..."]
  python3 -I engine/source_index.py list
  python3 -I engine/source_index.py search <slug|all> "কোষপ্রাচীর" [--context 1]
  python3 -I engine/source_index.py pages <slug> 41-44            # print normalised text of pages
  python3 -I engine/source_index.py render <slug> 42 [--dpi 200]   # page image for diagram inspection / OCR

For each PDF: per-page raw + normalised text, Bengali/ASCII ratios, an extraction-quality verdict
(unicode-ok / scanned-needs-OCR / legacy-encoding-needs-conversion), and question-pattern counts
(উদ্দীপক, CQ parts, MCQ option rows, board names) so CQ/MCQ pages can be located fast.
"""
import json, re, subprocess, sys, pathlib, datetime, unicodedata

STUDIO = pathlib.Path(__file__).resolve().parent.parent
INDEX = STUDIO / "SOURCE_INDEX"
BN = re.compile(r"[ঀ-৿]")
BOARDS = ["ঢাকা", "রাজশাহী", "কুমিল্লা", "যশোর", "চট্টগ্রাম", "বরিশাল", "সিলেট", "দিনাজপুর", "ময়মনসিংহ", "মাদ্রাসা",
          "ঢা.বো", "রা.বো", "কু.বো", "য.বো", "চ.বো", "ব.বো", "সি.বো", "দি.বো", "ম.বো", "সকল বোর্ড"]
# glyphs typical of Bijoy/SutonnyMJ legacy-encoded Bengali that extracts as Latin garbage
LEGACY = re.compile(r"[‡†©®¨ÿ¯Ö×©¯Ñ÷ˆ‰Š‹Œ\u0080-\u009F]")

def run(*a):
    return subprocess.run(a, capture_output=True, text=True, errors="replace").stdout

def normalise(t: str) -> str:
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"[ \t]+([া-ৌৗঁ-ঃ্])", r"\1", t)   # stray space before vowel sign / hasanta
    t = re.sub(r"(্)[ \t]+", r"\1", t)                                    # stray space after hasanta
    t = re.sub(r"[ \t]+([।,;:?!)])", r"\1", t)                                 # space before punctuation
    t = re.sub(r"য়", "য়", t).replace("ড়", "ড়").replace("ঢ়", "ঢ়")
    t = re.sub(r"[ \t]{2,}", "  ", t)
    return t

def page_stats(t):
    letters = [c for c in t if not c.isspace()]
    n = len(letters) or 1
    bn = sum(1 for c in letters if BN.match(c)); leg = len(LEGACY.findall(t))
    verdict = "unicode-ok"
    if len(letters) < 40: verdict = "image-only/scanned → OCR needed"
    elif bn / n < 0.15 and leg / n > 0.02: verdict = "legacy-encoding (Bijoy/SutonnyMJ) → convert or OCR"
    q = {"uddipok": t.count("উদ্দীপক"),
         "cq_parts": len(re.findall(r"(?m)^\s*\(?[কখগঘ][\.\)]\s", t)),
         "mcq_opts": len(re.findall(r"[কখগঘ][\.\)]\s*\S+.{0,40}?[কখগঘ][\.\)]", t)),
         "boards": sorted({b for b in BOARDS if b in t})}
    return {"chars": len(letters), "bn_ratio": round(bn / n, 3), "legacy_hits": leg, "verdict": verdict, "q": q}

def add(pdf, slug=None, kind="textbook", title=None):
    pdf = pathlib.Path(pdf).resolve()
    slug = slug or re.sub(r"[^\w\-]+", "_", pdf.stem).strip("_")
    d = INDEX / slug; (d / "pages").mkdir(parents=True, exist_ok=True)
    info = run("pdfinfo", str(pdf)); pages = int(re.search(r"Pages:\s+(\d+)", info).group(1))
    meta = {"slug": slug, "title": title or pdf.stem, "kind": kind, "file": str(pdf), "pages": pages,
            "indexed": datetime.datetime.now().isoformat(timespec="seconds"), "page_stats": []}
    for p in range(1, pages + 1):
        raw = run("pdftotext", "-f", str(p), "-l", str(p), "-layout", str(pdf), "-")
        (d / "pages" / f"p{p:04d}.raw.txt").write_text(raw)
        (d / "pages" / f"p{p:04d}.txt").write_text(normalise(raw))
        meta["page_stats"].append({"page": p, **page_stats(raw)})
    v = {}
    for s in meta["page_stats"]: v[s["verdict"]] = v.get(s["verdict"], 0) + 1
    meta["summary"] = {"verdicts": v,
                       "cq_pages": [s["page"] for s in meta["page_stats"] if s["q"]["uddipok"]],
                       "pages_with_board_refs": [s["page"] for s in meta["page_stats"] if s["q"]["boards"]]}
    (d / "index.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    print(f"Indexed {slug}: {pages} pages → {d}\n  quality: {v}\n  CQ (উদ্দীপক) pages: {meta['summary']['cq_pages'][:40]}")

def load(slug):
    return json.loads((INDEX / slug / "index.json").read_text())

def search(slug, query, context=1):
    slugs = [p.name for p in INDEX.iterdir() if (p / "index.json").exists()] if slug == "all" else [slug]
    qn = normalise(query).replace(" ", "")
    pat = re.compile(r"\s*".join(re.escape(c) for c in qn)); hits = 0   # whitespace-tolerant (PDF extraction splits words)
    for s in slugs:
        m = load(s)
        for st in m["page_stats"]:
            lines = (INDEX / s / "pages" / f"p{st['page']:04d}.txt").read_text().splitlines()
            for i, ln in enumerate(lines):
                if pat.search(ln):
                    hits += 1; ctx = " ⏎ ".join(x.strip() for x in lines[max(0, i - context): i + context + 1] if x.strip())
                    print(f"[{s} p.{st['page']}] {ctx[:300]}")
    print(f"— {hits} hit(s)")

def main(a):
    if not a or a[0] in ("-h", "--help"): print(__doc__); return
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    cmd = a[0]
    if cmd == "add": add(a[1], opt("--slug"), opt("--kind", "textbook"), opt("--title"))
    elif cmd == "list":
        for p in sorted(INDEX.iterdir()):
            if (p / "index.json").exists():
                m = load(p.name); print(f"{m['slug']:40s} {m['kind']:9s} {m['pages']:4d}p  {m['summary']['verdicts']}  — {m['title']}")
    elif cmd == "search": search(a[1], a[2], int(opt("--context", 1)))
    elif cmd == "pages":
        lo, _, hi = a[2].partition("-")
        for p in range(int(lo), int(hi or lo) + 1):
            print(f"\n===== {a[1]} p.{p} =====\n" + (INDEX / a[1] / "pages" / f"p{p:04d}.txt").read_text())
    elif cmd == "render":
        m = load(a[1]); out = INDEX / a[1] / "renders"; out.mkdir(exist_ok=True)
        p = a[2]; subprocess.run(["pdftoppm", "-r", opt("--dpi", "200"), "-f", p, "-l", p, "-png", m["file"], str(out / f"p{int(p):04d}")])
        print(next(out.glob(f"p{int(p):04d}*.png")))
    else: print(__doc__)

if __name__ == "__main__":
    main(sys.argv[1:])
