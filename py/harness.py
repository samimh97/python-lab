"""Python Lab runner.

Runs a learner's code inside Pyodide (or plain CPython for the test tool),
captures what it prints, feeds input() from a prepared list of lines,
runs exercise checks, and collects any matplotlib figures as PNG images.
"""

import base64
import builtins
import io
import json
import linecache
import os
import sys
import traceback
import warnings

os.environ.setdefault("MPLBACKEND", "AGG")
warnings.filterwarnings("ignore", message=".*non-interactive.*")
warnings.filterwarnings("ignore", message=".*FigureCanvasAgg.*")

USER_FILE = "main.py"
MAX_CAPTURE = 1_000_000

FRIENDLY = {
    "NameError": "Python doesn't know this name. Check the spelling (Python is case-sensitive) "
                 "and make sure the variable or function is created *before* you use it.",
    "SyntaxError": "Python couldn't understand this line. Look for a missing colon `:`, "
                   "bracket, quote, or a typo near the place marked with ^.",
    "IndentationError": "The spaces at the start of a line are off. Code inside `if`, `for`, "
                        "`while` and `def` must be indented by the same amount (4 spaces is standard).",
    "TabError": "Tabs and spaces are mixed in the indentation. Use spaces only.",
    "TypeError": "An operation got the wrong kind of value, e.g. adding a number to text. "
                 "Convert with int(), float() or str() where needed, or check how many "
                 "arguments you pass to a function.",
    "ValueError": "The type was right but the value wasn't, e.g. int('abc').",
    "ZeroDivisionError": "You divided by zero somewhere. Check the divisor before dividing.",
    "IndexError": "You asked for a position that doesn't exist. Remember: indexes start at 0, "
                  "so the last item of a 3-item list is at index 2 (or -1).",
    "KeyError": "That key isn't in the dictionary. Check the spelling, or use .get(key, default).",
    "AttributeError": "This kind of object doesn't have that method or attribute. "
                      "Check the spelling, or use dir(obj) to see what's available.",
    "FileNotFoundError": "There's no file with that name. Check the filename and extension.",
    "RecursionError": "A function kept calling itself without ever stopping. "
                      "Make sure your recursion has a base case.",
    "ModuleNotFoundError": "That module isn't available here. Check the spelling of the import.",
    "UnboundLocalError": "You used a variable inside a function before giving it a value there. "
                         "If you meant the outside variable, pass it in as a parameter instead.",
    "EOFError": "Your program called input() but there were no more lines in the Input box. "
                "Type one value per line into the Input box.",
}


class _Tee(io.TextIOBase):
    """Writes to the real stream (shown live) and keeps a copy for the checks."""

    def __init__(self, real, keep=True):
        self.real = real
        self.keep = keep
        self.parts = []
        self.size = 0

    def write(self, s):
        if not isinstance(s, str):
            s = str(s)
        if self.keep and self.size < MAX_CAPTURE:
            self.parts.append(s)
            self.size += len(s)
        if self.real is not None:
            self.real.write(s)
        return len(s)

    def flush(self):
        if self.real is not None:
            self.real.flush()

    def getvalue(self):
        return "".join(self.parts)


def _make_input(lines):
    it = iter(lines)

    def _input(prompt=""):
        sys.stdout.write(str(prompt))
        try:
            value = next(it)
        except StopIteration:
            raise EOFError("input() was called, but the Input box has no more lines") from None
        sys.stdout.write(value + "\n")
        return value

    return _input


def _register_source(filename, code):
    linecache.cache[filename] = (len(code), None, code.splitlines(True), filename)


def _format_error(exc):
    """A traceback that only shows the learner's own lines, plus a plain-English hint."""
    name = type(exc).__name__
    if isinstance(exc, SyntaxError):
        lines = traceback.format_exception_only(type(exc), exc)
        text = "".join(lines)
    else:
        tb = exc.__traceback__
        frames = [f for f in traceback.extract_tb(tb) if f.filename == USER_FILE]
        text = "Traceback (most recent call last):\n"
        text += "".join(traceback.format_list(frames)) if frames else ""
        text += "".join(traceback.format_exception_only(type(exc), exc))
    return {"type": name, "text": text.rstrip(), "hint": FRIENDLY.get(name, ""),
            "line": _error_line(exc)}


def _error_line(exc):
    if isinstance(exc, SyntaxError) and exc.filename == USER_FILE:
        return exc.lineno
    line = None
    tb = exc.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == USER_FILE:
            line = tb.tb_lineno
        tb = tb.tb_next
    return line


def _collect_figures():
    figs = []
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return figs
    for num in plt.get_fignums():
        fig = plt.figure(num)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=96, bbox_inches="tight")
        figs.append(base64.b64encode(buf.getvalue()).decode("ascii"))
    plt.close("all")
    return figs


def _prepare_matplotlib():
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is not None:
        plt.close("all")


def _exec_user(compiled, ns):
    try:
        exec(compiled, ns)
    except SystemExit:
        pass


def capture_output(func, *args, **kwargs):
    """Call func and return everything it printed (used by exercise checks)."""
    old = sys.stdout
    tee = _Tee(None)
    sys.stdout = tee
    try:
        func(*args, **kwargs)
    finally:
        sys.stdout = old
    return tee.getvalue()


def run(code, stdin="", setup="", tests_json="[]"):
    """Run learner code. Returns a JSON string describing what happened."""
    tests = json.loads(tests_json) if tests_json else []
    result = {"error": None, "tests": [], "figures": [], "output": ""}

    if setup.strip():
        exec(compile(setup, "<setup>", "exec"), {"__name__": "__setup__"})

    _prepare_matplotlib()
    _register_source(USER_FILE, code)
    stdin_lines = stdin.splitlines()
    ns = {"__name__": "__main__", "__builtins__": builtins, "input": _make_input(stdin_lines)}

    real_out = sys.stdout
    tee = _Tee(real_out)
    sys.stdout = tee
    try:
        compiled = compile(code, USER_FILE, "exec")
        _exec_user(compiled, ns)
    except BaseException as exc:  # noqa: BLE001 - we report every failure to the learner
        result["error"] = _format_error(exc)
    finally:
        sys.stdout = real_out
    result["output"] = tee.getvalue()

    if tests:
        if result["error"] is not None:
            for t in tests:
                result["tests"].append({"name": t["name"], "passed": False,
                                        "message": "Fix the error in your code first."})
        else:
            _run_tests(tests, code, ns, result["output"], stdin_lines, result)

    try:
        result["figures"] = _collect_figures()
    except Exception:  # noqa: BLE001
        result["figures"] = []
    return json.dumps(result)


def _run_tests(tests, code, ns, output, stdin_lines, result):
    compiled = compile(code, USER_FILE, "exec")

    def run_with_input(*lines):
        """Re-run the learner's program with different input lines; return what it printed."""
        fresh = {"__name__": "__main__", "__builtins__": builtins,
                 "input": _make_input([str(x) for x in lines])}
        old = sys.stdout
        tee = _Tee(None)
        sys.stdout = tee
        try:
            _exec_user(compiled, fresh)
        finally:
            sys.stdout = old
        return tee.getvalue()

    helpers = {
        "output": output,
        "lines": [ln.rstrip() for ln in output.strip().splitlines()],
        "run_with_input": run_with_input,
        "capture_output": capture_output,
        "source": code,
    }
    # checks run in order in one shared namespace, so a check can build on the one before
    env = dict(ns)
    env.update(helpers)
    for t in tests:
        entry = {"name": t["name"], "passed": False, "message": ""}
        old = sys.stdout
        sys.stdout = _Tee(None)
        try:
            exec(compile(t["code"], "<check>", "exec"), env)
            entry["passed"] = True
        except AssertionError as exc:
            entry["message"] = str(exc) or "This check didn't pass yet."
        except BaseException as exc:  # noqa: BLE001
            err = _format_error(exc)
            where = f" (line {err['line']} of your code)" if err["line"] else ""
            entry["message"] = f"{err['type']}: {exc}{where}"
        finally:
            sys.stdout = old
        result["tests"].append(entry)
