/* Module worker. Runs Python (Pyodide) off the main thread, so a runaway loop can be stopped
   by terminating this worker without freezing the page. */
const PYODIDE_VERSION = "314.0.8";
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

const { loadPyodide } = await import(PYODIDE_URL + "pyodide.mjs");

let pyodide = null;
let runPy = null;
let currentId = null;

function post(type, extra) { self.postMessage(Object.assign({ type, id: currentId }, extra)); }

async function init() {
  try {
    pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
    pyodide.setStdout({ batched: (text) => post("stdout", { text: text + "\n" }) });
    pyodide.setStderr({ batched: (text) => post("stderr", { text: text + "\n" }) });
    const src = await (await fetch(new URL("../py/harness.py", self.location))).text();
    pyodide.FS.writeFile("/home/pyodide/harness.py", src);
    pyodide.runPython("import sys; sys.path.insert(0, '/home/pyodide'); import harness");
    runPy = pyodide.globals.get("harness").run;
    self.postMessage({ type: "ready", version: pyodide.version });
  } catch (err) {
    self.postMessage({ type: "fatal", message: String(err && err.message || err) });
  }
}
const ready = init();

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type !== "run") return;
  await ready;
  currentId = msg.id;
  const allCode = [msg.code, msg.setup || "", ...(msg.tests || []).map((t) => t.code)].join("\n");
  try {
    await pyodide.loadPackagesFromImports(allCode, {
      messageCallback: (m) => { if (/^Loading/.test(m)) post("status", { text: m }); },
      errorCallback: () => {},
    });
  } catch (_) { /* a syntax error is reported by the run itself */ }
  post("started");
  let result;
  try {
    const json = runPy(msg.code, msg.stdin || "", msg.setup || "", JSON.stringify(msg.tests || []));
    result = JSON.parse(json);
  } catch (err) {
    result = { error: { type: "InternalError", text: String(err && err.message || err), hint: "" }, tests: [], figures: [], output: "" };
  }
  post("done", { result });
  currentId = null;
};
