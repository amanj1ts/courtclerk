(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- deep links: land on the target immediately ---------- */
  const jumpToHash = () => {
    if (!location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    el.scrollIntoView();
    html.style.scrollBehavior = prev;
  };
  if (document.readyState === "complete") jumpToHash();
  else window.addEventListener("load", jumpToHash, { once: true });

  /* ---------- collapsible sidebar & mobile nav ---------- */
  const root = document.documentElement;
  const sidebar = $("#sidebar");
  const scrim = $("#navScrim");
  const navToggle = $("#navToggle");
  const mqMobile = window.matchMedia("(max-width: 900px)");
  const isMobile = () => mqMobile.matches;

  const getPref = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const setPref = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  if (getPref("sssc-sidebar") === "collapsed") {
    root.classList.add("sidebar-collapsed");
  }

  const syncNavButton = () => {
    if (!navToggle) return;
    const open = isMobile()
      ? Boolean(sidebar?.classList.contains("open"))
      : !root.classList.contains("sidebar-collapsed");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    const label = open ? "Hide left pane" : "Show left pane";
    navToggle.setAttribute("aria-label", label);
    navToggle.setAttribute("title", `${label} ([)`);
  };

  const closeNav = () => {
    sidebar?.classList.remove("open");
    scrim?.classList.remove("open");
    syncNavButton();
  };

  const toggleSidebar = () => {
    if (isMobile()) {
      const open = sidebar?.classList.toggle("open");
      scrim?.classList.toggle("open", Boolean(open));
    } else {
      root.classList.add("sidebar-anim");
      const collapsed = root.classList.toggle("sidebar-collapsed");
      setPref("sssc-sidebar", collapsed ? "collapsed" : "expanded");
    }
    syncNavButton();
  };

  navToggle?.addEventListener("click", toggleSidebar);
  scrim?.addEventListener("click", closeNav);
  $$("#sidebar a").forEach(a => a.addEventListener("click", () => {
    if (isMobile()) closeNav();
  }));
  mqMobile.addEventListener?.("change", () => {
    if (!isMobile()) closeNav();
    else syncNavButton();
  });
  document.addEventListener("keydown", (e) => {
    const active = document.activeElement;
    const inField = active && (/INPUT|TEXTAREA|SELECT/.test(active.tagName) || active.isContentEditable);
    if (e.key === "[" && !e.ctrlKey && !e.metaKey && !e.altKey && !inField) {
      e.preventDefault();
      toggleSidebar();
    }
  });
  syncNavButton();

  /* ---------- density ---------- */
  const densityBtn = $("#densityBtn");
  const saved = localStorage.getItem("sssc-density");
  if (saved === "comfortable") document.documentElement.classList.add("comfortable");
  densityBtn?.addEventListener("click", () => {
    const on = document.documentElement.classList.toggle("comfortable");
    localStorage.setItem("sssc-density", on ? "comfortable" : "dense");
  });

  /* ---------- reading progress ---------- */
  const bar = $("#progress");
  const onScroll = () => {
    if (!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = h > 0 ? `${Math.min(100, (window.scrollY / h) * 100)}%` : "0%";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- toc scrollspy ---------- */
  const chapters = $$("[data-chapter]");
  const tocLinks = new Map();
  $$(".toc-item").forEach(a => tocLinks.set(a.getAttribute("href").slice(1), a));
  if ("IntersectionObserver" in window && chapters.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          tocLinks.forEach(a => a.classList.remove("current"));
          tocLinks.get(en.target.id)?.classList.add("current");
        }
      });
    }, { rootMargin: "-72px 0px -70% 0px", threshold: 0 });
    chapters.forEach(c => io.observe(c));
  }

  /* ---------- search ---------- */
  const input = $("#search");
  const panel = $("#searchPanel");
  if (!input || !panel) return;

  let localIndex = null;
  let globalIndex = null;
  let loadingGlobal = false;

  const sectionOf = (el) => {
    const ch = el.closest("[data-chapter]");
    const h = ch?.querySelector(".ch-title");
    const sec = el.closest(".chapter-body")?.querySelectorAll(".sec-h");
    let label = h ? h.textContent.trim() : "";
    // nearest preceding section heading
    if (sec && sec.length) {
      let best = "";
      for (const s of sec) {
        if (s.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) {
          best = s.textContent.trim().replace(/^(\d{1,2})(?=[A-Z])/, "$1 ");
        }
      }
      if (best) label += " · " + best;
    }
    return label.replace(/\s+/g, " ").slice(0, 110);
  };

  const buildLocal = () => {
    localIndex = [];
    const seen = new Set();
    $$(".chapter-body p, .chapter-body li, .chapter-body td, .chapter .ch-title, .chapter .ch-sub").forEach(el => {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (text.length < 12 || seen.has(text)) return;
      seen.add(text);
      localIndex.push({ el, text, label: sectionOf(el) });
    });
  };

  const loadGlobal = () => {
    if (globalIndex || loadingGlobal) return;
    loadingGlobal = true;
    fetch("assets/search-index.json", { cache: "no-store" })
      .then(r => r.ok ? r.json() : [])
      .then(d => {
        globalIndex = d; loadingGlobal = false;
        if (input.value.trim().length >= 2) render();
      })
      .catch(() => { globalIndex = []; loadingGlobal = false; });
  };

  const snippet = (text, q, len = 130) => {
    const i = text.toLowerCase().indexOf(q);
    const start = Math.max(0, i - 45);
    let s = text.slice(start, start + len);
    if (start > 0) s = "…" + s;
    if (start + len < text.length) s += "…";
    const safe = s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const escQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(escQ, "ig"), m => `<mark class="hit">${m}</mark>`);
  };

  let timer = null;
  const render = () => {
    const q = input.value.trim();
    if (q.length < 2) { panel.hidden = true; panel.innerHTML = ""; return; }
    if (!localIndex) buildLocal();
    loadGlobal();
    const ql = q.toLowerCase();
    const rows = [];
    for (let idx = 0; idx < localIndex.length && rows.length < 26; idx++) {
      const e = localIndex[idx];
      if (e.text.toLowerCase().includes(ql)) rows.push({ ...e, idx });
    }
    const gl = (globalIndex || []).filter(e => e.t.toLowerCase().includes(ql)).slice(0, 18);
    let html = `<div class="search-inner">`;
    if (!rows.length && !gl.length) {
      html += `<div class="sr-empty">No matches for “${q.replace(/[<>&]/g, "")}”. Try a shorter term.</div>`;
    }
    if (rows.length) {
      html += `<div class="sr-meta">On this page</div>`;
      for (const r of rows) {
        html += `<a class="sr-item" href="#${r.el.id || ""}" data-i="${r.idx}">
          <span class="sr-meta">${r.label}</span>
          <span class="sr-title">${snippet(r.text, q)}</span></a>`;
      }
    }
    if (gl.length) {
      html += `<div class="sr-meta" style="margin-top:10px">Across the library</div>`;
      for (const r of gl) {
        html += `<a class="sr-item" href="${r.u}">
          <span class="sr-meta">${r.s} · ${r.k}</span>
          <span class="sr-title">${snippet(r.t, q)}</span></a>`;
      }
    }
    html += `</div>`;
    panel.innerHTML = html;
    panel.hidden = false;
    panel.querySelectorAll("a.sr-item[data-i]").forEach(a => {
      a.addEventListener("click", (ev) => {
        const item = localIndex[+a.dataset.i];
        if (!item) return;
        ev.preventDefault();
        panel.hidden = true;
        if (item.el.id) location.hash = item.el.id;
        else {
          item.el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        item.el.classList.remove("flash");
        void item.el.offsetWidth;
        item.el.classList.add("flash");
      });
    });
  };

  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  input.addEventListener("focus", () => { if (input.value.trim().length >= 2) render(); });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && e.target !== input) panel.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); input.focus(); input.select();
    }
    if (e.key === "Escape") { panel.hidden = true; input.blur(); closeNav(); }
  });
})();
