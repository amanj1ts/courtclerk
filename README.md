# SSSC Court Clerk 2026 · Rapid Revision Library

A static, searchable, print-ready revision library built for the **SSSC Court Clerk (Punjab & Haryana Subordinate Courts, Graduate Edition)** and allied SSC / RRB NTPC examinations.

The library consolidates **19 subject handbooks** (`210` core topics, `188` master tables, `2,080` Rapid Facts, and ~`128k` prose words) into clean responsive HTML pages with a unified complete printable edition ([`print-all.html`](print-all.html)), offline-capable search ([`assets/search-index.json`](assets/search-index.json)), and **6,078 inline QuestionBank PYQ tags**.

---

## Inline PYQ Tag Legend

Facts, table rows, one-liners, and Rapid Facts backed by the [`QuestionBank/`](QuestionBank) archive are marked inline:

| Badge | CSS Class | QuestionBank Source | Total Tags |
| :--- | :--- | :--- | ---: |
| **HPYQ** | `.pyq-hpyq` | Haryana Court Clerk / Reverified GS & English sets | `2,319` |
| **RRB** | `.pyq-rrb` | RRB NTPC UG 2025 topic-wise GK bank | `1,412` |
| **SSC** | `.pyq-ssc` | SSC 2024 Tier-I / Selection Post GS & Static GK | `2,347` |
| **Total** | `.pyq-tag` | Across all 18 QuestionBank-backed handbooks | **`6,078`** |

---

## Handbook Catalog (19 Volumes)

| # | Subject | File | Core Topics | Tables | Rapid Facts | HPYQ / RRB / SSC |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: |
| 1 | Indian Polity | [`polity.html`](polity.html) | 19 | 25 | 130 | 250 / 226 / 284 |
| 2 | Ancient & Medieval History | [`ancient-medieval-history.html`](ancient-medieval-history.html) | 15 | 14 | 120 | 130 / 143 / 225 |
| 3 | Modern Indian History | [`modern-indian-history.html`](modern-indian-history.html) | 15 | 10 | 140 | 157 / 145 / 198 |
| 4 | Geography (Indian & World) | [`geography.html`](geography.html) | 15 | 14 | 140 | 185 / 182 / 295 |
| 5 | Economy & Agriculture | [`economy-agriculture.html`](economy-agriculture.html) | 13 | 10 | 140 | 176 / 112 / 223 |
| 6 | General Physics | [`physics.html`](physics.html) | 11 | 7 | 120 | 43 / 87 / 111 |
| 7 | General Chemistry | [`chemistry.html`](chemistry.html) | 13 | 13 | 140 | 185 / 62 / 170 |
| 8 | General Biology | [`biology.html`](biology.html) | 13 | 11 | 140 | 127 / 46 / 208 |
| 9 | Biotech, Science & Tech, Computers | [`science-tech-computers.html`](science-tech-computers.html) | 9 | 6 | 120 | 6 / 136 / 54 |
| 10 | Environment & Ecology | [`environment.html`](environment.html) | 11 | 10 | 120 | 48 / 87 / 89 |
| 11 | Art, Culture & Observance Days | [`art-culture.html`](art-culture.html) | 10 | 12 | 120 | 125 / 125 / 348 |
| 12 | International Organisations & Sports | [`international-sports.html`](international-sports.html) | 8 | 8 | 120 | 147 / 44 / 131 |
| 13 | Punjab & Chandigarh (SSSC Regional GK) | [`punjab-chandigarh.html`](punjab-chandigarh.html) | 5 | 3 | 50 | 5 / 4 / 11 |
| 14 | Current Affairs · Jan–Apr 2026 | [`current-affairs-jan-apr.html`](current-affairs-jan-apr.html) | 10 | 7 | 100 | 156 / 6 / 0 |
| 15 | Current Affairs · May–Jul 2026 | [`current-affairs-may-jul.html`](current-affairs-may-jul.html) | 10 | 7 | 100 | 135 / 2 / 0 |
| 16 | Current Affairs · Aug–Oct 2026 | [`current-affairs-aug-oct.html`](current-affairs-aug-oct.html) | 10 | 9 | 100 | 4 / 5 / 0 |
| 17 | Objective English | [`english-objective.html`](english-objective.html) | 9 | 6 | 100 | 383 / 0 / 0 |
| 18 | Vocabulary Booster | [`english-booster.html`](english-booster.html) | 8 | 12 | 80 | 57 / 0 / 0 |
| 19 | Descriptive English (Essays, Letters, Precis, Translation) | [`english-descriptive.html`](english-descriptive.html) | 6 | 4 | — | — |
| **2-Day** | **Last-48-Hour Final Revision Dossier (All 19 Volumes)** | [`final-revision.html`](final-revision.html) | 11 | 25 | 100 | 1,193 PYQ tags (48h blitz) |
| **MCQs** | **Sectional MCQs Practice Bank (16 Sections)** | [`mcqs.html`](mcqs.html) | 16 | — | — | 640 New Target + 800 QuestionBank (1,440) |
| **All** | **Complete Printable Book** | [`print-all.html`](print-all.html) | **210** | **188** | **2,080** | **2,319 / 1,412 / 2,347** |

---

## Features

- **Instant Search (`/`):** [`assets/app.js`](assets/app.js) searches the active handbook DOM immediately and queries [`assets/search-index.json`](assets/search-index.json) (`4,665` indexed chapters, sections, table rows, one-liners, and Rapid Facts) across all 19 handbooks.
- **Dense vs. Comfortable Reading Mode:** Toggle layout density from the top bar (saved in `localStorage` under `sssc-density`).
- **A4 Print Edition:** Dedicated print styles in [`assets/site.css`](assets/site.css) format both individual handbooks and the unified 19-handbook compendium ([`print-all.html`](print-all.html)) for clean A4 100%-scale printing.
- **Exam-Trap Callouts & Recall Banks:** High-confusion exam traps highlighted with `.trap`, paired with one-liners and numbered Rapid Fact recall grids (`#ch-rf`).

---

## Repository Structure

```text
SSSC/
├── index.html                      # Shelf & library overview
├── print-all.html                  # Complete 19-volume printable compendium
├── *.html                          # 19 individual subject handbooks
├── assets/
│   ├── site.css                    # Layout, PYQ badge styles & A4 @media print rules
│   ├── app.js                      # Navigation, TOC scrollspy, density toggle & search
│   └── search-index.json           # Generated cross-library search index (4,665 entries)
├── QuestionBank/                   # Source PYQ markdown banks (Haryana, RRB NTPC, SSC)
└── scratch/                        # Build, digest, sync & QA PowerShell utilities
    ├── qb_digests/                 # Flattened subject digests extracted from QuestionBank/
    ├── rebuild_search_index.ps1    # Rebuilds assets/search-index.json from HTML handbooks
    ├── sync_all_pyq_artifacts.ps1  # Syncs print-all.html, index.html, search index & validates
    └── final_proofread_audit.ps1   # Audits stats, tables, TOC, and HTML text hygiene
```

---

## Local Usage & Maintenance

### Serve Locally
Because global search fetches `assets/search-index.json` via `fetch()`, serve the folder over HTTP rather than opening `file://`:

```powershell
# Using Python (or any static file server)
python -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

### Sync & Validate After Editing Any Handbook
After editing any handbook HTML file, run the unified sync and proofread scripts in PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scratch/sync_all_pyq_artifacts.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scratch/final_proofread_audit.ps1
```

This updates [`print-all.html`](print-all.html), refreshes word counts on [`index.html`](index.html), rebuilds [`assets/search-index.json`](assets/search-index.json), and checks tag balance, table consistency, Rapid Fact numbering, and `.pyq-tag` formatting across all 19 volumes.
