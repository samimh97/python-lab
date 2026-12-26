/* Talks to the Python worker: one run at a time, live output, Stop + timeout. */
(function () {
  const HEAVY = /\b(numpy|pandas|matplotlib|sklearn|scipy)\b/;
  const listeners = new Set();
  let worker = null;
  let state = "loading"; // loading | ready | busy | error
  let current = null;    // { id, handlers, timer, resolve }
  let nextId = 1;
  const queue = [];

  function setState(s, detail) {
    state = s;
    listeners.forEach((fn) => fn(s, detail));
  }

  function start() {
    worker = new Worker("js/worker.js", { type: "module" });
    setState("loading");
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "ready") { setState("ready", m.version); pump(); return; }
      if (m.type === "fatal") { setState("error", m.message); return; }
      if (!current || m.id !== current.id) return;
      const h = current.handlers;
      if (m.type === "status") h.onStatus && h.onStatus(m.text);
      else if (m.type === "started") {
        h.onStarted && h.onStarted();
        armTimer();
      } else if (m.type === "stdout") h.onStdout && h.onStdout(m.text);
      else if (m.type === "stderr") h.onStderr && h.onStderr(m.text);
      else if (m.type === "done") finish(m.result);
    };
    worker.onerror = (e) => setState("error", e.message || "Python failed to start");
  }

  function armTimer() {
    clearTimeout(current.timer);
    current.timer = setTimeout(() => stop("timeout"), current.timeoutMs);
  }

  function finish(result) {
    const job = current;
    clearTimeout(job.timer);
    current = null;
    setState("ready");
    job.resolve(result);
    pump();
  }

  function pump() {
    if (current || state !== "ready" || !queue.length) return;
    current = queue.shift();
    setState("busy");
    current.handlers.onQueued && current.handlers.onQueued(false);
    worker.postMessage({ type: "run", id: current.id, code: current.code, stdin: current.stdin,
                         setup: current.setup, tests: current.tests });
  }

  /** Stop the running job (and restart Python). reason: "user" | "timeout" */
  function stop(reason) {
    const stopped = { stopped: true, tests: [], figures: [], output: null };
    // anything still waiting in the queue is cancelled too
    while (queue.length) queue.shift().resolve(Object.assign({ error: { type: "Stopped", text: "Cancelled.", hint: "" } }, stopped));
    if (!current) return;
    const job = current;
    clearTimeout(job.timer);
    current = null;
    worker.terminate();
    const secs = Math.round(job.timeoutMs / 1000);
    const msg = reason === "timeout"
      ? `Your program was still running after ${secs} seconds, so it was stopped. ` +
        "Is there a loop that never ends (e.g. a while loop whose condition never becomes False)?"
      : "You stopped the program.";
    job.resolve(Object.assign({ error: { type: reason === "timeout" ? "Timeout" : "Stopped", text: msg, hint: "" } }, stopped));
    start();
  }

  function run(opts) {
    return new Promise((resolve) => {
      const all = [opts.code, opts.setup || "", ...(opts.tests || []).map((t) => t.code)].join("\n");
      const job = {
        id: nextId++, code: opts.code, stdin: opts.stdin || "", setup: opts.setup || "",
        tests: opts.tests || [], handlers: opts, resolve,
        timeoutMs: opts.timeoutMs || (HEAVY.test(all) ? 90000 : 15000), timer: null,
      };
      queue.push(job);
      if (current || state !== "ready") opts.onQueued && opts.onQueued(true);
      pump();
    });
  }

  window.PyRunner = {
    run, stop: () => stop("user"),
    onState(fn) { listeners.add(fn); fn(state); return () => listeners.delete(fn); },
    get state() { return state; },
    isRunning(id) { return current && current.id === id; },
  };
  start();
})();
