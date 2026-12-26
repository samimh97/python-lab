# 🐍 Python Lab

**Learn Python in your browser, from zero to data science.** Short lessons, live code you can edit and run, and puzzle-style exercises that check your answers instantly. It works on a phone too, with nothing to install.

- **20 chapters in 4 parts:** Foundations → Real Programs → Data Analysis → Machine Learning
- **149 runnable examples.** Every code box is a real Python 3.14 editor (`Ctrl+Enter` to run)
- **70 auto-checked exercises.** Each has hints, a model solution, and a checklist that tells you exactly what's still wrong
- **numpy, pandas, matplotlib and scikit-learn** load on demand; plots appear right under your code
- **Playground** for free experiments, with `input()` support, a **Stop** button for runaway loops, and friendly explanations of error messages
- **Sign in with GitHub** and your progress and code are saved online in your own GitHub account, so you continue on any device where you left off (see below). Without signing in, progress stays in the browser and export/import moves it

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
js/cloud.js           GitHub sign-in, account menu, online sync
js/sync.js            merges progress from two devices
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

## Saving progress online (sign in with GitHub)

There is nothing to set up: no server, no database. Progress is stored in **your own GitHub account**, in one private note (a *secret gist* called `python-lab-progress.json`).

To sign in on a device:

1. Press **Sign in** (top right) → **Get my key from GitHub**. GitHub opens a "New personal access token" page with the right box (**gist**) already ticked.
2. Set **Expiration** to **No expiration** (or 1 year), press **Generate token**, and copy the key (`ghp_…`).
3. Paste it into Python Lab and press **Sign in**.

Do the same on your phone, laptop, etc. Each device can have its own key (they appear under GitHub → Settings → Developer settings → Personal access tokens, where you can delete one any time, e.g. for a lost phone).

Notes:
- The key can only create and edit gists. It can't read or change your repositories or code. It is stored only in that browser and only sent to `api.github.com`.
- A secret gist doesn't appear on your profile or in search, but anyone who has its exact link can open it. It holds only exercise progress and the code you typed.
- Progress is merged between devices: a solved exercise stays solved, the most recently edited code wins, and "Reset all progress" resets everywhere. Changes are saved a few seconds after you stop typing and when you leave the page; "Sync now" in the account menu pulls the latest from other devices.
- Deleting the gist erases the online copy (each device still keeps its own).
- Fine-grained tokens (`github_pat_…`) work too if they have **Account permissions → Gists: Read and write**.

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
