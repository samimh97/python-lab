# 🐍 Python Lab

**Learn Python in your browser, from zero to data science.** Short lessons, live code you can edit and run, and puzzle-style exercises that check your answers instantly. It works on a phone too, with nothing to install.

- **20 chapters in 4 parts:** Foundations → Real Programs → Data Analysis → Machine Learning
- **149 runnable examples.** Every code box is a real Python 3.14 editor (`Ctrl+Enter` to run)
- **70 auto-checked exercises.** Each has hints, a model solution, and a checklist that tells you exactly what's still wrong
- **numpy, pandas, matplotlib and scikit-learn** load on demand; plots appear right under your code
- **Playground** for free experiments, with `input()` support, a **Stop** button for runaway loops, and friendly explanations of error messages
- **Accounts:** sign in with email + password and your progress and code are saved online, so you continue on any device where you left off (optional, set up once with a free Firebase project, see below). Without an account, progress stays in the browser and export/import moves it

## Course map

| Part | Chapters |
|---|---|
| 1 · Foundations | Hello Python · Numbers & Variables · Text · Decisions · Loops · Lists · Dicts, Tuples & Sets · Functions |
| 2 · Real Programs | Errors & Exceptions · Files · Modules & the Standard Library · Classes · Pythonic Python · Decorators & Context Managers |
| 3 · Data Analysis | NumPy · pandas · Cleaning & Grouping · Plotting |
| 4 · Machine Learning | Linear regression & evaluation · Classification, cross-validation & a spam filter |

The topic order follows *Learn Python 3 the Hard Way* (Shaw), *Head First Python* (Barry), *Python for Data Analysis* (McKinney) and *Hands-On Machine Learning* (Géron). Each chapter says where to read more in them. All lessons and exercises here are original; no text from the books is included.

## How it works

It's a static site: plain HTML, CSS and JavaScript with no build step. Python runs **in the browser** through [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly), inside a Web Worker so that an infinite loop can be stopped without freezing the page. CodeMirror 5 provides the editors and marked renders the lessons. All three load from the jsDelivr CDN.

```
index.html            page shell
css/style.css         styles (light + dark)
js/app.js             pages, editors, exercises, progress
js/content.js         parses the chapter Markdown files
js/python.js          talks to the Python worker (queue, Stop, timeout)
js/worker.js          loads Pyodide and runs code
js/config.js          Firebase settings for accounts (empty = accounts off)
js/cloud.js           sign-in dialog, account menu, online sync
js/sync.js            merges progress from two devices
firestore.rules       server rule: each account can only touch its own progress
py/harness.py         runs learner code: captures output, feeds input(), runs checks, collects plots
content/chapters.json chapter list
content/NN-name.md    one file per chapter: lesson + exercises
tools/check.mjs       verifies every example and exercise in real Pyodide
```

## Run it locally

The lessons are loaded with `fetch`, so the folder has to be served over HTTP (opening `index.html` directly won't work):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish with GitHub Pages

Push this folder to a GitHub repository, then go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`. The site appears at `https://<username>.github.io/<repo>/` a minute later.

## Accounts (sign in to save progress online)

GitHub Pages only serves files, so logins and online progress use **Firebase** (Google's free backend: Authentication + Cloud Firestore). The free "Spark" plan is plenty for this, and you don't need a credit card. One-time setup, about 10 minutes:

1. Open **https://console.firebase.google.com**, click **Create a project**, name it (e.g. `python-lab`) and turn Google Analytics off.
2. **Security → Authentication → Get started → Sign-in method → Email/Password → Enable → Save** (in older consoles this is under *Build*; or use the direct link https://console.firebase.google.com/project/_/authentication/providers and pick your project).
3. **Firestore Database → Create database** (under *Databases & Storage*, or *Build* in older consoles; direct link https://console.firebase.google.com/project/_/firestore): pick a location near you and choose **production mode**.
4. In Firestore open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules), and click **Publish**.
5. **Project settings (⚙️) → General → Your apps → Web (`</>`)**: register an app (any nickname; no Firebase Hosting needed). Copy the `firebaseConfig = { ... }` values it shows.
6. Paste them into [`js/config.js`](js/config.js) in place of `null`, then commit and push. A **Sign in** button appears in the top bar.

Optional: once you have created your own account, you can stop strangers from making accounts under **Authentication → Settings → User actions → untick "Enable create (sign-up)"**.

Notes:
- The config values are **not secret**: they only identify the project. The security rule makes sure each signed-in person can read and write only their own progress document (`progress/{uid}`).
- "Forgot password?" sends a reset email from Firebase (`noreply@<project>.firebaseapp.com`); check the spam folder the first time.
- Progress is merged between devices: a solved exercise stays solved, the most recently edited code wins, and "Reset all progress" resets everywhere.
- To test accounts locally without a real project, run the Firebase emulators (`npx firebase-tools emulators:start --only auth,firestore --project demo-python-lab`) and open the site with `?emulator` in the URL.

## Writing or editing chapters

Each chapter is a Markdown file in `content/`. Fenced ` ```python ` blocks become runnable cells, ` ```python error ` marks a cell that is *meant* to fail, ` ```python stdin=Ada,36 ` pre-fills the input box, ` ```python static ` is highlighted but not runnable, and ` ```output ` shows expected output.

Call-out boxes and exercises are written as blocks:

```text
:::tip Optional title
Markdown text…
:::

:::exercise unique-slug | 🚀 Exercise title | 2        (difficulty 1–3)
The story / task, in Markdown.
---starter
code shown in the editor
---tests
shared setup for the checks
# test: What this check verifies
assert something, "Friendly message shown when it fails"
---hint
First hint (add as many ---hint sections as you like)
---solution
model solution
---stdin
lines fed to input() (optional)
---setup
code that runs first, e.g. to create a data file (optional)
:::
```

Inside checks you can use the learner's variables and functions directly, plus `output` (everything printed), `lines` (printed lines), `source` (their code), `run_with_input(*lines)` (re-run their program with other input) and `capture_output(func, *args)`.

### Verify the content

`tools/check.mjs` runs every lesson cell and checks that each exercise's **solution passes** and its **starter code fails**, using the same Pyodide build as the site:

```bash
npm install pyodide@314.0.8
node tools/check.mjs            # everything
node tools/check.mjs 05-        # one chapter
```
