// =============================================================================
// Layout library — every slide type in the design system.
// Each layout(slide, ctx) returns the INNER html of a .slide; wrapSlide() adds
// background, brand bar, tag, title, footer and page number.
// Text fields accept light markup:  **keyword** → yellow bold,  __x__ → mint bold,
//                                   !!x!! → pink bold,  ++x++ → green bold,  \n → line break
// =============================================================================
import path from "node:path";

const BN = ["০","১","২","৩","৪","৫","৬","৭","৮","৯"];
export const bn = (v) => String(v).replace(/[0-9]/g, (d) => BN[+d]);
export const OPT_LETTERS = ["ক", "খ", "গ", "ঘ"];

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function md(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/__(.+?)__/g, '<span class="k-mint">$1</span>')
    .replace(/!!(.+?)!!/g, '<span class="k-pink">$1</span>')
    .replace(/\+\+(.+?)\+\+/g, '<span class="k-green">$1</span>')
    .replace(/\n/g, "<br>");
}

// ---- Icons: simple original stroke icons (24-unit grid) ----
const P = {
  microscope: '<path d="M7 20h11M9 17h6M11 3l3 1.2-2.6 6.4-3-1.2z M10.6 9.4l-1 2.6M14 14a4 4 0 0 0-2-6.8M7 20a6 6 0 0 1 4-6"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12s-10 3-10 6M17 3c0 6-10 6-10 12s10 3 10 6M8.5 6.5h7M8.5 17.5h7M10 9.5h4M10 14.5h4"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  alert: '<path d="M12 4 2.8 20h18.4z M12 10v4.5M12 17.2v.3"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  leaf: '<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15zM5 19l8-8"/>',
  cell: '<circle cx="12" cy="12" r="9"/><circle cx="13" cy="11" r="3.2"/><circle cx="7.5" cy="15" r="1"/><circle cx="16" cy="17" r="1"/>',
  check: '<path d="m4 12.5 5 5L20 6.5"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3V4z"/>',
  hash: '<path d="M9 3 7 21M17 3l-2 18M4 8.5h17M3 15.5h17"/>',
};
export const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.star}</svg>`;

// ---- Brand bar ----
export function brandbar(ctx, cls = "") {
  return `<div class="brandbar ${cls}">${ctx.logos
    .map((k) => `<img class="logo logo-${k}" data-brand="${k}" src="${ctx.assets[k]}" alt="${k}">`)
    .join("")}</div>`;
}

const tagCls = (c) => (c ? ` c-${c}` : "");
// "@/x" = studio-root relative; other relative paths = relative to the deck.json folder
const asset = (ctx, p) => !p || /^(file:|data:|https?:)/.test(p) ? p
  : "file://" + (p.startsWith("@/") ? path.join(ctx.studio, p.slice(2)) : path.resolve(ctx.deckDir, p));

function fig(ctx, f, extra = "") {
  return `<div class="fig ${extra}"><div class="panel"><img src="${asset(ctx, f.src)}" data-figure="1"></div>${
    f.caption ? `<div class="cap">${md(f.caption)}</div>` : ""}</div>`;
}

function cardHTML(c) {
  const body = c.bullets
    ? `<ul class="bullets" data-grow>${c.bullets.map((b) => `<li>${md(b)}</li>`).join("")}</ul>`
    : `<div data-grow style="font-size:var(--fs-body);line-height:1.55">${md(c.text)}</div>`;
  return `<div class="card f1 c-${c.color || "green"}" data-fit>${c.title ? `<div class="card-head">${c.icon ? `<span class="icon-circ">${icon(c.icon)}</span>` : ""}<span>${md(c.title)}</span></div>` : ""}${body}</div>`;
}

const tip = (t) => (t ? `<div class="tipbar ${t.color ? "c-" + t.color : ""}" data-fit><span class="bulb">${icon(t.icon || "bulb")}</span><div>${md(t.text)}</div></div>` : "");

// =============================== LAYOUTS ====================================
export const layouts = {
  cover(s, ctx) {
    const p = s.presenter || ctx.meta.presenter;
    return `
    <div style="position:absolute;left:86px;top:66px">${brandbar(ctx, "lg")}</div>
    <div class="tag" style="top:238px;left:86px;height:72px;padding:0 64px;font-size:34px">${md(s.subject || ctx.meta.subjectLabel)}</div>
    <div style="position:absolute;left:86px;top:348px;font:700 64px/1.2 var(--f-head);color:var(--mint)">${md(s.chapterLabel || "অধ্যায় " + ctx.meta.chapterNo)}</div>
    <div data-fit style="position:absolute;left:80px;top:440px;width:1060px;font:700 var(--fs-hero-title)/1.25 var(--f-head);color:#fff">${md(s.title || ctx.meta.chapterTitle)}</div>
    ${s.promise ? `<div style="position:absolute;left:86px;top:668px;height:136px;padding:0 120px;border-radius:999px;background:var(--yellow);display:flex;align-items:center;font:700 72px/1 var(--f-head);color:var(--ink-900);box-shadow:0 12px 30px rgba(0,0,0,.3)">${md(s.promise)}</div>` : ""}
    ${s.partnerLine ? `<div style="position:absolute;left:86px;top:958px;font:700 34px/1 var(--f-head);color:#DDF5E3">${md(s.partnerLine)}</div>` : ""}
    ${p ? `
    <div style="position:absolute;left:1118px;top:80px;width:720px;height:720px;border-radius:50%;background:rgba(57,231,95,.16);display:grid;place-items:center">
      <div style="width:676px;height:676px;border-radius:50%;border:10px solid var(--green);overflow:hidden;background:#2a4a60">
        <img src="${asset(ctx, p.photo)}" style="width:100%;height:100%;object-fit:cover;display:block"></div></div>
    <div style="position:absolute;left:1130px;top:806px;width:694px;height:194px;border-radius:30px;border:4px solid var(--green);background:#041A0C;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">
      <div style="font:700 56px/1 var(--f-head);color:#fff">${md(p.name)}</div>
      <div style="font:700 34px/1 var(--f-head);color:var(--yellow)">${md(p.line)}</div></div>` : ""}`;
  },

  roadmap(s, ctx) {
    const colors = ["green", "mint", "teal", "pink", "yellow"];
    const stats = (s.stats || []).map((st, i) => `
      <div class="f1" style="background:var(--${st.color || colors[[0, 2, 3][i] ?? i]});border-radius:30px;padding:26px 30px;color:var(--ink-900)">
        <div style="font:700 72px/1 var(--f-head)">${md(st.value)}<span style="font-size:40px"> ${md(st.unit || "")}</span></div>
        <div style="margin-top:10px;font:400 26px/1.3 var(--f-body)">${md(st.sub || "")}</div></div>`).join("");
    const cols = s.columns || [];
    const rows = (s.rows || []).map((r, i) => { const c = r.color || colors[i % colors.length]; return `
      <div style="display:flex;align-items:center;height:96px;border:4px solid var(--${c});border-radius:24px;background:var(--surface);padding:0 28px 0 12px;gap:22px">
        <div style="flex:none;width:70px;height:70px;border-radius:50%;background:var(--${c});display:grid;place-items:center;font:700 34px/1 var(--f-head);color:var(--ink-900)">${bn(i + 1)}</div>
        <div style="flex:1;min-width:0"><div style="font:700 38px/1.15 var(--f-head);color:#fff">${md(r.title)}</div><div style="font:400 24px/1.3 var(--f-body);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${md(r.sub || "")}</div></div>
        ${r.bar != null ? `<div style="flex:none;width:290px;height:36px;border-radius:99px;background:#16301f;overflow:hidden"><div style="width:${Math.round(r.bar * 100)}%;height:100%;background:var(--${c});border-radius:99px"></div></div><div style="flex:none;width:90px;font:700 40px/1 var(--f-head);color:var(--${c})">${md(r.barLabel || "")}</div>` : ""}
        ${(r.cells || []).map((x) => `<div style="flex:none;width:190px;text-align:center;font:700 34px/1 var(--f-head);color:#fff">${md(x)}</div>`).join("")}
      </div>`; }).join("");
    return `<div class="content col" style="gap:22px">
      <div class="row" style="gap:28px">${stats}</div>
      ${cols.length ? `<div style="display:flex;justify-content:flex-end;gap:0;padding-right:28px;font:700 28px/1 var(--f-head);color:var(--mint)">${cols.map((c, i) => `<div style="width:${i === 0 && s.rows?.[0]?.bar != null ? 380 : 190}px;text-align:center">${md(c)}</div>`).join("")}</div>` : ""}
      <div class="col" style="gap:16px">${rows}</div>
      ${s.note ? `<div style="font:400 22px/1.4 var(--f-body);color:var(--muted)">${md(s.note)}</div>` : ""}</div>`;
  },

  divider(s) {
    return `<div class="div-num" style="background:var(--${s.color || "green"})">${md(bn(s.num))}</div>
      <div class="div-title" data-fit>${md(s.title)}</div>
      ${s.sub ? `<div class="div-sub">${md(s.sub)}</div>` : ""}`;
  },

  concept(s) {
    return `<div class="content col">
      ${s.hero ? `<div class="hero" data-fit><span class="icon-circ">${icon(s.hero.icon || "microscope")}</span><div class="txt">${md(s.hero.text)}</div></div>` : ""}
      <div class="row f1">${(s.cards || []).map(cardHTML).join("")}</div>
      ${tip(s.tip)}</div>`;
  },

  figures(s, ctx) {
    return `<div class="content col"><div class="row f1">${s.figures.map((f) => fig(ctx, f, "f1")).join("")}</div>${tip(s.tip)}</div>`;
  },

  figure_side(s, ctx) {
    return `<div class="content col"><div class="row f1">
      <div style="flex:${s.figureFlex || 1.1};display:flex;min-width:0">${fig(ctx, s.figure, "f1")}</div>
      <div class="col" style="flex:1;min-width:0">${(s.cards || []).map(cardHTML).join("")}</div></div>${tip(s.tip)}</div>`;
  },

  table(s) {
    const head = s.headers.map((h, i) => `<th class="${i === 1 && s.headers.length > 3 ? "" : ""}">${md(h)}</th>`).join("");
    const body = s.rows.map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`).join("");
    const widths = s.colWidths ? `<colgroup>${s.colWidths.map((w) => `<col style="width:${w}">`).join("")}</colgroup>` : "";
    return `<div class="content col" style="gap:18px"><div class="f1" data-fit><table class="tbl">${widths}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>${tip(s.tip)}</div>`;
  },

  flow(s) {
    const cs = ["green", "mint", "teal", "pink", "green", "mint"];
    const steps = s.steps.map((st, i) => `${i ? '<div class="flow-arrow">→</div>' : ""}<div class="flow-step" style="background:var(--${st.color || cs[i]})"><div class="fs-t">${md(st.title)}</div>${st.sub ? `<div class="fs-s">${md(st.sub)}</div>` : ""}</div>`).join("");
    return `<div class="content col"><div class="flowrow">${steps}</div><div class="row f1">${(s.cards || []).map(cardHTML).join("")}</div>${tip(s.tip)}</div>`;
  },

  memory(s) {
    const item = (m, i) => `<div class="mem ${m.kind || ""}" data-fit><span class="mi">${m.kind === "trap" ? "!" : m.kind === "num" ? "#" : bn(i + 1)}</span><div class="mt" data-grow>${md(m.text)}</div></div>`;
    const cols = s.columns || 2;
    return `<div class="content col">
      <div class="mem-grid f1" style="grid-template-columns:repeat(${cols},1fr);grid-auto-rows:1fr">${s.items.map(item).join("")}</div>
      ${s.mnemonic ? `<div class="mnemonic">${md(s.mnemonic)}</div>` : ""}</div>`;
  },

  cq_question(s, ctx) {
    const parts = s.parts.map((p, i) => `<div class="part p${i + 1}"><div class="pk">${OPT_LETTERS[i]}</div><div class="pt">${md(p.text)}</div><div class="pm">${bn(p.marks ?? i + 1)}</div></div>`).join("");
    const stem = `<div class="stem f1" data-fit><div class="lbl">উদ্দীপক</div><div class="txt" data-grow>${md(s.stem)}</div></div>`;
    return `<div class="content col" style="gap:24px">
      ${s.figure ? `<div class="row f1">${stem}<div style="width:${s.figureWidth || 640}px;display:flex">${fig(ctx, s.figure, "f1")}</div></div>` : stem}
      <div class="parts">${parts}</div></div>`;
  },

  cq_answer(s, ctx) {
    const cs = ["green", "mint", "green", "teal"];
    const ans = s.answers.map((a) => { const i = OPT_LETTERS.indexOf(a.k); return `
      <div class="card f1 c-${cs[i] || "green"}" data-fit><div class="ans c-${cs[i] || "green"}"><div class="ak">${a.k}</div><div class="at" data-grow>${md(a.text || "")}${a.bullets ? `<ul class="bullets" style="margin-top:10px">${a.bullets.map((b) => `<li>${md(b)}</li>`).join("")}</ul>` : ""}</div></div></div>`; }).join("");
    return `<div class="content col">${s.figure ? `<div class="row f1"><div class="col f1" style="flex:1.35">${ans}</div><div style="width:${s.figureWidth || 620}px;display:flex">${fig(ctx, s.figure, "f1")}</div></div>` : `<div class="col f1">${ans}</div>`}${tip(s.tip)}</div>`;
  },

  mcq(s) {
    const src = s.practice
      ? `<div class="srcbar practice">অনুশীলনী প্রশ্ন — AI-প্রণীত প্র্যাকটিস (বোর্ড প্রশ্ন নয়)${s.qtype ? ` • ${md(s.qtype)}` : ""}</div>`
      : `<div class="srcbar">${s.src ? `<span>${md(s.src)}</span>` : ""}${s.freq ? `<span>★ ${md(s.freq)}</span>` : ""}</div>`;
    const opts = s.options.map((o, i) => `<div class="opt o${i + 1} ${s.reveal && s.answer === i ? "correct" : ""}" data-fit><span class="ol">${OPT_LETTERS[i]}</span><span>${md(o)}</span></div>`).join("");
    return `<div class="content col" style="gap:30px;justify-content:center">${src}
      <div class="qbox" data-fit><div class="qnum">${bn(s.num)}</div><div><div class="qtext">${md(s.question)}</div>${s.statements ? `<div class="qstmts">${s.statements.map((t, i) => `${["i", "ii", "iii", "iv"][i]}. ${md(t)}`).join("<br>")}</div>` : ""}</div></div>
      <div class="opts">${opts}</div>
      ${s.reveal && s.explanation ? `<div class="explain" data-fit><b>কারণ:</b> ${md(s.explanation)}</div>` : ""}</div>`;
  },

  revision(s) {
    const cs = ["green", "mint", "green", "teal", "pink", "yellow"];
    return `<div class="content col" style="gap:20px">${s.rows.map((r, i) => { const c = r.color || cs[i % cs.length]; return `
      <div style="display:flex;min-height:${s.rowHeight || 120}px;border:4px solid var(--${c});border-radius:22px;overflow:hidden;background:var(--surface)" data-fit>
        <div style="flex:none;width:330px;background:var(--${c});display:grid;place-items:center;font:700 38px/1.2 var(--f-head);color:var(--ink-900);text-align:center;padding:0 16px">${md(r.label)}</div>
        <div style="flex:1;display:flex;align-items:center;padding:12px 30px;font-size:var(--fs-body);line-height:1.45">${md(r.text)}</div></div>`; }).join("")}</div>`;
  },

  end(s, ctx) {
    return `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center;padding:0 140px">
      ${brandbar(ctx, "lg")}
      <div style="font:700 120px/1.2 var(--f-head);color:#fff">${md(s.title)}</div>
      ${s.homework ? `<div style="font:700 42px/1.4 var(--f-head);color:var(--yellow)">${md(s.homework)}</div>` : ""}
      ${s.next ? `<div style="padding:24px 70px;border-radius:999px;background:var(--teal);font:700 36px/1 var(--f-head);color:var(--ink-900)">${md(s.next)}</div>` : ""}
      ${s.credit ? `<div style="font:400 32px/1 var(--f-head);color:#DDF5E3">${md(s.credit)}</div>` : ""}</div>`;
  },
};

const HERO_BG = new Set(["cover", "divider", "end"]);
const NO_HEADER = new Set(["cover", "end"]);

export function wrapSlide(s, i, ctx) {
  const L = layouts[s.layout];
  if (!L) throw new Error(`Slide ${i + 1}: unknown layout "${s.layout}"`);
  const n = i + 1;
  const header = NO_HEADER.has(s.layout) ? "" : `
    ${brandbar(ctx)}
    <div class="hdr">${s.tag ? `<div class="tag${tagCls(s.tagColor)}">${md(s.tag)}</div>` : ""}${s.practice ? `<div class="badge-ai">AI প্র্যাকটিস</div>` : ""}</div>
    ${s.title && s.layout !== "divider" ? `<div class="title ${s.wideTitle ? "wide" : ""}" data-fit>${md(s.title)}</div>` : ""}
`;
  const footer = s.layout === "cover" ? "" : `
    ${s.layout === "end" ? "" : `<div class="footer">${md(ctx.meta.footer)}</div>`}
    <div class="pageno">${bn(n)}</div>`;
  return `<section class="slide ${HERO_BG.has(s.layout) ? "bg-hero" : "bg-content"}" data-n="${n}" data-layout="${s.layout}">${header}${L(s, ctx)}${footer}</section>`;
}
