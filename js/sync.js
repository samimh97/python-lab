/* Merging progress from two places (this browser and the online account).

   Progress = {
     solved:  { exerciseId: time first solved },
     code:    { exerciseId: code text },      codeTs:  { exerciseId: time last edited },
     hints:   { exerciseId: hints opened },   hintsTs: { exerciseId: time },
     last, lastTs,                 // chapter you were reading
     playground, playgroundTs,     // playground code
     resetAt,                      // "Reset all progress" time: anything older is dropped
   }
   Times are milliseconds since 1970 (Date.now()).
*/
(function (root) {
  const KEYS = ["solved", "code", "codeTs", "hints", "hintsTs", "last", "lastTs", "playground", "playgroundTs", "resetAt"];

  function empty() {
    return { solved: {}, code: {}, codeTs: {}, hints: {}, hintsTs: {}, last: null, lastTs: 0,
             playground: null, playgroundTs: 0, resetAt: 0 };
  }

  // keep only the synced fields, with safe defaults
  function normalise(p) {
    const out = empty();
    if (!p || typeof p !== "object") return out;
    for (const k of KEYS) if (p[k] != null) out[k] = p[k];
    for (const k of ["solved", "code", "codeTs", "hints", "hintsTs"]) if (typeof out[k] !== "object") out[k] = {};
    return out;
  }

  function merge(aIn, bIn) {
    const a = normalise(aIn), b = normalise(bIn);
    const m = empty();
    m.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
    const cut = m.resetAt;

    for (const id of new Set([...Object.keys(a.solved), ...Object.keys(b.solved)])) {
      const ts = [a.solved[id], b.solved[id]].filter((t) => t).reduce((x, y) => Math.min(x, y), Infinity);
      if (ts !== Infinity && ts >= cut) m.solved[id] = ts;
    }
    for (const id of new Set([...Object.keys(a.code), ...Object.keys(b.code)])) {
      const ta = id in a.code ? (a.codeTs[id] || 0) : -1;
      const tb = id in b.code ? (b.codeTs[id] || 0) : -1;
      const src = ta >= tb ? a : b;            // newest edit wins; ties keep the first argument
      const ts = Math.max(ta, tb);
      if (ts >= cut && ts >= 0) { m.code[id] = src.code[id]; m.codeTs[id] = ts; }
    }
    for (const id of new Set([...Object.keys(a.hints), ...Object.keys(b.hints)])) {
      const ok = (p) => id in p.hints && (p.hintsTs[id] || 0) >= cut;
      const n = Math.max(ok(a) ? a.hints[id] : 0, ok(b) ? b.hints[id] : 0);
      if (n > 0) { m.hints[id] = n; m.hintsTs[id] = Math.max(a.hintsTs[id] || 0, b.hintsTs[id] || 0); }
    }
    for (const [val, ts] of [["last", "lastTs"], ["playground", "playgroundTs"]]) {
      const src = (a[ts] || 0) >= (b[ts] || 0) ? a : b;
      if (src[val] != null && (src[ts] || 0) >= cut) { m[val] = src[val]; m[ts] = src[ts] || 0; }
    }
    return m;
  }

  function hasProgress(p) {
    const n = normalise(p);
    return Object.keys(n.solved).length > 0 || Object.keys(n.code).length > 0 || !!n.playground;
  }

  root.Sync = { empty, normalise, merge, hasProgress, KEYS };
})(typeof window !== "undefined" ? window : globalThis);
