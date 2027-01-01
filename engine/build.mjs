#!/usr/bin/env node
// =============================================================================
// BUILD:  node engine/build.mjs <deck.json> [--out DIR] [--only 3,5-7] [--no-pdf] [--no-png]
// deck.json → deck.html (editable source render) → automated QC
//           → slide_NNN.png at true 3840×2160 (vector text rasterised at 4K, DSF 2)
//           → <name>.pdf (vector, one 16:9 page per slide) → contact sheet → QC report
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { wrapSlide, bn } from "./layouts.mjs";
import { createRequire } from "node:module";
// resolve Playwright locally, else from the global npm root (ESM ignores NODE_PATH)
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require("playwright"); }
  catch { return require(path.join(execFileSync("npm", ["root", "-g"]).toString().trim(), "playwright")); } })();

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const STUDIO = path.resolve(ENGINE, "..");
const BRAND = JSON.parse(fs.readFileSync(path.join(ENGINE, "brand.json"), "utf8"));

const args = process.argv.slice(2);
const deckPath = path.resolve(args.find((a) => !a.startsWith("--") && !/^\d/.test(a)) || "");
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (!fs.existsSync(deckPath)) { console.error("usage: node engine/build.mjs <deck.json> [--out DIR] [--only 1,3-5]"); process.exit(2); }

const deck = JSON.parse(fs.readFileSync(deckPath, "utf8"));
const deckDir = path.dirname(deckPath);
const name = deck.meta.fileName || path.basename(deckPath, ".json");
const outDir = path.resolve(opt("--out") || path.join(deckDir, "build"));
const pngDir = path.join(outDir, "4K_PNG");
fs.mkdirSync(pngDir, { recursive: true });

// ---- logos: required brands always on; deck may add (e.g. mega_prep / future_school) ----
const logos = [...new Set([...(deck.meta.logos || BRAND.defaultLogos)])];
for (const req of BRAND.requiredLogos) if (!logos.includes(req)) logos.push(req);
const assets = {};
for (const k of logos) {
  const f = BRAND.logos[k]?.file;
  if (!f || !fs.existsSync(path.join(STUDIO, f))) { console.error(`✗ Logo "${k}" missing: ${f || "(not registered in engine/brand.json)"}`); process.exit(3); }
  assets[k] = "file://" + path.join(STUDIO, f);
}
const ctx = { meta: { ...BRAND.defaultMeta, ...deck.meta }, logos, assets, deckDir, studio: STUDIO };

// ---- 1. HTML ----
const only = (() => { const o = opt("--only"); if (!o) return null; const s = new Set();
  for (const part of o.split(",")) { const [a, b] = part.split("-").map(Number); for (let i = a; i <= (b || a); i++) s.add(i); } return s; })();
const slidesHTML = deck.slides.map((s, i) => wrapSlide(s, i, ctx)).filter((_, i) => !only || only.has(i + 1)).join("\n");
const fontMode = deck.meta.bodyFont === "hind" ? `<style>:root{--f-body:var(--f-body-alt)}</style>` : "";
const html = `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><title>${ctx.meta.title || name}</title>
<link rel="stylesheet" href="file://${path.join(ENGINE, "styles.css")}">${fontMode}
<style>@page{size:1920px 1080px;margin:0}</style></head><body>${slidesHTML}
<script>
// gentle auto-fit: shrink text in [data-fit] boxes down to 82% before QC flags it
window.__fit = () => { for (const el of document.querySelectorAll('[data-fit]')) { let k = 1;
  const over = () => { const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    return el.scrollHeight > el.clientHeight + 0.3 * fs || el.scrollWidth > el.clientWidth + 1; };
  while (over() && k > 0.82) {
    k -= 0.03; el.style.zoom = k; el.dataset.shrunk = k.toFixed(2); } }
  // auto-GROW: enlarge [data-grow] text to use empty space (one shared factor per slide, max 1.3×)
  for (const sl of document.querySelectorAll('.slide')) {
    const els = [...sl.querySelectorAll('[data-grow]')]; if (!els.length) continue;
    const boxes = [...new Set(els.map((e) => e.closest('[data-fit]') || e.parentElement))];
    const fits = () => boxes.every((b) => b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1);
    if (!fits()) continue; let k = 1;
    while (k < 1.3) { const n = +(k + 0.02).toFixed(2); els.forEach((e) => (e.style.zoom = n)); if (!fits()) { els.forEach((e) => (e.style.zoom = k)); break; } k = n; }
    sl.dataset.grow = k.toFixed(2); } };
</script></body></html>`;
const htmlPath = path.join(outDir, `${name}.html`);
fs.writeFileSync(htmlPath, html);

// ---- 2. Render + QC ----
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
await page.goto("file://" + htmlPath, { waitUntil: "load" });
await page.evaluate(async () => { await document.fonts.ready;
  await Promise.all([document.fonts.load('32px "Kalpurush"', "অ"), document.fonts.load('700 32px "Hind Siliguri"', "অ"), document.fonts.load('32px "Inter"', "A")]); });
await page.evaluate(() => window.__fit());

const qc = await page.evaluate((cfg) => {
  const out = [];
  const fontsOK = {
    "Kalpurush": document.fonts.check('32px "Kalpurush"', "অআকখ"),
    "Hind Siliguri 700": document.fonts.check('700 32px "Hind Siliguri"', "অআকখ"),
    "Inter": document.fonts.check('32px "Inter"', "Abc"),
  };
  for (const sl of document.querySelectorAll(".slide")) {
    const n = +sl.dataset.n, issues = [], R = sl.getBoundingClientRect();
    const rel = (r) => ({ x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height });
    // a) overflow inside fitted boxes
    for (const el of sl.querySelectorAll("[data-fit]")) {
      const fsz = parseFloat(getComputedStyle(el).fontSize) || 16;  // tolerance: Bengali ascender/descender metrics
      if (el.scrollHeight > el.clientHeight + 0.3 * fsz || el.scrollWidth > el.clientWidth + 2)
        issues.push({ sev: "FAIL", type: "overflow", msg: `Text overflows its box (${el.className || el.tagName}) — split the slide or shorten`, text: el.innerText.slice(0, 60) });
      if (el.dataset.shrunk) issues.push({ sev: "WARN", type: "autofit", msg: `Auto-shrunk to ${el.dataset.shrunk}× — consider splitting`, text: el.innerText.slice(0, 50) });
    }
    // b) anything outside the canvas / safe area; text colliding with the logo bar
    const bar = sl.querySelector(".brandbar"); const B = bar && rel(bar.getBoundingClientRect());
    for (const el of sl.querySelectorAll("div,span,li,td,th,img,table")) {
      if (!el.offsetParent && el.tagName !== "IMG") continue;
      const r = rel(el.getBoundingClientRect()); if (r.w < 1 || r.h < 1) continue;
      if (r.x < -1 || r.y < -1 || r.x + r.w > 1921 || r.y + r.h > 1081)
        issues.push({ sev: "FAIL", type: "bounds", msg: `Element leaves the slide (${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.w)}×${Math.round(r.h)})`, text: (el.innerText || el.className || "").slice(0, 40) });
    }
    if (B) for (const el of sl.querySelectorAll(".title, .content")) {
      const r = rel(el.getBoundingClientRect());
      const hit = !(r.x + r.w <= B.x - 8 || r.x >= B.x + B.w || r.y + r.h <= B.y || r.y >= B.y + B.h);
      if (hit && el.innerText.trim()) {
        // precise test with text range
        const rng = document.createRange(); rng.selectNodeContents(el); const t = rel(rng.getBoundingClientRect());
        if (!(t.x + t.w <= B.x - 8 || t.y >= B.y + B.h)) issues.push({ sev: "FAIL", type: "logo-collision", msg: "Text runs into the logo bar", text: el.innerText.slice(0, 40) });
      }
    }
    // c) minimum type size for smart-board legibility (1920-space px)
    const walker = document.createTreeWalker(sl, NodeFilter.SHOW_TEXT); let small = new Set();
    while (walker.nextNode()) { const t = walker.currentNode; if (!t.textContent.trim()) continue;
      const p = t.parentElement; const fs = parseFloat(getComputedStyle(p).fontSize) * (parseFloat(p.closest("[data-shrunk]")?.dataset.shrunk) || 1);
      const allowed = p.closest(".footer,.pageno,.cap") ? cfg.minFooter : cfg.minBody;
      if (fs < allowed - 0.1) small.add(`${Math.round(fs)}px: ${t.textContent.trim().slice(0, 30)}`); }
    for (const s of small) issues.push({ sev: "FAIL", type: "tiny-text", msg: `Text below ${cfg.minBody}px (${s})` });
    // d) protected logos: present, loaded, undistorted, correct set
    const imgs = [...sl.querySelectorAll("img[data-brand]")];
    if (!["cover", "end"].includes(sl.dataset.layout) || imgs.length) {
      for (const req of cfg.required) if (!imgs.some((i) => i.dataset.brand === req)) issues.push({ sev: "FAIL", type: "logo-missing", msg: `Required logo "${req}" missing` });
    }
    for (const im of imgs) {
      if (!im.complete || !im.naturalWidth) { issues.push({ sev: "FAIL", type: "logo-broken", msg: `Logo ${im.dataset.brand} failed to load` }); continue; }
      const ar = im.naturalWidth / im.naturalHeight, r = im.getBoundingClientRect(), rr = r.width / r.height;
      if (Math.abs(rr - ar) / ar > 0.01) issues.push({ sev: "FAIL", type: "logo-distorted", msg: `Logo ${im.dataset.brand} aspect ${rr.toFixed(3)} ≠ ${ar.toFixed(3)}` });
      const px = r.height * 2; if (px > im.naturalHeight * 1.6) issues.push({ sev: "WARN", type: "logo-res", msg: `Logo ${im.dataset.brand} shown at ${Math.round(px)}px tall from a ${im.naturalHeight}px source — supply higher-res original` });
    }
    // e) figures: loaded + effective resolution at 4K
    for (const im of sl.querySelectorAll("img[data-figure]")) {
      if (!im.complete || !im.naturalWidth) { issues.push({ sev: "FAIL", type: "figure-broken", msg: `Figure failed to load: ${im.src.split("/").pop()}` }); continue; }
      const r = im.getBoundingClientRect(), scale = (r.width * 2) / im.naturalWidth;
      if (scale > 1.5) issues.push({ sev: "WARN", type: "figure-res", msg: `Figure ${im.src.split("/").pop()} upscaled ${scale.toFixed(1)}× at 4K (${im.naturalWidth}px source) — find a better source or redraw as vector` });
    }
    // f) numerals: page numbers must be Bengali; flag stray Latin digits inside Bengali sentences
    const pn = sl.querySelector(".pageno"); if (pn && /[0-9]/.test(pn.innerText)) issues.push({ sev: "FAIL", type: "digits", msg: "Page number uses Latin digits" });
    const txt = sl.innerText; const m = txt.match(/[ঀ-৿][ ]?[0-9]+(?![0-9]*[A-Za-z])|[0-9]+[ ]?[ঀ-৿]/g);
    if (m) issues.push({ sev: "WARN", type: "digits", msg: `Latin digits next to Bengali: ${[...new Set(m)].slice(0, 4).join(" | ")}` });
    // g) broken-render hints: dotted circle (U+25CC) or replacement chars
    if (/[◌�]/.test(txt)) issues.push({ sev: "FAIL", type: "shaping", msg: "Broken Bengali shaping / replacement character present" });
    out.push({ n, layout: sl.dataset.layout, issues });
  }
  return { fontsOK, slides: out };
}, { required: BRAND.requiredLogos, minBody: BRAND.qc.minBodyPx, minFooter: BRAND.qc.minFooterPx });

// ---- 3. PNG export (true 4K) ----
const files = [];
if (!args.includes("--no-png")) {
  const els = await page.$$(".slide");
  for (const el of els) {
    const n = await el.getAttribute("data-n");
    const f = path.join(pngDir, `${name}_slide_${String(n).padStart(3, "0")}.png`);
    await el.screenshot({ path: f, animations: "disabled" });
    files.push(f);
  }
}
// ---- 4. Vector PDF ----
let pdfPath = null;
if (!args.includes("--no-pdf")) {
  pdfPath = path.join(outDir, `${name}.pdf`);
  await page.pdf({ path: pdfPath, width: "1920px", height: "1080px", printBackground: true, preferCSSPageSize: true });
}
await browser.close();

// ---- 5. Verify PNG dimensions + contact sheet ----
for (const f of files) {
  const dim = execFileSync("identify", ["-format", "%wx%h", f]).toString();
  const n = +f.match(/_(\d{3})\.png$/)[1];
  if (dim !== "3840x2160") qc.slides.find((s) => s.n === n)?.issues.push({ sev: "FAIL", type: "resolution", msg: `PNG is ${dim}, expected 3840x2160` });
}
let sheet = null;
if (files.length) {
  sheet = path.join(outDir, `${name}_contact_sheet.png`);
  try { execFileSync("montage", ["-label", "%t", "-pointsize", "18", ...files, "-tile", "4x", "-geometry", "640x360+6+6", "-background", "#222", "-fill", "#ddd", sheet]); } catch { sheet = null; }
}

// ---- 6. QC report ----
const fails = qc.slides.flatMap((s) => s.issues.filter((i) => i.sev === "FAIL").map((i) => ({ n: s.n, ...i })));
const warns = qc.slides.flatMap((s) => s.issues.filter((i) => i.sev === "WARN").map((i) => ({ n: s.n, ...i })));
const fontBad = Object.entries(qc.fontsOK).filter(([, v]) => !v).map(([k]) => k);
const lines = [`# QC report — ${name}`, ``, `Generated: ${new Date().toISOString()}`, `Slides: ${deck.slides.length}${only ? ` (built: ${[...only].join(",")})` : ""} • PNG: ${files.length} @ 3840×2160 • PDF: ${pdfPath ? "yes (vector)" : "no"}`,
  `Fonts loaded: ${Object.entries(qc.fontsOK).map(([k, v]) => `${k} ${v ? "✓" : "✗"}`).join(", ")}`, ``,
  `## Automated result: ${fails.length || fontBad.length ? "❌ FAIL" : "✅ PASS"} — ${fails.length} fail, ${warns.length} warn`, ``,
  ...(fails.length ? ["### Failures", ...fails.map((i) => `- Slide ${i.n} [${i.type}] ${i.msg}${i.text ? ` — “${i.text}”` : ""}`), ""] : []),
  ...(warns.length ? ["### Warnings", ...warns.map((i) => `- Slide ${i.n} [${i.type}] ${i.msg}${i.text ? ` — “${i.text}”` : ""}`), ""] : []),
  `## Manual visual review (required before delivery)`, `- [ ] Scientific accuracy of every statement & diagram label`, `- [ ] Source/board/year attribution verified against the source`, `- [ ] Bengali spelling & যুক্তাক্ষর read through`, `- [ ] Answer keys re-checked`, `- [ ] Contact sheet + each 4K PNG inspected`, ``];
fs.writeFileSync(path.join(outDir, "QC_REPORT.md"), lines.join("\n"));
fs.writeFileSync(path.join(outDir, "qc.json"), JSON.stringify({ ...qc, fails, warns }, null, 2));

console.log(`HTML  ${htmlPath}\nPNG   ${files.length} → ${pngDir}\nPDF   ${pdfPath || "-"}\nSHEET ${sheet || "-"}\nQC    ${fails.length} fail / ${warns.length} warn  (fonts: ${fontBad.length ? "MISSING " + fontBad.join(",") : "ok"})`);
for (const i of fails) console.log(`  ✗ ${bn(i.n)} [${i.type}] ${i.msg}${i.text ? " — " + i.text : ""}`);
for (const i of warns) console.log(`  ! ${bn(i.n)} [${i.type}] ${i.msg}${i.text ? " — " + i.text : ""}`);
process.exitCode = fails.length || fontBad.length ? 1 : 0;
