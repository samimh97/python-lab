/* Parses chapter Markdown files.

   Lesson text is ordinary Markdown. Fenced ```python blocks become runnable cells
   (```python static = highlighted only, ```output = plain text).

   Special blocks start with a line ":::kind ..." and end with a line ":::".
     :::tip | :::note | :::warn | :::book   -> call-out boxes (Markdown inside)
     :::exercise slug | Title | stars(1-3)  -> an exercise, with sections:
         (story Markdown first)
         ---starter    code shown in the editor
         ---tests      checks; each starts with "# test: what is checked"
         ---hint       one hint (repeat for more)
         ---solution   a model answer
         ---stdin      lines fed to input() (optional)
         ---setup      code run before the learner's code, e.g. to create files (optional)
*/
(function () {
  const SECTION = /^---(starter|tests|hint|solution|stdin|setup)\s*$/;

  function parseChapter(chId, text) {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    const exercises = [];
    const callouts = [];
    let i = 0;
    while (i < lines.length) {
      const m = /^:::(\w+)\s*(.*)$/.exec(lines[i]);
      if (!m) { out.push(lines[i]); i++; continue; }
      const kind = m[1];
      const header = m[2].trim();
      const body = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) { body.push(lines[i]); i++; }
      i++; // closing :::
      if (kind === "exercise") {
        const ex = parseExercise(chId, header, body);
        out.push("", `<div class="ex-slot" data-ex="${exercises.length}"></div>`, "");
        exercises.push(ex);
      } else {
        out.push("", `<div class="callout-slot" data-co="${callouts.length}"></div>`, "");
        callouts.push({ kind, title: header, md: body.join("\n") });
      }
    }
    return { markdown: out.join("\n"), exercises, callouts };
  }

  function parseExercise(chId, header, body) {
    const [slug, title, stars] = header.split("|").map((s) => s.trim());
    const ex = { slug, id: `${chId}/${slug}`, title: title || slug, stars: Math.max(1, Math.min(3, parseInt(stars, 10) || 1)),
                 story: "", starter: "", tests: [], hints: [], solution: "", stdin: "", setup: "" };
    let section = "story";
    let buf = [];
    const flush = () => {
      const txt = trimBlank(buf.join("\n"));
      if (section === "hint") ex.hints.push(txt);
      else if (section === "tests") ex.tests = splitTests(txt);
      else ex[section] = txt;
      buf = [];
    };
    for (const line of body) {
      const s = SECTION.exec(line);
      if (s) { flush(); section = s[1]; } else buf.push(line);
    }
    flush();
    return ex;
  }

  function splitTests(txt) {
    const tests = [];
    const prelude = [];
    let cur = null;
    for (const line of txt.split("\n")) {
      const m = /^# test:\s*(.*)$/.exec(line);
      if (m) { cur = { name: m[1], lines: [] }; tests.push(cur); }
      else if (cur) cur.lines.push(line);
      else prelude.push(line);
    }
    const pre = prelude.join("\n");
    return tests.map((t) => ({ name: t.name, code: (pre ? pre + "\n" : "") + t.lines.join("\n") }));
  }

  function trimBlank(s) { return s.replace(/^\s*\n/, "").replace(/\s+$/, ""); }

  window.Content = { parseChapter };
})();
