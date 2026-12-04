(() => {
  const SECTIONS = [
    { id: "punjab", num: "01", title: "Punjab & Chandigarh GK", sub: "State profile, Ten Sikh Gurus, Doabs & 6 Ramsar sites, Chandigarh heritage & 2026 updates", href: "punjab-chandigarh.html", acc: "#b45309" },
    { id: "polity", num: "02", title: "Indian Polity & Judiciary", sub: "Supreme Court, High Courts, Subordinate Courts (Art. 233–235), NALSA/Lok Adalat, Executive & Amendments", href: "polity.html", acc: "#8a1c2b" },
    { id: "ancient-medieval", num: "03", title: "Ancient & Medieval History", sub: "Harappa, Vedic terms, Buddhism/Jainism, Mauryas, Guptas, Temple architecture & Sultanate-Mughal admin", href: "ancient-medieval-history.html", acc: "#8a5a1c" },
    { id: "modern-history", num: "04", title: "Modern Indian History", sub: "British Acts (1773–1935), 1857 Revolt, Reformers, INC Sessions, Gandhian Era & Tribal Uprisings", href: "modern-indian-history.html", acc: "#7a3b16" },
    { id: "geography", num: "05", title: "Geography (Indian & World)", sub: "Physiography, Indus-Ganga-Peninsular rivers, Monsoon/ENSO, Soils, Forests, Minerals & Census 2011", href: "geography.html", acc: "#155e59" },
    { id: "economy", num: "06", title: "Economy & Agriculture", sub: "ICOR, MPC, Keynesian rigidity, RBI Monetary Tools, FRBM, Poverty, Five-Year Plans & Agri Schemes", href: "economy-agriculture.html", acc: "#3f6212" },
    { id: "physics", num: "07", title: "General Physics", sub: "Mechanics, Echo & Sound, Lenses & Mirrors, Rayleigh Scattering, Electricity, SI Prefixes & Instruments", href: "physics.html", acc: "#1d4ed8" },
    { id: "chemistry", num: "08", title: "General Chemistry", sub: "Acids/Bases/pH, Contact/Haber/Solvay/Ostwald Processes, Corrosion, Periodic Trends & Organic Reactions", href: "chemistry.html", acc: "#7c2d8a" },
    { id: "biology", num: "09", title: "General Biology", sub: "Digestion/Bile, Heart/Blood, Kidney/Glomerulus, Tidal Volume, Genetics (Turner/Klinefelter) & Taxonomy", href: "biology.html", acc: "#15803d" },
    { id: "tech-computers", num: "10", title: "Biotech, Science & Tech, Computers", sub: "MS Word/Excel/PPT, Clerk Keyboard Shortcuts, Windows OS, Networking, ISRO/DRDO & CRISPR Biotech", href: "science-tech-computers.html", acc: "#0e7490" },
    { id: "environment", num: "11", title: "Environment & Ecology", sub: "Protected Areas, 103 Ramsar Sites, WPA 1972 / EPA 1986 / NGT, AQI, Toxic Diseases & Climate Treaties", href: "environment.html", acc: "#166534" },
    { id: "art-culture", num: "12", title: "Art, Culture & Observance Days", sub: "Musicology, Gharanas, Classical & Folk Dances, UNESCO Monuments, Important Days & Books", href: "art-culture.html", acc: "#9d174d" },
    { id: "intl-sports", num: "13", title: "International Organisations & Sports", sub: "UN Agencies (FAO/WIPO/CERN/UNESCO), Summits & Treaties, Olympics, Asian Games & Sports Rules", href: "international-sports.html", acc: "#92400e" },
    { id: "current-affairs", num: "14", title: "Current Affairs 2026 (Jan–Nov)", sub: "2026 Appointments, Nobels, Booker, 57th IFFI, Budget, 132nd Bill, CCPI/CRI, PSLV-N1, COP31 & Mega Sports", href: "current-affairs-aug-oct.html", acc: "#1e3a8a" },
    { id: "english-objective", num: "15", title: "Objective English (Grammar)", sub: "Articles, Active/Passive Voice, Direct/Indirect Speech, Tenses, Prepositions, Rearrangement & Spellings", href: "english-objective.html", acc: "#4338ca" },
    { id: "english-vocab", num: "16", title: "Vocabulary Booster & Legal Latin", sub: "One-Word Substitution, Idioms & Proverbs, Synonyms/Antonyms, Phrasal Verbs & Court Legal Maxims", href: "english-booster.html", acc: "#5b21b6" }
  ];

  const STORAGE_KEY = "sssc-mcq-answers-v1";
  const STATE_KEY = "sssc-mcq-state-v1";

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const allNew = Array.isArray(window.SSSC_MCQS_NEW) ? window.SSSC_MCQS_NEW : [];
  const allQb = Array.isArray(window.SSSC_MCQS_QB) ? window.SSSC_MCQS_QB : [];
  const allQuestions = [...allNew, ...allQb];

  const bySection = new Map();
  for (const s of SECTIONS) bySection.set(s.id, { new: [], qb: [], all: [] });
  for (const q of allQuestions) {
    const bucket = bySection.get(q.sec);
    if (!bucket) continue;
    if (q.source === "qb") bucket.qb.push(q);
    else bucket.new.push(q);
    bucket.all.push(q);
  }

  let answers = {};
  try {
    answers = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch { answers = {}; }

  let savedState = {};
  try {
    savedState = JSON.parse(localStorage.getItem(STATE_KEY) || "{}") || {};
  } catch { savedState = {}; }

  const hashSec = (location.hash || "").replace(/^#/, "");
  let activeSec = SECTIONS.some(s => s.id === hashSec)
    ? hashSec
    : (SECTIONS.some(s => s.id === savedState.sec) ? savedState.sec : SECTIONS[0].id);

  let sourceMode = (savedState.sourceMode === "qb1" || savedState.sourceMode === "qb2")
    ? "qb"
    : (["new", "qb", "all"].includes(savedState.sourceMode) ? savedState.sourceMode : "new");
  let statusFilter = "all"; // all | unanswered | wrong
  let searchQuery = "";
  let revealAll = false;
  let shuffledOrder = null; // array of ids when shuffled for activeSec
  let pendingReset = false;

  const persistAnswers = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(answers)); } catch {}
  };
  const persistState = () => {
    try { localStorage.setItem(STATE_KEY, JSON.stringify({ sec: activeSec, sourceMode })); } catch {}
  };

  const getPool = (secId, mode) => {
    const b = bySection.get(secId) || { new: [], qb: [], all: [] };
    if (mode === "new") return b.new;
    if (mode === "qb") return b.qb;
    return b.all;
  };

  const statsFor = (list) => {
    let attempted = 0, correct = 0;
    for (const q of list) {
      if (Object.prototype.hasOwnProperty.call(answers, q.id)) {
        attempted++;
        if (answers[q.id] === q.ans) correct++;
      }
    }
    const wrong = attempted - correct;
    const acc = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { total: list.length, attempted, correct, wrong, acc };
  };

  const renderSectionGrid = () => {
    const grid = $("#mcqSecGrid");
    if (!grid) return;

    const totalStats = statsFor(allQuestions);
    const metaEl = $("#mcqOverallMeta");
    if (metaEl) {
      metaEl.innerHTML = `<strong>${allQuestions.length}</strong> total MCQs (${allNew.length} New SSSC Target + ${allQb.length} QuestionBank) · Attempted: <strong>${totalStats.attempted}</strong> · Accuracy: <strong>${totalStats.attempted ? totalStats.acc + "%" : "—"}</strong>`;
    }

    grid.innerHTML = SECTIONS.map(s => {
      const pool = getPool(s.id, sourceMode);
      const st = statsFor(pool);
      const activeCls = s.id === activeSec ? " active" : "";
      const doneCls = st.total > 0 && st.attempted === st.total ? " done" : "";
      return `<button type="button" class="mcq-sec-btn${activeCls}" data-sec="${s.id}" style="--acc:${s.acc}">
        <div class="mcq-sec-btn-top">
          <span class="mcq-sec-num">${s.num}</span>
          <span class="mcq-sec-score${doneCls}">${st.correct}/${st.total}</span>
        </div>
        <span class="mcq-sec-name">${esc(s.title)}</span>
      </button>`;
    }).join("");

    grid.querySelectorAll(".mcq-sec-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        activeSec = btn.dataset.sec;
        shuffledOrder = null;
        pendingReset = false;
        statusFilter = "all";
        if (location.hash !== "#" + activeSec) {
          history.replaceState(null, "", "#" + activeSec);
        }
        persistState();
        renderAll();
      });
    });
  };

  const badgeFor = (q) => {
    if (q.source !== "qb") return `<span class="mcq-badge mcq-badge-new">New SSSC Target</span>`;
    const t = (q.tag || "HPYQ").toUpperCase();
    if (t === "RRB") return `<span class="mcq-badge mcq-badge-rrb">RRB PYQ</span>`;
    if (t === "SSC") return `<span class="mcq-badge mcq-badge-ssc">SSC PYQ</span>`;
    return `<span class="mcq-badge mcq-badge-hpyq">HPYQ · Court Clerk</span>`;
  };

  const renderStage = () => {
    const secObj = SECTIONS.find(s => s.id === activeSec) || SECTIONS[0];
    const b = bySection.get(secObj.id) || { new: [], qb: [], all: [] };
    const pool = getPool(secObj.id, sourceMode);
    const st = statsFor(pool);

    const headEl = $("#mcqStageHead");
    if (headEl) {
      const pct = st.total > 0 ? Math.round((st.attempted / st.total) * 100) : 0;
      headEl.innerHTML = `
        <div class="mcq-stage-top">
          <div>
            <div class="mcq-stage-kicker">Section ${secObj.num} · SSSC Court Clerk Punjab</div>
            <h2 class="mcq-stage-title">${esc(secObj.title)}</h2>
            <p class="mcq-stage-sub">${esc(secObj.sub)}</p>
          </div>
          <a class="mcq-handbook-link" href="${esc(secObj.href)}">Open Handbook →</a>
        </div>
        <div class="mcq-scoreboard">
          <div class="mcq-sb-cell"><span class="mcq-sb-n">${st.attempted} / ${st.total}</span><span class="mcq-sb-l">Attempted</span></div>
          <div class="mcq-sb-cell"><span class="mcq-sb-n good">${st.correct}</span><span class="mcq-sb-l">Correct</span></div>
          <div class="mcq-sb-cell"><span class="mcq-sb-n bad">${st.wrong}</span><span class="mcq-sb-l">Wrong</span></div>
          <div class="mcq-sb-cell"><span class="mcq-sb-n">${st.attempted ? st.acc + "%" : "—"}</span><span class="mcq-sb-l">Accuracy</span></div>
        </div>
        <div class="mcq-meter" aria-label="Section completion"><div class="mcq-meter-fill" style="width:${pct}%"></div></div>
        <div class="mcq-controls">
          <div class="mcq-tabs" role="tablist" aria-label="Question set">
            <button type="button" class="mcq-pill${sourceMode === "new" ? " active" : ""}" data-mode="new">New Target (${b.new.length})</button>
            <button type="button" class="mcq-pill${sourceMode === "qb" ? " active" : ""}" data-mode="qb">QuestionBank PYQs (${b.qb.length})</button>
            <button type="button" class="mcq-pill${sourceMode === "all" ? " active" : ""}" data-mode="all">Combined (${b.all.length})</button>
          </div>
          <div class="mcq-actions">
            <button type="button" class="mcq-pill${statusFilter === "all" ? " active" : ""}" data-status="all">All</button>
            <button type="button" class="mcq-pill${statusFilter === "unanswered" ? " active" : ""}" data-status="unanswered">Unanswered</button>
            <button type="button" class="mcq-pill${statusFilter === "wrong" ? " active" : ""}" data-status="wrong">Wrong (${st.wrong})</button>
            <input type="search" id="mcqSearch" class="mcq-filter-input" placeholder="Filter questions…" value="${esc(searchQuery)}" aria-label="Filter questions in section">
            <button type="button" class="mcq-act-btn" id="mcqShuffleBtn">Shuffle</button>
            <button type="button" class="mcq-act-btn${revealAll ? " active" : ""}" id="mcqRevealBtn">${revealAll ? "Hide Key" : "Show Key"}</button>
            <button type="button" class="mcq-act-btn danger" id="mcqResetBtn">${pendingReset ? "Confirm Reset?" : "Reset Section"}</button>
          </div>
        </div>`;

      headEl.querySelectorAll("[data-mode]").forEach(btn => {
        btn.addEventListener("click", () => {
          sourceMode = btn.dataset.mode;
          shuffledOrder = null;
          pendingReset = false;
          persistState();
          renderAll();
        });
      });
      headEl.querySelectorAll("[data-status]").forEach(btn => {
        btn.addEventListener("click", () => {
          statusFilter = btn.dataset.status;
          pendingReset = false;
          renderStage();
          renderQuestions();
        });
      });
      const sInput = $("#mcqSearch", headEl);
      sInput?.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderQuestions();
      });
      $("#mcqShuffleBtn", headEl)?.addEventListener("click", () => {
        const ids = pool.map(q => q.id);
        for (let i = ids.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ids[i], ids[j]] = [ids[j], ids[i]];
        }
        shuffledOrder = ids;
        renderQuestions();
      });
      $("#mcqRevealBtn", headEl)?.addEventListener("click", () => {
        revealAll = !revealAll;
        renderStage();
        renderQuestions();
      });
      $("#mcqResetBtn", headEl)?.addEventListener("click", () => {
        if (!pendingReset) {
          pendingReset = true;
          renderStage();
          return;
        }
        for (const q of pool) delete answers[q.id];
        pendingReset = false;
        persistAnswers();
        renderAll();
      });
    }
  };

  const renderQuestions = () => {
    const listEl = $("#mcqList");
    if (!listEl) return;

    let pool = getPool(activeSec, sourceMode).slice();
    if (shuffledOrder && shuffledOrder.length) {
      const rank = new Map(shuffledOrder.map((id, i) => [id, i]));
      pool.sort((a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999));
    }

    const ql = searchQuery.trim().toLowerCase();
    const filtered = pool.filter(q => {
      const hasAns = Object.prototype.hasOwnProperty.call(answers, q.id);
      if (statusFilter === "unanswered" && hasAns) return false;
      if (statusFilter === "wrong" && (!hasAns || answers[q.id] === q.ans)) return false;
      if (ql) {
        const blob = (q.q + " " + q.opts.join(" ") + " " + (q.meta || "") + " " + (q.exp || "")).toLowerCase();
        if (!blob.includes(ql)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="mcq-empty">No questions match the current filter. Switch filter tabs or clear your search.</div>`;
    } else {
      const LETTERS = ["A", "B", "C", "D"];
      listEl.innerHTML = filtered.map((q, idx) => {
        const chosen = Object.prototype.hasOwnProperty.call(answers, q.id) ? answers[q.id] : null;
        const isAnswered = chosen !== null;
        const isRevealed = isAnswered || revealAll;
        const isRight = isAnswered && chosen === q.ans;

        const cardCls = isAnswered
          ? (isRight ? "mcq-card is-revealed answered-right" : "mcq-card is-revealed answered-wrong")
          : (revealAll ? "mcq-card is-revealed" : "mcq-card");

        const optsHtml = q.opts.map((opt, oi) => {
          let optCls = "mcq-opt";
          let status = "";
          if (isRevealed) {
            if (oi === q.ans) {
              optCls += " opt-correct";
              status = "✓ Correct";
            } else if (isAnswered && oi === chosen) {
              optCls += " opt-wrong";
              status = "✗ Your pick";
            } else {
              optCls += " opt-dim";
            }
          }
          return `<button type="button" class="${optCls}" data-qid="${esc(q.id)}" data-oi="${oi}" ${isAnswered ? "disabled" : ""}>
            <span class="mcq-opt-key">${LETTERS[oi]}</span>
            <span class="mcq-opt-text">${esc(opt)}</span>
            ${status ? `<span class="mcq-opt-status">${status}</span>` : ""}
          </button>`;
        }).join("");

        const expHtml = isRevealed && q.exp
          ? `<div class="mcq-exp"><span class="mcq-exp-label">${isAnswered ? (isRight ? "Correct" : "Explanation") : "Answer Key"}</span>${esc(q.exp)}</div>`
          : "";

        return `<article class="${cardCls}" id="q-${esc(q.id)}">
          <div class="mcq-card-meta">
            <span class="mcq-qnum">Q.${String(idx + 1).padStart(2, "0")}</span>
            <div class="mcq-badges">
              ${badgeFor(q)}
              ${q.meta ? `<span class="mcq-topic-tag">${esc(q.meta)}</span>` : ""}
            </div>
          </div>
          <p class="mcq-stem">${q.q}</p>
          <div class="mcq-opts">${optsHtml}</div>
          ${expHtml}
        </article>`;
      }).join("");

      listEl.querySelectorAll(".mcq-opt").forEach(btn => {
        btn.addEventListener("click", () => {
          const qid = btn.dataset.qid;
          const oi = Number(btn.dataset.oi);
          if (Object.prototype.hasOwnProperty.call(answers, qid)) return;
          answers[qid] = oi;
          pendingReset = false;
          persistAnswers();
          renderSectionGrid();
          renderStage();
          renderQuestions();
        });
      });
    }

    // Bottom section prev/next navigation
    const secIdx = SECTIONS.findIndex(s => s.id === activeSec);
    const prevSec = secIdx > 0 ? SECTIONS[secIdx - 1] : null;
    const nextSec = secIdx < SECTIONS.length - 1 ? SECTIONS[secIdx + 1] : null;
    const navEl = $("#mcqFooterNav");
    if (navEl) {
      navEl.innerHTML = `
        <div>${prevSec ? `<button type="button" class="mcq-act-btn" data-jump="${prevSec.id}">← ${prevSec.num}. ${esc(prevSec.title)}</button>` : ""}</div>
        <div>${nextSec ? `<button type="button" class="mcq-act-btn" data-jump="${nextSec.id}">${nextSec.num}. ${esc(nextSec.title)} →</button>` : ""}</div>`;
      navEl.querySelectorAll("[data-jump]").forEach(b => {
        b.addEventListener("click", () => {
          activeSec = b.dataset.jump;
          shuffledOrder = null;
          pendingReset = false;
          statusFilter = "all";
          history.replaceState(null, "", "#" + activeSec);
          persistState();
          renderAll();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    }
  };

  const renderAll = () => {
    renderSectionGrid();
    renderStage();
    renderQuestions();
  };

  window.addEventListener("hashchange", () => {
    const h = (location.hash || "").replace(/^#/, "");
    if (SECTIONS.some(s => s.id === h) && h !== activeSec) {
      activeSec = h;
      shuffledOrder = null;
      statusFilter = "all";
      persistState();
      renderAll();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAll);
  } else {
    renderAll();
  }
})();
