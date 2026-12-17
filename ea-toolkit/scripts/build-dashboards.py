#!/usr/bin/env python3
"""Builds the two EA Desk dashboards from dashboard/src and the plugin's standard-tasks.json.

  dashboard/live/index.html  day-to-day dashboard (no sample data)
  dashboard/test/index.html  test lab (sample partners + test cases)

Run after changing standard-tasks.json, evals/test-cases.json or dashboard/src, then republish.
"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / "dashboard" / "src"
cat = json.loads((root / "standard-tasks.json").read_text())
tests = json.loads((root / "evals" / "test-cases.json").read_text())
js_json = lambda o: json.dumps(o, ensure_ascii=False).replace("<", "\\u003c")
css = (src / "base.css").read_text() + (src / "extra.css").read_text()
for mode, title, desc in [
    ("live", "EA desk", "A dark, frosted-glass dashboard for executive assistants. It finds the partner you support (or lets you add them), scans their inbox, lists the firm's standard tasks and any you add, and walks you through each task's steps: pull from Outlook and Microsoft 365, ask, draft with Claude, check rules and push."),
    ("test", "EA desk test lab", "A test version of the executive assistant dashboard with fictional sample partners. Testers open each test case, run its steps, and mark it pass or fail, and check each Microsoft 365 connection. Dark frosted-glass look."),
]:
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title[0].upper()+title[1:]}</title>
<meta name="claude:search" content="{desc}">
<meta name="ea-mode" content="{mode}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>{css}</style>
</head>
<body>
{(src / "bg.html").read_text()}
{(src / "body.html").read_text()}
<script type="application/json" id="cat">{js_json(cat)}</script>
<script type="application/json" id="tests">{js_json(tests if mode == "test" else [])}</script>
<script>
{(src / "app.js").read_text()}
</script>
</body>
</html>
"""
    out = root / "dashboard" / mode / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html)
    print(out.relative_to(root), len(html), "bytes")
