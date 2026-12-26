// Verifies the course content in the same Python (Pyodide) the browser uses.
//   - every lesson ```python cell runs without error (or with one, if marked "python error")
//   - every exercise's solution passes all its checks
//   - every exercise's starter code fails at least one check
// Usage: node tools/check.mjs [chapter-id-filter]
// Needs: npm install pyodide@314.0.8 (anywhere on NODE_PATH or in ./node_modules)
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const require = createRequire(process.env.PYODIDE_FROM ? path.join(process.env.PYODIDE_FROM, "x.js") : import.meta.url);
const { loadPyodide } = require("pyodide");

const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "js/content.js"), "utf8"), ctx);
const { parseChapter } = ctx.window.Content;

const filter = process.argv[2] || "";
const manifest = JSON.parse(readFileSync(path.join(root, "content/chapters.json"), "utf8"));
const py = await loadPyodide();
py.setStdout({ batched: () => {} });
py.setStderr({ batched: () => {} });
py.FS.writeFile("/home/pyodide/harness.py", readFileSync(path.join(root, "py/harness.py"), "utf8"));
py.runPython("import sys; sys.path.insert(0, '/home/pyodide'); import harness");
const run = py.globals.get("harness").run;

async function exec(code, { stdin = "", setup = "", tests = [] } = {}) {
  const all = [code, setup, ...tests.map((t) => t.code)].join("\n");
  try { await py.loadPackagesFromImports(all, { messageCallback: () => {} }); } catch (_) {}
  return JSON.parse(run(code, stdin, setup, JSON.stringify(tests)));
}

let problems = 0, cells = 0, exercises = 0;
const slugs = new Set();
const bad = (msg) => { problems++; console.log("  ✗ " + msg); };

for (const ch of manifest.chapters) {
  if (filter && !ch.id.includes(filter)) continue;
  let text;
  try { text = readFileSync(path.join(root, "content", ch.id + ".md"), "utf8"); }
  catch (_) { bad(`${ch.id}: missing content/${ch.id}.md`); continue; }
  const parsed = parseChapter(ch.id, text);
  console.log(`\n${ch.id}  (${parsed.exercises.length} exercises)`);
  const fences = [...(parsed.markdown + "\n" + parsed.callouts.map((c) => c.md).join("\n"))
    .matchAll(/^```python([^\n]*)\n([\s\S]*?)^```\s*$/gm)];
  for (const [, info, code] of fences) {
    if (/static/.test(info)) continue;
    cells++;
    const expectErr = /error/.test(info);
    const stdinMatch = /stdin=(\S+)/.exec(info);
    const r = await exec(code, { stdin: stdinMatch ? stdinMatch[1].split(",").join("\n") : "" });
    if (!!r.error !== expectErr) bad(`lesson cell ${expectErr ? "should fail but ran" : "failed"}: ${code.split("\n")[0]}\n      ${r.error ? r.error.text.split("\n").pop() : ""}`);
  }
  for (const ex of parsed.exercises) {
    exercises++;
    if (slugs.has(ex.id)) bad(`duplicate exercise id ${ex.id}`);
    slugs.add(ex.id);
    if (!ex.tests.length) { bad(`${ex.slug}: no tests`); continue; }
    if (!ex.solution) bad(`${ex.slug}: no solution`);
    if (!ex.hints.length) bad(`${ex.slug}: no hints`);
    const good = await exec(ex.solution, { stdin: ex.stdin, setup: ex.setup, tests: ex.tests });
    const failed = good.tests.filter((t) => !t.passed);
    if (good.error) bad(`${ex.slug}: solution errors: ${good.error.text.split("\n").pop()}`);
    else if (failed.length) bad(`${ex.slug}: solution fails "${failed[0].name}": ${failed[0].message}`);
    const start = await exec(ex.starter, { stdin: ex.stdin, setup: ex.setup, tests: ex.tests });
    if (start.tests.every((t) => t.passed)) bad(`${ex.slug}: starter code already passes every check`);
    if (!good.error && !failed.length) console.log(`  ✓ ${ex.slug}`);
  }
}
console.log(`\n${cells} lesson cells, ${exercises} exercises, ${problems} problem(s)`);
process.exit(problems ? 1 : 0);
