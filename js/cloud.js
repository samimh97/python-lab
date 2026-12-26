/* Accounts and online progress (Firebase Authentication + Cloud Firestore).

   Off unless js/config.js contains a Firebase config. When signed in, progress is
   cached in this browser and merged with the copy stored online in
   progress/{uid} = { data: "<JSON>", updatedAt, v } (see js/sync.js for the merge rules).
   Add ?emulator to the URL to use local Firebase emulators for testing. */
const FIREBASE_VERSION = "13.5.1";
const P = window.PythonLab;
const params = new URLSearchParams(location.search);
const EMULATOR = params.has("emulator");
const config = window.PYTHON_LAB_FIREBASE ||
  (EMULATOR ? { apiKey: "demo-key", projectId: "demo-python-lab", appId: "demo", authDomain: "localhost" } : null);

const state = { mode: config ? "loading" : "off", user: null, sync: "idle", error: "" };
let Auth, Fs, auth, db;
let syncing = false, again = false;

const el = P.el;
const btn = document.getElementById("account-btn");

// ---------- small UI pieces ----------
function render() {
  if (state.mode === "off") { btn.hidden = true; return; }
  btn.hidden = false;
  btn.dataset.sync = state.sync;
  if (state.mode === "in") {
    const name = state.user.email || "account";
    btn.innerHTML = "";
    btn.append(el("span", { class: "avatar" }, name[0].toUpperCase()), el("i", { class: "sync-dot" }));
    btn.title = `${name}: ${syncLabel()}`;
    btn.setAttribute("aria-label", `Account menu for ${name}`);
  } else {
    btn.textContent = state.mode === "loading" ? "…" : "Sign in";
    btn.title = state.mode === "error" ? state.error : "Sign in to save your progress online";
    btn.setAttribute("aria-label", "Sign in");
  }
}

function syncLabel() {
  return { idle: "progress saved online", ok: "progress saved online", syncing: "saving…",
           error: "not saved online yet: " + state.error }[state.sync];
}

function setState(patch) { Object.assign(state, patch); render(); }

btn.addEventListener("click", () => {
  if (state.mode === "in") toggleMenu();
  else if (state.mode === "out") openDialog("in");
  else if (state.mode === "error") P.toast("Accounts are unavailable right now: " + state.error);
});

let menu = null;
function toggleMenu() {
  if (menu) { closeMenu(); return; }
  menu = el("div", { class: "account-menu", role: "menu" },
    el("div", { class: "am-email" }, state.user.email),
    el("div", { class: "am-sync", "data-sync": state.sync }, el("i", { class: "sync-dot" }), syncLabel()),
    el("button", { class: "am-item", onclick: () => { closeMenu(); syncNow(); } }, "↻ Sync now"),
    el("button", { class: "am-item", onclick: () => { closeMenu(); doSignOut(); } }, "Sign out"));
  document.body.append(menu);
  const r = btn.getBoundingClientRect();
  menu.style.top = r.bottom + 8 + "px";
  menu.style.right = Math.max(8, innerWidth - r.right) + "px";
  setTimeout(() => document.addEventListener("click", outside), 0);
}
function outside(e) { if (menu && !menu.contains(e.target) && e.target !== btn) closeMenu(); }
function closeMenu() { if (menu) menu.remove(); menu = null; document.removeEventListener("click", outside); }

// ---------- sign-in dialog ----------
let dialog = null;
function openDialog(tab = "in") {
  if (state.mode === "off") return;
  if (dialog) dialog.remove();
  const email = el("input", { type: "email", name: "email", autocomplete: "username", required: true, placeholder: "you@example.com" });
  const pw = el("input", { type: "password", name: "password", autocomplete: "current-password", required: true, minlength: "6", placeholder: "at least 6 characters" });
  const pw2 = el("input", { type: "password", name: "password2", autocomplete: "new-password", placeholder: "type it again" });
  const msg = el("div", { class: "auth-msg", role: "alert" });
  const submit = el("button", { class: "btn run big", type: "submit" }, "Sign in");
  const forgot = el("button", { class: "linkish", type: "button" }, "Forgot password?");
  const tabIn = el("button", { type: "button", class: "auth-tab" }, "Sign in");
  const tabUp = el("button", { type: "button", class: "auth-tab" }, "Create account");
  const pw2Row = el("label", {}, "Confirm password", pw2);
  let mode = tab;

  function setMode(m) {
    mode = m;
    tabIn.classList.toggle("on", m === "in");
    tabUp.classList.toggle("on", m === "up");
    pw2Row.hidden = m !== "up";
    pw2.required = m === "up";
    pw.autocomplete = m === "up" ? "new-password" : "current-password";
    submit.textContent = m === "up" ? "Create account" : "Sign in";
    forgot.hidden = m === "up";
    msg.textContent = ""; msg.className = "auth-msg";
  }
  tabIn.onclick = () => setMode("in");
  tabUp.onclick = () => setMode("up");

  const form = el("form", { class: "auth-form" },
    el("label", {}, "Email (your ID)", email),
    el("label", {}, "Password", pw),
    pw2Row, msg, submit, forgot);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "auth-msg"; msg.textContent = "";
    if (mode === "up" && pw.value !== pw2.value) { fail("The two passwords don't match."); return; }
    submit.disabled = true;
    submit.textContent = mode === "up" ? "Creating account…" : "Signing in…";
    try {
      if (mode === "up") await Auth.createUserWithEmailAndPassword(auth, email.value.trim(), pw.value);
      else await Auth.signInWithEmailAndPassword(auth, email.value.trim(), pw.value);
      dialog.close();
    } catch (err) {
      fail(friendly(err));
    } finally {
      submit.disabled = false;
      submit.textContent = mode === "up" ? "Create account" : "Sign in";
    }
  });
  forgot.onclick = async () => {
    if (!email.value.trim()) { fail("Type your email address first, then press “Forgot password?” again."); email.focus(); return; }
    try {
      await Auth.sendPasswordResetEmail(auth, email.value.trim());
      msg.className = "auth-msg good";
      msg.textContent = "If that address has an account, a password-reset email is on its way. Check your inbox (and spam folder).";
    } catch (err) { fail(friendly(err)); }
  };
  function fail(text) { msg.className = "auth-msg bad"; msg.textContent = text; }

  dialog = el("dialog", { class: "auth-dialog" },
    el("button", { class: "icon-btn auth-close", type: "button", "aria-label": "Close", onclick: () => dialog.close() }, "✕"),
    el("h2", {}, "🐍 Your Python Lab account"),
    el("p", { class: "muted small" }, "Sign in and your progress is saved online: continue on any phone or computer, right where you left off."),
    el("div", { class: "auth-tabs" }, tabIn, tabUp),
    form);
  dialog.addEventListener("close", () => { dialog.remove(); dialog = null; });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });   // click outside
  document.body.append(dialog);
  setMode(tab);
  dialog.showModal();
  email.focus();
}

function friendly(err) {
  const code = (err && err.code) || "";
  return {
    "auth/invalid-credential": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/user-not-found": "There's no account with that email. Create one with the other tab.",
    "auth/invalid-email": "That doesn't look like an email address.",
    "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
    "auth/weak-password": "Please choose a password with at least 6 characters.",
    "auth/missing-password": "Please type your password.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
    "auth/network-request-failed": "No connection to the server. Check your internet.",
    "auth/operation-not-allowed": "Email/password sign-in isn't switched on in the Firebase console yet (Authentication → Sign-in method).",
    "auth/admin-restricted-operation": "New accounts are switched off for this site.",
    "permission-denied": "The server refused to save progress. Check the Firestore security rules.",
    "unavailable": "Offline: progress will be saved online when the connection is back.",
  }[code] || (err && err.message) || String(err);
}

// ---------- home page section ----------
function homeNote() {
  if (state.mode === "in") {
    return el("div", { class: "account-card in" },
      el("div", { class: "avatar big" }, (state.user.email || "?")[0].toUpperCase()),
      el("div", {}, el("b", {}, state.user.email),
        el("div", { class: "muted small" }, state.sync === "error" ? "⚠️ " + syncLabel() : "☁️ Your progress is saved online and follows you to any device.")),
      el("button", { class: "btn ghost", onclick: doSignOut }, "Sign out"));
  }
  if (state.mode === "out" || state.mode === "loading") {
    return el("div", { class: "account-card" },
      el("div", { class: "avatar big ghost" }, "☁️"),
      el("div", {}, el("b", {}, "Save your progress online"),
        el("div", { class: "muted small" }, "Sign in with your email and password to continue on any phone or computer. Without an account, progress stays in this browser only.")),
      el("button", { class: "btn run", onclick: () => openDialog("in") }, "Sign in"),
      el("button", { class: "btn ghost", onclick: () => openDialog("up") }, "Create account"));
  }
  return null;
}
window.CloudUI = { homeNote, openDialog };

// ---------- syncing ----------
const ref = () => Fs.doc(db, "progress", state.user.uid);
const parse = (s) => { try { return JSON.parse(s); } catch (_) { return null; } };

async function sync({ withGuest = false, redraw = false } = {}) {
  if (!state.user) return;
  if (syncing) { again = true; return; }
  syncing = true;
  setState({ sync: "syncing" });
  const uid = state.user.uid;
  try {
    let local = P.Store.data;
    let tookGuest = false;
    if (withGuest) {
      const guest = P.readGuest();
      if (Sync.hasProgress(guest)) { local = Sync.merge(local, guest); tookGuest = true; }
    }
    const merged = await Fs.runTransaction(db, async (tx) => {
      const snap = await tx.get(ref());
      const raw = snap.exists() ? snap.data().data : null;
      const m = Sync.merge(local, raw ? parse(raw) : null);
      const out = JSON.stringify(m);
      if (out !== raw) tx.set(ref(), { data: out, updatedAt: Fs.serverTimestamp(), v: 1 });
      return m;
    });
    if (!state.user || state.user.uid !== uid) return;           // signed out meanwhile
    if (tookGuest) { P.clearGuest(); P.toast("Your progress from this browser was added to your account ✓"); }
    const changed = P.Store.apply(merged);
    setState({ sync: "ok", error: "" });
    if (changed || redraw || tookGuest) P.refresh(redraw || tookGuest);
  } catch (err) {
    console.warn("Python Lab sync failed:", err);
    setState({ sync: "error", error: friendly(err) });
  } finally {
    syncing = false;
    if (again) { again = false; setTimeout(() => sync(), 300); }
  }
}
function syncNow() { sync({ redraw: true }); }

let timer = null;
function syncSoon() { clearTimeout(timer); timer = setTimeout(() => sync(), 2500); }

async function doSignOut() {
  clearTimeout(timer);
  await sync();                       // push the last changes first
  await Auth.signOut(auth);
}

// ---------- start ----------
async function start() {
  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/`;
  const [appMod, A, F] = await Promise.all([
    import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
  Auth = A; Fs = F;
  const app = appMod.initializeApp(config);
  auth = A.getAuth(app);
  db = F.getFirestore(app);
  if (EMULATOR) {
    A.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    F.connectFirestoreEmulator(db, "127.0.0.1", 8085);
  }
  await P.ready;
  P.Store.listeners.add(() => { if (state.user) syncSoon(); });
  document.addEventListener("visibilitychange", () => {
    if (!state.user) return;
    if (document.visibilityState === "hidden") { clearTimeout(timer); sync(); }   // leaving: save now
    else sync();                                                                   // back: fetch other devices' work
  });
  addEventListener("online", () => { if (state.user) sync(); });

  A.onAuthStateChanged(auth, async (user) => {
    if (user) {
      setState({ mode: "in", user, sync: "syncing" });
      localStorage.setItem("pythonlab.lastUid", user.uid);
      P.useStore(P.userKey(user.uid));
      await sync({ withGuest: true });
      P.refresh(false);
    } else {
      const was = state.mode === "in";
      setState({ mode: "out", user: null, sync: "idle" });
      localStorage.removeItem("pythonlab.lastUid");
      P.useStore(P.GUEST_KEY);
      P.refresh(false);
      if (was) P.toast("Signed out. Your progress is safe in your account.");
    }
  });
}

render();
if (config) {
  start().catch((err) => {
    console.error("Python Lab accounts failed to start:", err);
    setState({ mode: "error", error: "couldn't reach the sign-in service" });
    localStorage.removeItem("pythonlab.lastUid");
    P.ready.then(() => { P.useStore(P.GUEST_KEY); P.refresh(true); });
  });
} else if (localStorage.getItem("pythonlab.lastUid")) {
  // accounts were switched off: go back to this browser's guest progress
  localStorage.removeItem("pythonlab.lastUid");
  P.ready.then(() => P.useStore(P.GUEST_KEY));
}
