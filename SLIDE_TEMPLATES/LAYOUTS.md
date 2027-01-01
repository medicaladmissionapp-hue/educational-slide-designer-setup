# Layout catalogue — deck.json reference
Working example of every layout: `SLIDE_TEMPLATES/master_template/deck.json` (rendered in `build/`).

```jsonc
{ "meta": {
    "fileName": "SSC_Bio_Ch02_Jibkosh_o_Tissue",      // output names
    "subjectLabel": "SSC Biology", "chapterNo": "০২", "chapterTitle": "জীবকোষ ও টিস্যু",
    "footer": "অধ্যায় ২ • জীবকোষ ও টিস্যু  •  Dr. Tofael Ahmed  •  ACS × DMC Dreamers",
    "logos": ["future_school", "dmc", "acs"],          // add "mega_prep" when instructed; dmc+acs always enforced
    "bodyFont": "kalpurush"                             // or "hind"
  },
  "slides": [ … ] }
```
Common slide fields: `layout`, `tag`, `tagColor` (green|yellow|pink|teal|mint), `title`, `wideTitle` (no logo clearance; avoid),
`practice` (true → AI practice badge). Text markup: `**yellow**`, `__mint__`, `!!pink!!`, `++green++`, `\n`.
Images: `"@/..."` = studio-root path; otherwise relative to the deck.json folder.

| layout | purpose | fields |
|---|---|---|
| `cover` | chapter title + presenter | `promise`, `partnerLine`, opt. `title`, `subject`, `chapterLabel`, `presenter{name,line,photo}` |
| `roadmap` | chapter overview / topic stats | `stats[{value,unit,sub,color}]`, `columns[]`, `rows[{title,sub,bar(0–1),barLabel,cells[],color}]`, `note` |
| `divider` | topic opener | `num`, `title`, `sub`, `color` |
| `concept` | definition + 1–3 cards | `hero{icon,text}`, `cards[{title,icon,color,bullets[]│text}]`, `tip{text,color,icon}` |
| `figures` | 1–3 diagrams side by side | `figures[{src,caption}]`, `tip` |
| `figure_side` | diagram + explanation cards | `figure{src,caption}`, `figureFlex`, `cards[]`, `tip` |
| `table` | comparisons | `headers[]`, `rows[[…]]`, `colWidths[]`, `tip` |
| `flow` | process / hierarchy chain | `steps[{title,sub,color}]`, `cards[]`, `tip` |
| `memory` | **মনে রাখবে** facts/traps/numbers | `items[{text, kind: ""│"trap"│"num"}]`, `columns`, `mnemonic` |
| `cq_question` | board CQ | `tag` (board + year, pink), `stem`, `figure?`, `figureWidth`, `parts[{text,marks}]` ×4 |
| `cq_answer` | answers ক–ঘ | `answers[{k:"ক",text,bullets[]}]`, `figure?`, `tip` |
| `mcq` | question / reveal / practice | `num`, `src`, `freq`, `question`, `statements[]` (i/ii/iii), `options[4]`, `answer` (0–3), `reveal`, `explanation`, `practice`, `qtype` |
| `revision` | one-page summary | `rows[{label,text,color}]`, `rowHeight` |
| `end` | close | `title`, `homework`, `next`, `credit` |

Icons for `icon`: microscope, atom, dna, bulb, alert, star, book, leaf, cell, check, brain, hash.
New layouts go into `engine/layouts.mjs` + `engine/styles.css`, then get documented here and added to the master template.
