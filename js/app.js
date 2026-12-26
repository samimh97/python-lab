/* Python Lab: routing, pages, editors, exercises and progress. */
(function () {
  "use strict";

  // ---------- small helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid);
    return n;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  // ---------- progress (saved in this browser) ----------
  // Guest progress lives under GUEST_KEY; a signed-in account caches its progress
  // under GUEST_KEY + ".u." + uid (js/cloud.js keeps that in sync with the server).
  const GUEST_KEY = "pythonlab.v1";
  const THEME_KEY = "pythonlab.theme";
  const readJSON = (key) => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (_) { return null; } };
  const Store = {
    key: GUEST_KEY,
    data: Sync.empty(),
    listeners: new Set(),
    load(key) {
      this.key = key;
      this.data = Sync.normalise(readJSON(key));
    },
    write() {
      try { localStorage.setItem(this.key, JSON.stringify(this.data)); return true; }
      catch (_) { toast("Couldn't save progress: browser storage is full or disabled."); return false; }
    },
    save() {
      if (this.write()) this.listeners.forEach((fn) => fn());
    },
    touch(field, id) {   // record when something changed, so devices can be merged
      const now = Date.now();
      if (id == null) this.data[field] = now; else this.data[field][id] = now;
    },
    // replace progress with a merged copy (from the server); true if solved/last changed
    apply(progress) {
      const before = JSON.stringify([Object.keys(this.data.solved).sort(), this.data.last]);
      this.data = Sync.normalise(progress);
      this.write();
      return before !== JSON.stringify([Object.keys(this.data.solved).sort(), this.data.last]);
    },
  };
  // migrate the theme out of the old progress object
  (() => { const old = readJSON(GUEST_KEY); if (old && old.theme && !localStorage.getItem(THEME_KEY)) localStorage.setItem(THEME_KEY, old.theme); })();
  const lastUid = localStorage.getItem("pythonlab.lastUid");
  Store.load(lastUid ? `${GUEST_KEY}.u.${lastUid}` : GUEST_KEY);   // optimistic: restore the last account's cache
  const saveSoon = debounce(() => Store.save(), 400);

  // ---------- theme ----------
  function applyTheme() {
    const t = localStorage.getItem(THEME_KEY) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = t;
    const b = $("#theme-btn");
    if (b) b.textContent = t === "dark" ? "☀️" : "🌙";
  }

  // ---------- markdown ----------
  const md = new marked.Marked({
    gfm: true,
    renderer: {
      code(token) {
        const info = (token.lang || "").trim().split(/\s+/);
        const lang = info[0];
        if (lang === "python" && info[1] !== "static") {
          const sm = /stdin=(\S+)/.exec(token.lang || "");
          const stdin = sm ? sm[1].split(",").join("\n") : "";
          return `<div class="cell-slot" data-code="${encodeURIComponent(token.text)}" data-stdin="${encodeURIComponent(stdin)}"></div>`;
        }
        if (lang === "python") return `<pre class="static-code">${esc(token.text)}</pre>`;
        const cls = lang === "output" ? "out static-out" : "static-text";
        return `<pre class="${cls}">${esc(token.text)}</pre>`;
      },
      link(token) {
        const ext = /^https?:/.test(token.href);
        return `<a href="${esc(token.href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${this.parser.parseInline(token.tokens)}</a>`;
      },
    },
  });
  const renderMd = (s) => md.parse(s || "");
  // syntax-colour plain ```python static blocks inside an element
  function colorize(root) {
    root.querySelectorAll("pre.static-code:not(.cm-s-default)").forEach((pre) => {
      const code = pre.textContent;
      pre.textContent = "";
      pre.classList.add("cm-s-default");
      CodeMirror.runMode(code, "python", pre);
    });
  }

  // ---------- course data ----------
  let COURSE = null; // { parts, chapters:[{...meta, n, parsed}] }

  async function loadCourse() {
    const manifest = await (await fetch("content/chapters.json")).json();
    const chapters = await Promise.all(manifest.chapters.map(async (c, idx) => {
      const text = await (await fetch(`content/${c.id}.md`)).text();
      return Object.assign({}, c, { n: idx + 1, parsed: Content.parseChapter(c.id, text) });
    }));
    COURSE = { parts: manifest.parts, chapters };
  }

  const chapterById = (id) => COURSE.chapters.find((c) => c.id === id);
  const chapterStats = (ch) => {
    const total = ch.parsed.exercises.length;
    const done = ch.parsed.exercises.filter((e) => Store.data.solved[e.id]).length;
    return { total, done };
  };
  const courseStats = () => COURSE.chapters.reduce((a, ch) => {
    const s = chapterStats(ch); a.total += s.total; a.done += s.done; return a;
  }, { total: 0, done: 0 });

  // ---------- editors ----------
  const editors = new Set();
  function makeEditor(parent, value, opts = {}) {
    const cm = CodeMirror(parent, {
      value, mode: "python", lineNumbers: opts.lineNumbers !== false, indentUnit: 4, tabSize: 4,
      indentWithTabs: false, matchBrackets: true, autoCloseBrackets: true, readOnly: !!opts.readOnly,
      viewportMargin: Infinity, lineWrapping: false,
      extraKeys: {
        Tab: (c) => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"),
        "Shift-Tab": (c) => c.indentSelection("subtract"),
        "Ctrl-Enter": () => opts.onRun && opts.onRun(), "Cmd-Enter": () => opts.onRun && opts.onRun(),
        "Shift-Ctrl-Enter": () => opts.onCheck && opts.onCheck(), "Shift-Cmd-Enter": () => opts.onCheck && opts.onCheck(),
        "Ctrl-/": "toggleComment", "Cmd-/": "toggleComment",
      },
    });
    editors.add(cm);
    cm.on("change", () => clearErrorLine(cm));
    return cm;
  }
  function markErrorLine(cm, line) {
    clearErrorLine(cm);
    if (!line || line < 1 || line > cm.lineCount()) return;
    cm._errLine = cm.addLineClass(line - 1, "background", "cm-error-line");
  }
  function clearErrorLine(cm) {
    if (cm._errLine) { cm.removeLineClass(cm._errLine, "background", "cm-error-line"); cm._errLine = null; }
  }

  // ---------- output panel ----------
  function makeOutput() {
    const box = el("div", { class: "out-wrap", hidden: true });
    const status = el("div", { class: "out-status" });
    const pre = el("pre", { class: "out" });
    const figs = el("div", { class: "figs" });
    box.append(status, pre, figs);
    let size = 0;
    const LIMIT = 200000;
    const api = {
      el: box,
      reset() { box.hidden = false; pre.textContent = ""; figs.textContent = ""; size = 0; status.textContent = ""; pre.classList.remove("empty"); },
      status(text) { status.textContent = text || ""; },
      append(text, cls) {
        if (size > LIMIT) return;
        size += text.length;
        if (size > LIMIT) text += "\n… (output truncated)";
        pre.append(cls ? el("span", { class: cls }, text) : document.createTextNode(text));
      },
      setOutput(text) {
        pre.textContent = "";
        size = 0;
        if (text) api.append(text);
      },
      showError(err) {
        const block = el("span", { class: "err" }, (pre.textContent && !pre.textContent.endsWith("\n") ? "\n" : "") + err.text + "\n");
        pre.append(block);
        if (err.hint) pre.append(el("span", { class: "err-hint" }, "💡 " + err.hint.replace(/`/g, "") + "\n"));
      },
      showFigures(list) {
        for (const b64 of list || []) figs.append(el("img", { src: "data:image/png;base64," + b64, alt: "Plot made by your code" }));
      },
      finish() {
        if (!pre.textContent && !figs.children.length) { pre.classList.add("empty"); pre.textContent = "(no output: your code ran but didn't print anything)"; }
      },
    };
    return api;
  }

  // run code and stream into an output panel; returns the result
  async function runInto(out, code, { stdin = "", setup = "", tests = [], button } = {}) {
    out.reset();
    let streamed = false;
    if (button) setRunning(button, true);
    const res = await PyRunner.run({
      code, stdin, setup, tests,
      onQueued: (waiting) => out.status(waiting ? (PyRunner.state === "loading" ? "Starting Python (first time takes a few seconds)…" : "Waiting…") : ""),
      onStatus: (t) => out.status(t.replace(/^Loading /, "Loading library: ").replace(/,.*$/, "") + " (first time only)…"),
      onStarted: () => out.status("Running…"),
      onStdout: (t) => { streamed = true; out.append(t); },
      onStderr: (t) => out.append(t, "stderr"),
    });
    if (button) setRunning(button, false);
    out.status("");
    if (res.output != null && (streamed || res.output)) {
      const stderrNodes = [...out.el.querySelectorAll(".stderr")].map((n) => n.textContent).join("");
      out.setOutput(res.output);
      if (stderrNodes) out.append(stderrNodes, "stderr");
    }
    if (res.error) out.showError(res.error);
    out.showFigures(res.figures);
    out.finish();
    return res;
  }

  function setRunning(button, on) {
    if (on) {
      button._label = button.innerHTML;
      button.innerHTML = "■ Stop";
      button.classList.add("stop");
      button._stop = true;
    } else {
      button.innerHTML = button._label || button.innerHTML;
      button.classList.remove("stop");
      button._stop = false;
    }
  }

  function inputBox(initial, code) {
    const ta = el("textarea", { class: "stdin", rows: 3, spellcheck: "false",
      placeholder: "Values for input(), one per line" });
    ta.value = initial || "";
    const wrap = el("details", { class: "stdin-wrap" }, el("summary", {}, "⌨️ Input for input()"), ta);
    if (initial || /\binput\s*\(/.test(code || "")) wrap.open = true;
    return { wrap, ta };
  }

  // ---------- lesson code cell ----------
  function mountCell(slot) {
    const code = decodeURIComponent(slot.dataset.code);
    const wrap = el("div", { class: "cell" });
    const edHost = el("div", { class: "cell-editor" });
    const out = makeOutput();
    const io = inputBox(decodeURIComponent(slot.dataset.stdin || ""), code);
    const runBtn = el("button", { class: "btn run", title: "Run (Ctrl+Enter)" }, "▶ Run");
    const resetBtn = el("button", { class: "btn ghost small", title: "Put the original example back" }, "↺");
    const cm = makeEditor(edHost, code, { onRun: () => go() });
    async function go() {
      if (runBtn._stop) { PyRunner.stop(); return; }
      const res = await runInto(out, cm.getValue(), { stdin: io.ta.value, button: runBtn });
      if (res.error) markErrorLine(cm, res.error.line);
    }
    runBtn.onclick = go;
    resetBtn.onclick = () => { cm.setValue(code); out.el.hidden = true; };
    const showInput = /\binput\s*\(/.test(code);
    wrap.append(edHost, el("div", { class: "cell-bar" }, runBtn, resetBtn, el("span", { class: "kbd-hint" }, "Ctrl+Enter")));
    if (showInput) wrap.append(io.wrap);
    wrap.append(out.el);
    slot.replaceWith(wrap);
    setTimeout(() => cm.refresh(), 0);
  }

  // ---------- exercise card ----------
  const CHEERS = ["Brilliant!", "Nailed it!", "Pythonic!", "You're on fire!", "Flawless!", "Superb!", "Great work!", "Ship it!"];

  function mountExercise(slot, ch, ex, idx) {
    const solved = () => !!Store.data.solved[ex.id];
    const card = el("section", { class: "exercise" + (solved() ? " solved" : ""), id: "ex-" + ex.slug });
    const badge = el("span", { class: "solved-badge" }, "✓ Solved");
    const stars = "★".repeat(ex.stars) + "☆".repeat(3 - ex.stars);
    card.append(el("header", { class: "ex-head" },
      el("div", {}, el("div", { class: "ex-kicker" }, `Exercise ${ch.n}.${idx + 1}`, el("span", { class: "stars", title: ["", "Warm-up", "Practice", "Challenge"][ex.stars] }, stars)),
                    el("h3", {}, ex.title)), badge));
    card.append(el("div", { class: "ex-story prose", html: renderMd(ex.story) }));

    const edHost = el("div", { class: "ex-editor" });
    const saved = Store.data.code[ex.id];
    const io = inputBox(ex.stdin, ex.starter);
    const out = makeOutput();
    const results = el("ul", { class: "checks", hidden: true });
    const banner = el("div", { class: "ex-banner", hidden: true });
    const hintsBox = el("div", { class: "hints" });
    const solBox = el("div", { class: "solution", hidden: true });

    const runBtn = el("button", { class: "btn run", title: "Run (Ctrl+Enter)" }, "▶ Run");
    const checkBtn = el("button", { class: "btn check", title: "Check your answer (Ctrl+Shift+Enter)" }, "✓ Check");
    const hintBtn = el("button", { class: "btn ghost" }, "💡 Hint");
    const solBtn = el("button", { class: "btn ghost" }, "👁 Solution");
    const resetBtn = el("button", { class: "btn ghost", title: "Start again from the starter code" }, "↺ Reset");

    const cm = makeEditor(edHost, saved != null ? saved : ex.starter, { onRun: () => doRun(), onCheck: () => doCheck() });
    cm.on("change", () => { Store.data.code[ex.id] = cm.getValue(); Store.touch("codeTs", ex.id); saveSoon(); });

    async function doRun() {
      if (runBtn._stop || checkBtn._stop) { PyRunner.stop(); return; }
      results.hidden = true;
      const res = await runInto(out, cm.getValue(), { stdin: io.ta.value, setup: ex.setup, button: runBtn });
      if (res.error) markErrorLine(cm, res.error.line);
    }

    async function doCheck() {
      if (runBtn._stop || checkBtn._stop) { PyRunner.stop(); return; }
      banner.hidden = true;
      results.hidden = true;
      const res = await runInto(out, cm.getValue(), { stdin: ex.stdin, setup: ex.setup, tests: ex.tests, button: checkBtn });
      if (res.error) markErrorLine(cm, res.error.line);
      if (res.stopped) return;
      results.textContent = "";
      results.hidden = false;
      let firstFail = true;
      for (const t of res.tests) {
        const li = el("li", { class: t.passed ? "pass" : "fail" }, el("span", { class: "mark" }, t.passed ? "✓" : "✗"), el("span", {}, t.name));
        if (!t.passed && t.message && firstFail) li.append(el("div", { class: "why" }, t.message));
        if (!t.passed) firstFail = false;
        results.append(li);
      }
      const passed = res.tests.length > 0 && res.tests.every((t) => t.passed);
      if (passed) {
        const wasSolved = solved();
        Store.data.solved[ex.id] = Date.now();
        Store.save();
        card.classList.add("solved", "pop");
        setTimeout(() => card.classList.remove("pop"), 900);
        const st = chapterStats(ch);
        banner.className = "ex-banner good";
        banner.innerHTML = `🎉 <b>${CHEERS[Math.floor(Math.random() * CHEERS.length)]}</b> All ${res.tests.length} checks passed.` +
          (st.done === st.total && !wasSolved ? ` <span class="chapter-done">Chapter ${ch.n} complete!</span>` : "");
        banner.hidden = false;
        if (!wasSolved) { confetti(card); refreshSidebar(); }
      } else {
        const n = res.tests.filter((t) => !t.passed).length;
        banner.className = "ex-banner bad";
        banner.textContent = res.error ? "Your code stopped with an error. Read the message above, fix it, and check again."
          : `${n} check${n === 1 ? "" : "s"} still failing. Read the first ✗ message, adjust your code, and try again.`;
        banner.hidden = false;
      }
    }

    let hintsShown = 0;
    const showHints = (n) => {
      hintsBox.textContent = "";
      for (let k = 0; k < n; k++) hintsBox.append(el("div", { class: "hint prose", html: `<b>Hint ${k + 1}.</b> ` + renderMd(ex.hints[k]) }));
      colorize(hintsBox);
      hintsShown = n;
      hintBtn.textContent = n >= ex.hints.length ? "💡 No more hints" : `💡 Hint (${n}/${ex.hints.length})`;
      hintBtn.disabled = n >= ex.hints.length;
    };
    hintBtn.onclick = () => {
      showHints(Math.min(ex.hints.length, hintsShown + 1));
      Store.data.hints[ex.id] = hintsShown; Store.touch("hintsTs", ex.id); saveSoon();
    };
    if (!ex.hints.length) hintBtn.hidden = true;
    else if (Store.data.hints[ex.id]) showHints(Math.min(ex.hints.length, Store.data.hints[ex.id]));

    let solArmed = false;
    solBtn.onclick = () => {
      if (!solBox.hidden) { solBox.hidden = true; solBtn.textContent = "👁 Solution"; return; }
      if (!solArmed && !solved()) {
        solArmed = true;
        solBtn.textContent = "Sure? Click again";
        setTimeout(() => { solArmed = false; if (solBox.hidden) solBtn.textContent = "👁 Solution"; }, 3500);
        return;
      }
      solBox.textContent = "";
      const host = el("div", {});
      solBox.append(el("div", { class: "sol-head" }, el("b", {}, "One possible solution"),
        el("button", { class: "btn ghost small", onclick: () => { cm.setValue(ex.solution); solBox.hidden = true; solBtn.textContent = "👁 Solution"; } }, "Copy into my editor")), host);
      solBox.hidden = false;
      makeEditor(host, ex.solution, { readOnly: true });
      solBtn.textContent = "Hide solution";
    };
    if (!ex.solution) solBtn.hidden = true;

    let resetArmed = false;
    resetBtn.onclick = () => {
      if (!resetArmed) { resetArmed = true; resetBtn.textContent = "Erase my code?"; setTimeout(() => { resetArmed = false; resetBtn.textContent = "↺ Reset"; }, 3000); return; }
      cm.setValue(ex.starter); Store.data.code[ex.id] = ex.starter; Store.touch("codeTs", ex.id); Store.save();
      resetBtn.textContent = "↺ Reset"; resetArmed = false;
    };

    runBtn.onclick = doRun;
    checkBtn.onclick = doCheck;
    card.append(edHost,
      el("div", { class: "ex-bar" }, runBtn, checkBtn, hintBtn, solBtn, resetBtn, el("span", { class: "kbd-hint" }, "Ctrl+Enter run · Ctrl+Shift+Enter check")),
      io.wrap, out.el, results, banner, hintsBox, solBox);
    if (!/\binput\s*\(/.test(ex.starter + ex.solution) && !ex.stdin) io.wrap.hidden = true;
    slot.replaceWith(card);
    setTimeout(() => cm.refresh(), 0);
  }

  // tiny confetti burst
  function confetti(anchor) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = anchor.getBoundingClientRect();
    const colors = ["#3b7dd8", "#f2c230", "#2fb36d", "#e2557b", "#8b5cf6"];
    for (let i = 0; i < 36; i++) {
      const p = el("i", { class: "confetti" });
      p.style.left = r.left + r.width / 2 + "px";
      p.style.top = Math.max(60, r.top + 40) + "px";
      p.style.background = colors[i % colors.length];
      p.style.setProperty("--dx", (Math.random() * 2 - 1) * 260 + "px");
      p.style.setProperty("--dy", -(Math.random() * 220 + 60) + "px");
      p.style.setProperty("--rot", Math.random() * 720 + "deg");
      document.body.append(p);
      setTimeout(() => p.remove(), 1300);
    }
  }

  function toast(msg) {
    const t = el("div", { class: "toast" }, msg);
    document.body.append(t);
    setTimeout(() => t.classList.add("show"), 10);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 3200);
  }

  // ---------- sidebar ----------
  function buildSidebar() {
    const nav = $("#chapters");
    nav.textContent = "";
    for (const part of COURSE.parts) {
      const list = el("ol", { class: "ch-list" });
      for (const ch of COURSE.chapters.filter((c) => c.part === part.n)) {
        const s = chapterStats(ch);
        list.append(el("li", {}, el("a", { href: `#/learn/${ch.id}`, "data-ch": ch.id, class: s.total && s.done === s.total ? "complete" : "" },
          el("span", { class: "ch-n" }, String(ch.n).padStart(2, "0")),
          el("span", { class: "ch-t" }, ch.title),
          el("span", { class: "ch-p", title: `${s.done} of ${s.total} exercises solved` }, s.total && s.done === s.total ? "✓" : `${s.done}/${s.total}`))));
      }
      nav.append(el("div", { class: "part" }, el("div", { class: "part-t" }, `Part ${part.n} · ${part.title}`), list));
    }
    const st = courseStats();
    $("#side-progress").innerHTML = `<div class="bar"><i style="width:${st.total ? (100 * st.done / st.total) : 0}%"></i></div><span>${st.done} / ${st.total} exercises solved</span>`;
    highlightSidebar();
  }
  const refreshSidebar = () => buildSidebar();
  function highlightSidebar() {
    const cur = (location.hash.match(/^#\/learn\/([^/]+)/) || [])[1];
    document.querySelectorAll("#chapters a").forEach((a) => a.classList.toggle("active", a.dataset.ch === cur));
    const pg = location.hash.startsWith("#/playground");
    document.querySelectorAll(".topnav a").forEach((a) => a.classList.toggle("active", pg ? a.dataset.nav === "pg" : (!cur && a.dataset.nav === "home")));
  }

  // ---------- pages ----------
  function pageHome() {
    const st = courseStats();
    const last = Store.data.last && chapterById(Store.data.last);
    const firstUnsolved = COURSE.chapters.find((c) => { const s = chapterStats(c); return s.done < s.total; });
    const target = last || firstUnsolved || COURSE.chapters[0];
    const pct = st.total ? Math.round(100 * st.done / st.total) : 0;
    const main = el("div", { class: "home" });
    main.append(el("section", { class: "hero" },
      el("div", { class: "hero-text" },
        el("h1", {}, "Learn Python, ", el("span", { class: "hl" }, "from zero to data science")),
        el("p", { class: "lead" }, "Short lessons, live code you can edit and run, and puzzle-style exercises that check your answers instantly. Everything runs right here in your browser, on your phone too. No install needed."),
        el("div", { class: "hero-cta" },
          el("a", { class: "btn run big", href: `#/learn/${target.id}` }, st.done ? `Continue: Chapter ${target.n} →` : "Start Chapter 1 →"),
          el("a", { class: "btn ghost big", href: "#/playground" }, "Open Playground"))),
      el("div", { class: "hero-card" },
        el("div", { class: "ring", style: `--p:${pct}` }, el("b", {}, pct + "%")),
        el("div", {}, el("div", { class: "big-num" }, `${st.done} / ${st.total}`), el("div", { class: "muted" }, "exercises solved"),
          el("div", { class: "muted small" }, `${COURSE.chapters.filter((c) => { const s = chapterStats(c); return s.total && s.done === s.total; }).length} of ${COURSE.chapters.length} chapters complete`)))));

    for (const part of COURSE.parts) {
      const grid = el("div", { class: "grid" });
      for (const ch of COURSE.chapters.filter((c) => c.part === part.n)) {
        const s = chapterStats(ch);
        grid.append(el("a", { class: "ch-card" + (s.total && s.done === s.total ? " complete" : ""), href: `#/learn/${ch.id}` },
          el("div", { class: "ch-emoji" }, ch.emoji || "📘"),
          el("div", { class: "ch-body" }, el("div", { class: "ch-num" }, `Chapter ${ch.n}`), el("h3", {}, ch.title), el("p", {}, ch.summary)),
          el("div", { class: "ch-foot" }, el("div", { class: "bar" }, el("i", { style: `width:${s.total ? 100 * s.done / s.total : 0}%` })), el("span", {}, `${s.done}/${s.total}`))));
      }
      main.append(el("section", { class: "part-sec" }, el("h2", {}, el("span", { class: "part-badge" }, `Part ${part.n}`), part.title), el("p", { class: "muted" }, part.blurb), grid));
    }

    main.append(el("section", { class: "how" },
      el("h2", {}, "How it works"),
      el("div", { class: "how-grid" },
        el("div", {}, el("b", {}, "▶ Run"), el("p", {}, "Every code box is a real Python 3 editor. Change anything and press Run (or Ctrl+Enter).")),
        el("div", {}, el("b", {}, "✓ Check"), el("p", {}, "Exercises come with automatic checks. Pass them all to mark the exercise solved.")),
        el("div", {}, el("b", {}, "💡 Hints"), el("p", {}, "Stuck? Open the hints one at a time before peeking at a solution.")),
        el("div", {}, el("b", {}, "💾 Progress"), el("p", {}, "Your code and progress are saved in this browser. Use Export / Import below to move them to another device.")))));

    const fileIn = el("input", { type: "file", accept: "application/json,.json", hidden: true });
    fileIn.onchange = async () => {
      const f = fileIn.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!data || typeof data.solved !== "object") throw new Error("not a progress file");
        const incoming = Sync.normalise(data);
        const now = Date.now();
        for (const id of Object.keys(incoming.code)) incoming.codeTs[id] = incoming.codeTs[id] || now;
        for (const id of Object.keys(incoming.solved)) incoming.solved[id] = Math.max(incoming.solved[id] || now, incoming.resetAt || 0, Store.data.resetAt || 0);
        incoming.resetAt = 0;
        Store.data = Sync.merge(Store.data, incoming); Store.save(); toast("Progress imported ✓"); route();
      } catch (e) { toast("That file isn't a Python Lab progress file."); }
    };
    let resetArmed = false;
    const resetBtn = el("button", { class: "btn ghost danger" }, "Reset all progress");
    resetBtn.onclick = () => {
      if (!resetArmed) { resetArmed = true; resetBtn.textContent = "Really erase everything?"; setTimeout(() => { resetArmed = false; resetBtn.textContent = "Reset all progress"; }, 3500); return; }
      Store.data = Sync.empty();
      Store.data.resetAt = Date.now();
      Store.save(); toast("Progress reset"); route();
    };
    const account = window.CloudUI ? window.CloudUI.homeNote() : null;
    main.append(el("section", { class: "tools" },
      el("h2", {}, "Your progress"),
      account || el("p", { class: "muted" }, "Progress lives in this browser only. To continue on another phone or computer, export it here and import it there."),
      el("div", { class: "tool-row" },
        el("button", { class: "btn ghost", onclick: () => {
          const blob = new Blob([JSON.stringify(Store.data, null, 1)], { type: "application/json" });
          const a = el("a", { href: URL.createObjectURL(blob), download: `python-lab-progress-${new Date().toISOString().slice(0, 10)}.json` });
          document.body.append(a); a.click(); a.remove();
        } }, "⬇ Export progress"),
        el("button", { class: "btn ghost", onclick: () => fileIn.click() }, "⬆ Import progress"), fileIn, resetBtn)));

    main.append(el("section", { class: "credits muted small" },
      el("p", {}, "The course follows the topic order of these books. Each chapter tells you where to read more:"),
      el("ul", {},
        el("li", {}, "Zed A. Shaw, ", el("i", {}, "Learn Python 3 the Hard Way")),
        el("li", {}, "Paul Barry, ", el("i", {}, "Head First Python")),
        el("li", {}, "Wes McKinney, ", el("i", {}, "Python for Data Analysis"), ", 3rd ed."),
        el("li", {}, "Aurélien Géron, ", el("i", {}, "Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow"), ", 3rd ed.")),
      el("p", {}, "Lessons and exercises here are original. Python runs in your browser via ", el("a", { href: "https://pyodide.org", target: "_blank", rel: "noopener" }, "Pyodide"), ".")));
    return main;
  }

  function pageChapter(ch, exSlug) {
    if (Store.data.last !== ch.id) { Store.data.last = ch.id; Store.touch("lastTs"); saveSoon(); }
    const part = COURSE.parts.find((p) => p.n === ch.part);
    const st = chapterStats(ch);
    const prev = COURSE.chapters[ch.n - 2];
    const next = COURSE.chapters[ch.n];
    const root = el("article", { class: "chapter" });
    root.append(el("header", { class: "ch-header" },
      el("div", { class: "kicker" }, `Part ${part.n} · ${part.title}`),
      el("h1", {}, el("span", { class: "ch-emoji-lg" }, ch.emoji || ""), `${ch.n}. ${ch.title}`),
      el("p", { class: "lead" }, ch.summary),
      el("div", { class: "ch-meta" },
        el("span", { class: "pill" }, `${st.total} exercise${st.total === 1 ? "" : "s"}`),
        st.done ? el("span", { class: "pill good" }, `${st.done} solved`) : null,
        el("a", { class: "pill link", href: "#exercises", onclick: (e) => { e.preventDefault(); const t = $(".exercise", root); if (t) t.scrollIntoView({ behavior: "smooth" }); } }, "Jump to exercises ↓"))));

    let html = renderMd(ch.parsed.markdown);
    const body = el("div", { class: "prose lesson", html });
    body.querySelectorAll(".callout-slot").forEach((slot) => {
      const co = ch.parsed.callouts[+slot.dataset.co];
      const icons = { tip: "💡", note: "📝", warn: "⚠️", book: "📖", fun: "🎲" };
      const labels = { tip: "Tip", note: "Note", warn: "Watch out", book: "Go deeper in the books", fun: "Fun fact" };
      const box = el("aside", { class: `callout ${co.kind}` },
        el("div", { class: "callout-t" }, `${icons[co.kind] || "📝"} ${co.title || labels[co.kind] || ""}`),
        el("div", { html: renderMd(co.md) }));
      slot.replaceWith(box);
    });
    root.append(body);
    body.querySelectorAll(".cell-slot").forEach(mountCell);
    const exSlots = [...body.querySelectorAll(".ex-slot")];
    exSlots.forEach((slot) => {
      const i = +slot.dataset.ex;
      mountExercise(slot, ch, ch.parsed.exercises[i], i);
    });
    colorize(root);

    root.append(el("nav", { class: "pager" },
      prev ? el("a", { class: "pg prev", href: `#/learn/${prev.id}` }, el("small", {}, "← Previous"), el("span", {}, `${prev.n}. ${prev.title}`)) : el("span"),
      next ? el("a", { class: "pg next", href: `#/learn/${next.id}` }, el("small", {}, "Next →"), el("span", {}, `${next.n}. ${next.title}`))
           : el("a", { class: "pg next", href: "#/" }, el("small", {}, "Finished?"), el("span", {}, "Back to the course map"))));
    if (exSlug) setTimeout(() => { const t = document.getElementById("ex-" + exSlug); if (t) t.scrollIntoView(); }, 50);
    return root;
  }

  const EXAMPLES = {
    "Hello": 'name = "world"\nprint(f"Hello, {name}!")\n',
    "Guess the number": 'import random\n\nsecret = random.randint(1, 20)\nguesses = [10, 5, 15, 12, 17, 3, 8, 19]  # pretend these were typed in\n\nfor tries, guess in enumerate(guesses, start=1):\n    if guess == secret:\n        print(f"{guess}? Correct! Found it in {tries} tries.")\n        break\n    hint = "higher" if guess < secret else "lower"\n    print(f"{guess}? No, go {hint}.")\nelse:\n    print(f"Out of guesses, it was {secret}.")\n',
    "Ask with input()": 'name = input("What is your name? ")\nage = int(input("How old are you? "))\nprint(f"{name}, in 10 years you will be {age + 10}.")\n',
    "Plot a sine wave": 'import numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.linspace(0, 4 * np.pi, 400)\nplt.plot(x, np.sin(x), label="sin(x)")\nplt.plot(x, np.cos(x), label="cos(x)")\nplt.legend()\nplt.title("Waves")\nplt.show()\n',
    "pandas table": 'import pandas as pd\n\ndf = pd.DataFrame({\n    "sample": ["A", "B", "C", "D"],\n    "voltage": [0.61, 0.72, 0.58, 0.80],\n    "current_mA": [12.1, 14.9, 11.0, 16.4],\n})\ndf["power_mW"] = df["voltage"] * df["current_mA"]\nprint(df.sort_values("power_mW", ascending=False))\n',
  };

  function pagePlayground() {
    const root = el("div", { class: "playground" });
    root.append(el("header", { class: "ch-header" }, el("h1", {}, "🧪 Playground"),
      el("p", { class: "lead" }, "A scratchpad for trying anything. numpy, pandas, matplotlib and scikit-learn load automatically when you import them. Your code is saved in this browser.")));
    const pick = el("select", { class: "select" }, el("option", { value: "" }, "Load an example…"), ...Object.keys(EXAMPLES).map((k) => el("option", { value: k }, k)));
    const edHost = el("div", { class: "pg-editor" });
    const out = makeOutput();
    const runBtn = el("button", { class: "btn run" }, "▶ Run");
    const cm = makeEditor(edHost, Store.data.playground || EXAMPLES.Hello, { onRun: () => go() });
    const io = inputBox("", "x = input()");
    cm.on("change", () => { Store.data.playground = cm.getValue(); Store.touch("playgroundTs"); saveSoon(); });
    pick.onchange = () => { if (pick.value) { cm.setValue(EXAMPLES[pick.value]); pick.value = ""; } };
    async function go() {
      if (runBtn._stop) { PyRunner.stop(); return; }
      const res = await runInto(out, cm.getValue(), { stdin: io.ta.value, button: runBtn });
      if (res.error) markErrorLine(cm, res.error.line);
    }
    runBtn.onclick = go;
    root.append(el("div", { class: "pg-wrap" }, edHost,
      el("div", { class: "cell-bar" }, runBtn, el("button", { class: "btn ghost", onclick: () => { out.el.hidden = true; } }, "Clear output"), pick, el("span", { class: "kbd-hint" }, "Ctrl+Enter")),
      io.wrap, out.el));
    setTimeout(() => { cm.refresh(); cm.focus(); }, 0);
    return root;
  }

  // ---------- router ----------
  function route() {
    const main = $("#main");
    editors.clear();
    const h = location.hash || "#/";
    let page;
    const m = h.match(/^#\/learn\/([^/]+)(?:\/ex\/([^/]+))?/);
    if (m && chapterById(m[1])) { page = pageChapter(chapterById(m[1]), m[2]); document.title = `${chapterById(m[1]).title} · Python Lab`; }
    else if (h.startsWith("#/playground")) { page = pagePlayground(); document.title = "Playground · Python Lab"; }
    else { page = pageHome(); document.title = "Python Lab: learn Python from zero to data science"; }
    main.textContent = "";
    main.append(page);
    window.scrollTo(0, 0);
    document.body.classList.remove("nav-open");
    buildSidebar();
  }

  // ---------- boot ----------
  function bootChrome() {
    applyTheme();
    $("#theme-btn").onclick = () => {
      localStorage.setItem(THEME_KEY, document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      applyTheme();
    };
    $("#menu-btn").onclick = () => document.body.classList.toggle("nav-open");
    $("#scrim").onclick = () => document.body.classList.remove("nav-open");
    const pill = $("#py-status");
    PyRunner.onState((s, detail) => {
      pill.dataset.state = s;
      pill.title = s === "error" ? String(detail || "") : "";
      pill.lastChild.textContent = { loading: "Python loading…", ready: "Python ready", busy: "Running…", error: "Python failed" }[s];
    });
  }

  // ---------- interface for js/cloud.js (accounts + online sync) ----------
  let markReady;
  window.PythonLab = {
    Store, GUEST_KEY, toast, el, esc,
    ready: new Promise((r) => { markReady = r; }),
    userKey: (uid) => `${GUEST_KEY}.u.${uid}`,
    readGuest: () => Sync.normalise(readJSON(GUEST_KEY)),
    clearGuest: () => localStorage.removeItem(GUEST_KEY),
    useStore(key) {                       // switch between guest and account progress
      if (Store.key === key) return;
      Store.load(key);
      if (COURSE) route();
    },
    refresh(full) {                       // redraw after progress arrived from another device
      if (!COURSE) return;
      const onHome = !/^#\/(learn|playground)/.test(location.hash);
      if (full || onHome) route(); else buildSidebar();
    },
  };

  async function boot() {
    bootChrome();
    try {
      await loadCourse();
    } catch (e) {
      $("#main").innerHTML = `<div class="load-error"><h2>Couldn't load the lessons</h2><p>${location.protocol === "file:"
        ? "This page must be served by a web server (GitHub Pages does this for you). To try it locally, run <code>python3 -m http.server</code> in this folder and open <code>http://localhost:8000</code>."
        : "Check your internet connection and reload the page."}</p><pre>${esc(e.message)}</pre></div>`;
      return;
    }
    window.addEventListener("hashchange", route);
    route();
    markReady();
  }
  boot();
})();
