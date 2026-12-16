#!/usr/bin/env python3
"""Writes REBUILD-EXACT.md: one prompt file that recreates the whole EA toolkit byte for byte
(every file embedded, with SHA-256 checks), builds the two dashboards and says how to publish
the three artifacts. Run it again after any change:  python3 scripts/make-rebuild-exact.py
"""
import hashlib, pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
subprocess.run([sys.executable, "-I", str(root / "scripts" / "build-dashboards.py")], check=True, stdout=subprocess.DEVNULL)

SKIP_DIRS = {"dist", ".git"}
SKIP_FILES = {"REBUILD-EXACT.md"}
BUILT = ["dashboard/live/index.html", "dashboard/test/index.html"]
files = sorted(p for p in root.rglob("*") if p.is_file()
               and not (set(p.relative_to(root).parts[:-1]) & SKIP_DIRS)
               and p.name not in SKIP_FILES and p.suffix != ".zip"
               and str(p.relative_to(root)) not in BUILT)
sha = lambda b: hashlib.sha256(b).hexdigest()
START, END = "@@@" + "EA-FILE", "@@@" + "EA-END"
for p in files:
    t = p.read_text()
    assert START not in t and END not in t, p

UNPACK = r'''import hashlib, pathlib, re, sys
src = pathlib.Path(sys.argv[1]).read_text()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "ea-toolkit")
n = bad = 0
for m in re.finditer(r"^@@@" r"EA-FILE path=(\S+) sha256=([0-9a-f]{64})\n(.*?)\n@@@" r"EA-END$", src, re.S | re.M):
    path, want, body = m.group(1), m.group(2), m.group(3)
    f = out / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(body)
    ok = hashlib.sha256(body.encode()).hexdigest() == want
    n += 1; bad += not ok
    print(("OK   " if ok else "FAIL ") + path)
print(f"{n} files, {bad} failed")
sys.exit(1 if bad or not n else 0)'''

built = {b: sha((root / b).read_bytes()) for b in BUILT}
head = f"""# EA Toolkit: exact rebuild prompt

**For the person:** attach this whole file to a chat with Claude in your work environment
and send: *"Follow REBUILD-EXACT.md exactly."* Don't paste it into the message box; it's too long.

---

## Instructions for Claude

This file holds every file of the EA Toolkit **verbatim**. Your job is to recreate them
**exactly**, not to write your own version. Don't summarise, reformat, fix, translate or
"improve" any file, even if something looks wrong. Byte-for-byte identical is the goal, and
each file carries a SHA-256 fingerprint to prove it.

### Step 1: Recreate the files
**If you can run code (preferred):** save this file as `REBUILD-EXACT.md`, save the script
below as `unpack.py`, and run `python3 unpack.py REBUILD-EXACT.md ea-toolkit`. Every line
must say `OK`. If any says `FAIL`, stop and tell the person which files failed.

```python
{UNPACK}
```

**If you can't run code:** tell the person that an exact rebuild needs a session with code
execution, such as Claude Code or a chat with code execution turned on. As a fallback, ask
them for the two ready-built files `ea-desk-live.html` and `ea-desk-test-lab.html`, and publish
those unchanged in step 3. Don't retype long files by hand.

### Step 2: Build the dashboards
Run `python3 ea-toolkit/scripts/build-dashboards.py`. It writes the two dashboards. Check that
their SHA-256 values match:
""" + "".join(f"- `{b}`: `{h}`\n" for b, h in built.items()) + f"""
(Dates and sample times in the dashboards are worked out when the page opens, so the built
files are identical even though what the page shows follows today's date.)

### Step 3: Publish the three artifacts
Publish each file **as it is** (from the file, not retyped). Each one starts private to the person.

| Title | File | Icon | Capabilities to declare after publishing |
|---|---|---|---|
| EA desk | `ea-toolkit/dashboard/live/index.html` | dashboard | `db: {{}}`, `sample: {{}}`, `user: {{scopes: ["profile"]}}` |
| EA desk test lab | `ea-toolkit/dashboard/test/index.html` | flask | `db: {{}}`, `sample: {{}}`, `user: {{scopes: ["profile"]}}` |
| EA toolkit dry run | `ea-toolkit/docs/dry-run.html` | checklist | none |

Then give the person the three links.

### Step 4: Package the skills
Run `bash ea-toolkit/scripts/package-skills.sh` to make one zip per skill in `ea-toolkit/dist/`,
ready to upload as skills. Give the person the zips, or say where they are.

### Step 5: Hand over the open work
Read `ea-toolkit/REBUILD-PROMPT.md`, section **"NOTE FOR CLAUDE: outstanding work"**. Show the
person that list, starting with the IT questions and connecting Microsoft 365
(`ea-toolkit/dashboard/DASHBOARD-SETUP.md`). Remind them of the open items at the end of each
session until they're done.

Don't change any file during steps 1 to 4. Make changes only when the person asks, afterwards.
Edit `dashboard/src/` or the JSON files, rebuild, and republish.

---

## Files ({len(files)})

"""
parts = [head]
for p in files:
    b = p.read_bytes(); rel = p.relative_to(root).as_posix()
    parts.append(f"{START} path={rel} sha256={sha(b)}\n{b.decode()}\n{END}\n\n")
(root / "REBUILD-EXACT.md").write_text("".join(parts))
print("REBUILD-EXACT.md", sum(len(x) for x in parts), "bytes,", len(files), "files")
