/* Accounts and online progress, stored in the learner's own GitHub account.

   Signing in = pasting a GitHub personal access token with the "gist" scope.
   Progress is kept in one secret gist (file python-lab-progress.json) and cached
   in this browser; js/sync.js merges the two copies, so several devices can be
   used side by side. Nothing else in the GitHub account is touched, and the key
   is only ever sent to api.github.com. */
const P = window.PythonLab;
const el = P.el;
const API = "https://api.github.com";
const FILE = "python-lab-progress.json";
const AUTH_KEY = "pythonlab.github";        // { token, id, login, gist }
const LAST_UID = "pythonlab.lastUid";       // read by app.js to restore the right cache instantly
const WRITE_GAP = 15000;                    // at most one save to GitHub every 15 s while typing

const state = { mode: "out", user: null, sync: "idle", error: "" };
let syncing = false, again = false, timer = null, lastWrite = 0;

const btn = document.getElementById("account-btn");

// ---------- the saved sign-in ----------
const parse = (s) => { try { return JSON.parse(s); } catch (_) { return null; } };
const loadAuth = () => { const a = parse(localStorage.getItem(AUTH_KEY)); return a && a.token && a.id ? a : null; };
const saveAuth = (a) => localStorage.setItem(AUTH_KEY, JSON.stringify(a));
const uidOf = (a) => "gh" + a.id;

// ---------- GitHub API ----------
class GitHubError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
async function gh(path, { method = "GET", body, token, keepalive = false } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method, cache: "no-store", keepalive,
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`,
                 "X-GitHub-Api-Version": "2022-11-28",
                 ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (_) {
    throw new GitHubError(0, "offline");
  }
  if (!res.ok) {
    let msg = "";
    try { msg = (await res.json()).message || ""; } catch (_) {}
    throw new GitHubError(res.status, msg || res.statusText);
  }
  return res.status === 204 ? null : res.json();
}

function friendly(err) {
  const s = err && err.status;
  if (s === 0) return "No internet connection. Your progress is kept here and will be saved online when you're back.";
  if (s === 401) return "GitHub didn't accept this key. It may be mistyped, expired or deleted. Copy it again or make a new one.";
  if (s === 403 && /rate limit/i.test(err.message)) return "GitHub is busy (too many requests). It will try again in a few minutes.";
  if (s === 403 || s === 404) return "This key isn't allowed to save gists. Make a new key and tick the “gist” box.";
  if (s === 422) return "GitHub refused the saved file: " + err.message;
  return (err && err.message) || String(err);
}

// The progress gist: remembered by id, found again by its file name if needed.
async function readGist(auth) {
  if (auth.gist) {
    try {
      const g = await gh(`/gists/${auth.gist}`, { token: auth.token });
      return { id: g.id, raw: await fileText(g, auth) };
    } catch (err) {
      if (err.status !== 404) throw err;          // gone: look for it again below
    }
  }
  for (let page = 1; page <= 30; page++) {
    const list = await gh(`/gists?per_page=100&page=${page}`, { token: auth.token });
    const hit = list.find((g) => g.files && g.files[FILE]);
    if (hit) {
      const g = await gh(`/gists/${hit.id}`, { token: auth.token });
      return { id: g.id, raw: await fileText(g, auth) };
    }
    if (list.length < 100) break;
  }
  return null;
}
async function fileText(g, auth) {
  const f = g.files && g.files[FILE];
  if (!f) return null;
  if (!f.truncated) return f.content;
  const res = await fetch(f.raw_url, { cache: "no-store" });   // files over 1 MB come separately
  return res.ok ? res.text() : null;
}
const gistBody = (text) => ({
  description: "Python Lab progress, saved by the Python Lab website. Deleting it erases your online progress.",
  files: { [FILE]: { content: text } },
});

// Stable JSON (sorted keys), so "nothing changed" really looks the same and costs no write.
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = canon(v[k]);
    return out;
  }
  return v;
}
const dump = (obj) => JSON.stringify(canon(obj), null, 1);

// ---------- small UI pieces ----------
function render() {
  btn.hidden = false;
  btn.dataset.sync = state.sync;
  if (state.mode === "in") {
    const name = state.user.login;
    btn.innerHTML = "";
    btn.append(el("span", { class: "avatar" }, name[0].toUpperCase()), el("i", { class: "sync-dot" }));
    btn.title = `${name}: ${syncLabel()}`;
    btn.setAttribute("aria-label", `Account menu for ${name}`);
  } else {
    btn.textContent = "Sign in";
    btn.title = "Sign in with GitHub to save your progress online";
    btn.setAttribute("aria-label", "Sign in");
  }
}
function syncLabel() {
  return { idle: "progress saved online", ok: "progress saved online", syncing: "saving…",
           error: "not saved online yet: " + state.error }[state.sync];
}
function setState(patch) { Object.assign(state, patch); render(); }

btn.addEventListener("click", () => { if (state.mode === "in") toggleMenu(); else openDialog(); });

let menu = null;
function toggleMenu() {
  if (menu) { closeMenu(); return; }
  const auth = loadAuth();
  menu = el("div", { class: "account-menu", role: "menu" },
    el("div", { class: "am-email" }, state.user.login),
    el("div", { class: "am-sync", "data-sync": state.sync }, el("i", { class: "sync-dot" }), syncLabel()),
    el("button", { class: "am-item", onclick: () => { closeMenu(); syncNow(); } }, "↻ Sync now"),
    auth && auth.gist ? el("a", { class: "am-item", href: `https://gist.github.com/${state.user.login}/${auth.gist}`,
      target: "_blank", rel: "noopener" }, "View saved file on GitHub ↗") : null,
    el("button", { class: "am-item", onclick: () => { closeMenu(); doSignOut(); } }, "Sign out"));
  document.body.append(menu);
  const r = btn.getBoundingClientRect();
  menu.style.top = r.bottom + 8 + "px";
  menu.style.right = Math.max(8, innerWidth - r.right) + "px";
  setTimeout(() => document.addEventListener("click", outside), 0);
  document.addEventListener("keydown", onKey);
}
function outside(e) { if (menu && !menu.contains(e.target) && e.target !== btn) closeMenu(); }
function onKey(e) { if (e.key === "Escape") { closeMenu(); btn.focus(); } }
function closeMenu() {
  if (menu) menu.remove();
  menu = null;
  document.removeEventListener("click", outside);
  document.removeEventListener("keydown", onKey);
}

// ---------- sign-in dialog ----------
function tokenUrl() {
  // GitHub wants every key's note to be different, so add the device and time.
  const ua = navigator.userAgent;
  const dev = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android"
    : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "device";
  const d = new Date(), pad = (n) => String(n).padStart(2, "0");
  const note = `Python Lab (${dev}, ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())})`;
  return `https://github.com/settings/tokens/new?scopes=gist&description=${encodeURIComponent(note)}`;
}

let dialog = null;
function openDialog() {
  if (state.mode === "in") return;
  if (dialog) dialog.remove();
  const key = el("input", { type: "password", name: "token", autocomplete: "current-password", required: true,
    spellcheck: "false", autocapitalize: "off", placeholder: "ghp_…" });
  const msg = el("div", { class: "auth-msg", role: "alert" });
  const submit = el("button", { class: "btn run big", type: "submit" }, "Sign in");
  const getKey = el("a", { class: "btn ghost big", href: tokenUrl(), target: "_blank", rel: "noopener" }, "Get my key from GitHub ↗");
  getKey.addEventListener("click", () => { getKey.href = tokenUrl(); });

  const form = el("form", { class: "auth-form" },
    el("div", { class: "auth-step" }, el("b", {}, "1"), el("div", {},
      getKey,
      el("ol", { class: "auth-how" },
        el("li", {}, "Sign in to GitHub if it asks."),
        el("li", {}, "Set ", el("b", {}, "Expiration"), " to ", el("b", {}, "No expiration"), " (or 1 year)."),
        el("li", {}, "Scroll down, press ", el("b", {}, "Generate token"), ", and copy the key (it starts with ", el("code", {}, "ghp_"), ")."))),
    ),
    el("div", { class: "auth-step" }, el("b", {}, "2"), el("label", {}, "Paste your key here", key)),
    msg, submit,
    el("p", { class: "muted small auth-fine" },
      "The key only lets this site keep one private note (a “secret gist”) in your GitHub account; it can't touch your code or repositories. ",
      "It stays on this device. To use another phone or computer, sign in there the same way."));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = key.value.trim().replace(/^Bearer\s+/i, "");
    if (!/^(ghp_|github_pat_|gho_)[A-Za-z0-9_]{20,}$/.test(token)) {
      fail("That doesn't look like a GitHub key. It should start with ghp_ (copy the whole thing)."); return;
    }
    submit.disabled = true; submit.textContent = "Signing in…";
    msg.className = "auth-msg"; msg.textContent = "";
    try {
      await signIn(token);
      dialog.close();
    } catch (err) {
      fail(friendly(err));
    } finally {
      submit.disabled = false; submit.textContent = "Sign in";
    }
  });
  function fail(text) { msg.className = "auth-msg bad"; msg.textContent = text; }

  dialog = el("dialog", { class: "auth-dialog" },
    el("button", { class: "icon-btn auth-close", type: "button", "aria-label": "Close", onclick: () => dialog.close() }, "✕"),
    el("h2", {}, "🐍 Save your progress with GitHub"),
    el("p", { class: "muted small" }, "Your progress is saved in your own GitHub account, so you can continue on any phone or computer, right where you left off."),
    form);
  dialog.addEventListener("close", () => { dialog.remove(); dialog = null; });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });   // click outside
  document.body.append(dialog);
  dialog.showModal();
  if (matchMedia("(pointer: fine)").matches) key.focus();   // on phones, don't pop the keyboard over the steps
  else dialog.focus();
}

// ---------- home page section ----------
function homeNote() {
  if (state.mode === "in") {
    return el("div", { class: "account-card in" },
      el("div", { class: "avatar big" }, state.user.login[0].toUpperCase()),
      el("div", {}, el("b", {}, state.user.login),
        el("div", { class: "muted small" }, state.sync === "error" ? "⚠️ " + syncLabel() : "☁️ Your progress is saved in your GitHub account and follows you to any device.")),
      el("button", { class: "btn ghost", onclick: doSignOut }, "Sign out"));
  }
  return el("div", { class: "account-card" },
    el("div", { class: "avatar big ghost" }, "☁️"),
    el("div", {}, el("b", {}, "Save your progress online"),
      el("div", { class: "muted small" }, "Sign in with your GitHub account to continue on any phone or computer. Without signing in, progress stays in this browser only.")),
    el("button", { class: "btn run", onclick: openDialog }, "Sign in with GitHub"));
}
window.CloudUI = { homeNote, openDialog };

// ---------- signing in and out ----------
async function signIn(token) {
  const me = await gh("/user", { token });
  const old = loadAuth();
  const auth = { token, id: me.id, login: me.login, gist: old && old.id === me.id ? old.gist : null };
  await sync({ withGuest: true, auth, first: true });   // throws if the key can't use gists
  saveAuth(auth);
  P.toast(`Signed in as ${me.login} ✓`);
}

function enter(auth) {
  setState({ mode: "in", user: { id: auth.id, login: auth.login } });
  localStorage.setItem(LAST_UID, uidOf(auth));
  P.useStore(P.userKey(uidOf(auth)));
}

function leave(message) {
  clearTimeout(timer);
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(LAST_UID);
  setState({ mode: "out", user: null, sync: "idle", error: "" });
  P.useStore(P.GUEST_KEY);
  P.refresh(false);
  if (message) P.toast(message);
}

async function doSignOut() {
  clearTimeout(timer);
  await sync();                       // save the last changes first
  leave("Signed out. Your progress is safe in your GitHub account.");
}

// ---------- syncing ----------
async function sync({ withGuest = false, redraw = false, auth = loadAuth(), first = false } = {}) {
  if (!auth) return;
  if (syncing) { if (first) throw new GitHubError(-1, "Please wait a moment and try again."); again = true; return; }
  syncing = true;
  if (!first) setState({ sync: "syncing" });
  try {
    const remote = await readGist(auth);
    let local = first ? Sync.normalise(parse(localStorage.getItem(P.userKey(uidOf(auth))))) : P.Store.data;
    let tookGuest = false;
    if (withGuest) {
      const guest = P.readGuest();
      if (Sync.hasProgress(guest)) { local = Sync.merge(local, guest); tookGuest = true; }
    }
    const merged = Sync.merge(local, remote && remote.raw ? parse(remote.raw) : null);
    const text = dump(merged);
    const same = remote && remote.raw && dump(parse(remote.raw) || {}) === text;
    if (!remote) {
      const g = await gh("/gists", { method: "POST", body: { public: false, ...gistBody(text) }, token: auth.token });
      auth.gist = g.id; lastWrite = Date.now();
    } else {
      auth.gist = remote.id;
      if (!same) {
        await gh(`/gists/${remote.id}`, { method: "PATCH", body: gistBody(text), token: auth.token,
                                          keepalive: text.length < 60000 && document.visibilityState === "hidden" });
        lastWrite = Date.now();
      }
    }
    if (first) { saveAuth(auth); enter(auth); }
    else {
      const now = loadAuth();
      if (!now || now.id !== auth.id) return;            // signed out meanwhile
      if (now.gist !== auth.gist) saveAuth({ ...now, gist: auth.gist });
    }
    if (tookGuest) { P.clearGuest(); P.toast("Your progress from this browser was added to your account ✓"); }
    const changed = P.Store.apply(merged);
    setState({ sync: "ok", error: "" });
    if (changed || redraw || tookGuest || first) P.refresh(redraw || tookGuest || first);
  } catch (err) {
    if (first) throw err;
    console.warn("Python Lab sync failed:", err);
    if (err.status === 401) { leave("Your GitHub key stopped working (expired or deleted). Sign in again with a new key; nothing is lost."); return; }
    setState({ sync: "error", error: friendly(err) });
  } finally {
    syncing = false;
    if (again) { again = false; setTimeout(() => sync(), 300); }
  }
}
function syncNow() { sync({ redraw: true }); }
function syncSoon() {
  clearTimeout(timer);
  timer = setTimeout(() => sync(), Math.max(4000, lastWrite + WRITE_GAP - Date.now()));
}

// ---------- start ----------
render();
const saved = loadAuth();
if (saved) {
  // Show the account straight away from this browser's copy, then check with GitHub.
  setState({ mode: "in", user: { id: saved.id, login: saved.login }, sync: "syncing" });
}
P.ready.then(() => {
  P.Store.listeners.add(() => { if (state.mode === "in") syncSoon(); });
  document.addEventListener("visibilitychange", () => {
    if (state.mode !== "in") return;
    clearTimeout(timer);
    sync();          // leaving: save now; coming back: fetch other devices' work
  });
  addEventListener("online", () => { if (state.mode === "in") sync(); });
  if (saved) { enter(saved); sync(); P.refresh(false); }
  else if (localStorage.getItem(LAST_UID)) { localStorage.removeItem(LAST_UID); P.useStore(P.GUEST_KEY); }
  else P.refresh(false);
});
