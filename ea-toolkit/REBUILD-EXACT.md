# EA Toolkit: exact rebuild prompt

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
import hashlib, pathlib, re, sys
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
sys.exit(1 if bad or not n else 0)
```

**If you can't run code:** tell the person that an exact rebuild needs a session with code
execution, such as Claude Code or a chat with code execution turned on. As a fallback, ask
them for the two ready-built files `ea-desk-live.html` and `ea-desk-test-lab.html`, and publish
those unchanged in step 3. Don't retype long files by hand.

### Step 2: Build the dashboards
Run `python3 ea-toolkit/scripts/build-dashboards.py`. It writes the two dashboards. Check that
their SHA-256 values match:
- `dashboard/live/index.html`: `c6b2a2f1e82a51e7696b565aa47208fc4d37491d4499bd90a4b7d26a60cfc508`
- `dashboard/test/index.html`: `e373f595f1159f68807b86c97cbdd3974b26c66a5c8eaa952c4fca97795010c9`

(Dates and sample times in the dashboards are worked out when the page opens, so the built
files are identical even though what the page shows follows today's date.)

### Step 3: Publish the three artifacts
Publish each file **as it is** (from the file, not retyped). Each one starts private to the person.

| Title | File | Icon | Capabilities to declare after publishing |
|---|---|---|---|
| EA desk | `ea-toolkit/dashboard/live/index.html` | dashboard | `db: {}`, `sample: {}`, `user: {scopes: ["profile"]}` |
| EA desk test lab | `ea-toolkit/dashboard/test/index.html` | flask | `db: {}`, `sample: {}`, `user: {scopes: ["profile"]}` |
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

## Files (32)

@@@EA-FILE path=.claude-plugin/plugin.json sha256=82ae1b4eb17e8ffb1a42ba4b609c86c73e0f035270f5730f225623b86cb89398
{
  "name": "ea-toolkit",
  "version": "0.3.0",
  "description": "Executive assistant skills for partners and MDs: layered firm standard, practice and partner profiles, with skills that ask only for what is missing.",
  "author": { "name": "EA Operations" }
}

@@@EA-END

@@@EA-FILE path=.gitignore sha256=ed19d3c9c8a5e34d0179e0b1a9c2907d2e657738733e4a432a8cf81c76ce56f1
dist/

@@@EA-END

@@@EA-FILE path=CHANGELOG.md sha256=54eb6cf6e24f2a7d67fee55b1d988f7f2af349c2fd93b5c77c7ae8e73ea9ad00
# Changelog
## 0.3.1
- Dashboards: background picker with 7 themes (Frost, Aurora, City at night, Deep ocean, Winter forest, Desert dusk, Graphite), each with its own accent colour; saved per person in their browser

## 0.3.0
- Two dashboards: live (finds or adds the partner, scans inbox, add tasks, write new task types back) and test lab (sample data, test cases, connector tests)
- Added standard-tasks.json (plugin task catalog), evals/test-cases.json, build-dashboards.py
- exec-profile-manager: mode E merges pending tasks written back from EA Desk; template has Partner-specific tasks

## 0.2.0
- Added: EA Desk dashboard artifact (dashboard/index.html) with pull/push steps, shared progress and Claude drafting; DASHBOARD-SETUP.md

## 0.1.1
- Fixed: profile merge is now item by item (a section-level merge dropped firm sections and delegation checks)
- Fixed: example profile renamed to jane-smith.md to match how skills look files up
- Added: missing-practice question, late-brief flag, 1-page trimming order, new evals MP-3b, MP-6, MP-7, TP-4

## 0.1.0
- First version: 5 skills, layered profiles (firm → practice → partner), docs, evals.

@@@EA-END

@@@EA-FILE path=README.md sha256=d49cb0aed2c0fd65e380d7f5d47d9e0144470336e642c1772df41e3a8bb6c866
# EA Toolkit: transfer pack

A starter framework for executive assistant (EA) skills on the Microsoft stack.
Copy it into your work environment, change the placeholders, and pilot it.

> **Rebuilding from scratch?** Paste `REBUILD-PROMPT.md` into Claude at work. It also carries the outstanding-work list for Claude to track.

## What's in the pack

| Folder | What it is | Where it goes at work |
|---|---|---|
| `skills/` | Five skills (task logic) | Uploaded to Claude (org skills or plugin) |
| `.claude-plugin/` | Plugin manifest | Used if you deploy as a plugin (Claude Code / Cowork) |
| `profiles-template/EA-Profiles/` | Firm standard, practice and partner profile templates | Copied to a **SharePoint / OneDrive** folder |
| `docs/` | Build plan, governance, connector plan, rollout checklist | Your project folder |
| `evals/` | Test cases for each skill | Your project folder |
| `scripts/package-skills.sh` | Zips each skill for upload | Run locally (or zip by hand) |
| `standard-tasks.json` | The standard EA tasks (source for skills and dashboards) | Stays in the plugin |
| `dashboard/` | EA Desk live dashboard + test lab (built from `dashboard/src`) + setup guide | Two Claude artifacts |

## How it works: the layers

```
1. Firm standard     EA-Profiles/_firm-standard.md     how we always do it
2. Practice          EA-Profiles/practice/<x>.md       e.g. M&A vs Litigation
3. Partner / MD      EA-Profiles/partners/<name>.md    this person's differences
4. This request      the skill asks                    one-off changes
```

The more specific layer wins, but a **Hard rule** at any layer can never be
overridden. Partner profiles record **only where they differ** from the
standard.

Logic lives in the **skills** (versioned and controlled). Preferences live in
**SharePoint/OneDrive** (owned by EAs).

## Transferring to your work environment (step by step)

1. **Get the pack into work.** Download the zip, or copy the files by hand
   if your firm blocks transfers. Nothing in it is firm-confidential; it is
   all placeholders.
2. **Check with IT / your Claude admin** (see `docs/ROLLOUT-CHECKLIST.md`):
   - Is the **Microsoft 365 connector** enabled for your org?
   - Can users upload **custom skills**, or does an admin provision them?
   - Is Salesforce planned? (not needed yet)
3. **Create the profile library** in SharePoint (recommended) or OneDrive:
   copy `profiles-template/EA-Profiles/` and restrict access to the EA team.
4. **Edit the placeholders.** Search for `<<` in every file. At minimum, set the
   SharePoint path in each `SKILL.md` (`<<PROFILE_LIBRARY_PATH>>`).
5. **Write the firm standard** (`_firm-standard.md`) with ops/EA leads.
6. **Write 2–3 partner profiles** for pilot partners (use `partners/_TEMPLATE.md`).
7. **Upload skills.** Run `scripts/package-skills.sh` (or zip each folder in
   `skills/` so `SKILL.md` sits at the top level of the folder inside the zip),
   then upload via Settings → Capabilities → Skills, or ask your admin to
   provision them org-wide.
8. **Test** with the cases in `evals/` before the pilot EAs use it.
9. **Pilot** for 2–4 weeks, then expand (see `docs/BUILD-PLAN.md`).

## The skills

| Skill | Does |
|---|---|
| `exec-profile-manager` | Creates or updates partner profiles; reviews "learned preferences" |
| `meeting-prep` | Builds a pre-meeting brief to the partner's format |
| `travel-planning` | Plans travel options against the partner's rules (does not book) |
| `board-pack` | Assembles a board or committee pack from templates and inputs |
| `inbox-triage` | Sorts and drafts replies for a partner's inbox by priority rules |

Each skill follows the same pattern:
**load layers → check hard rules and delegation limits → ask only for gaps → do the task → offer to save new preferences.**

## Notes for the Microsoft 365 connector
- If the connector can only **read** files in your setup, skills that
  "save to profile" produce the exact text to paste into the profile, and the
  EA pastes it in. This also keeps a person in control of every change.
- Skills **never send, book or accept** anything on their own. They draft,
  and the EA confirms.

@@@EA-END

@@@EA-FILE path=REBUILD-PROMPT.md sha256=621d36187eb0c07968e7fc0538ed1442b398bfe35cbb3db37eed75135e2f3cd3
# Rebuild prompt

> **Want an identical copy, dashboards and all?** Use `REBUILD-EXACT.md` instead. It
> carries every file of the toolkit, including the dashboard code, with fingerprint checks.
> This prompt describes the toolkit, so Claude writes its own version, which will differ.

Paste everything below the line into Claude in your work environment. It works
on its own: if you couldn't bring the zip across, it rebuilds the whole framework.
If you did bring the zip, attach it as well, and Claude will check the files
against the spec instead of starting from scratch.

---

I'm setting up an **EA (executive assistant) toolkit** for our firm's partners and
MDs on the Microsoft stack (Outlook, Calendar, Teams, OneDrive/SharePoint). Please
build the framework described below. If I've attached the `ea-toolkit` files,
check them against this spec and fill any gaps rather than rebuilding them.

## Background and decisions already made (don't revisit these)

- EAs have recurring tasks that are the same process each time, but every partner
  has their own variations.
- **Skill logic** lives in versioned skills (packaged as a plugin or uploaded as org
  skills). **Preferences** live in a SharePoint/OneDrive library that EAs own.
  Skills do not sit in OneDrive.
- Preferences are **layered**, and the more specific layer wins:
  1. Firm standard: `EA-Profiles/_firm-standard.md`
  2. Practice: `EA-Profiles/practice/<practice>.md` (e.g. M&A, Litigation)
  3. Partner/MD: `EA-Profiles/partners/<firstname-lastname>.md`
  4. This request: the skill asks for one-off changes
- **Merge item by item, never section by section** (tested: a section-level merge
  silently dropped the firm's brief sections and the firm's "EA must check anything
  with clients" limit). `Key: value` replaces that key; `Add:` and `Skip:` change lists;
  `Replace section:` is the only way to discard a section. Delegation "EA must check"
  lists stack across all layers. If there's no partner file, ask which practice they're in.
- **Hard rules** from every layer stack and can never be overridden. Partner
  profiles record **only where the partner differs** from the layers above.
- Skills **ask only for what's missing**. When an EA gives the same instruction
  more than once, the skill offers to save it as a dated "learned preference",
  which the EA approves. Hard rules and delegation limits change only with
  partner sign-off.
- Skills **never send, book, accept or pay**. They draft, and the EA confirms.
  They check every action against the partner's **delegation limits** and flag
  "⚠ Needs <Partner>'s approval".
- **No secrets in profiles** (passport, card or loyalty numbers). Write "see vault".
- **Salesforce isn't connected yet.** Each skill gets client context in one
  clearly labelled "Gather context" step, which for now asks the EA or notes
  "CRM context not included". When Salesforce is connected, only that step changes.
- Use matter or deal codes rather than client or target names wherever the
  practice requires it.

## What to build

```
ea-toolkit/
├── README.md                     how it works + transfer/setup steps
├── CHANGELOG.md
├── .claude-plugin/plugin.json    name ea-toolkit, version 0.1.0
├── skills/
│   ├── meeting-prep/SKILL.md
│   ├── inbox-triage/SKILL.md
│   ├── board-pack/SKILL.md
│   ├── travel-planning/SKILL.md
│   └── exec-profile-manager/SKILL.md
├── profiles-template/EA-Profiles/
│   ├── _firm-standard.md
│   ├── practice/m-and-a.md
│   ├── practice/litigation.md
│   └── partners/_TEMPLATE.md  (+ one clearly FICTIONAL example)
├── docs/BUILD-PLAN.md, GOVERNANCE.md, CONNECTORS.md, ROLLOUT-CHECKLIST.md
├── evals/test-cases.md
└── scripts/package-skills.sh     zips each skill folder for upload
```

### Profile contents
- **Firm standard sections:** Hard rules; Communication; Calendar; Meeting prep
  (sections in order: purpose/outcome, attendees, last 3 interactions, open
  items by matter code, talking points, logistics; 1 page max); Travel;
  Documents (naming `YYYYMMDD_Client_DocType_v#`); Inbox triage (P1/P2/P3 and
  response targets); Delegation limits (EA may / EA must check).
- **Practice files:** differences only. M&A: deal code names only, add a "Deal
  status" section, brief due the day before, block signing days.
  Litigation: court deadlines are always P1, add a "Key dates" section.
- **Partner template header:** name, role, practice, EA + backup, partner
  sign-off date, last/next review. **Sections:** Hard rules, Communication,
  Calendar, Meeting prep (overrides), Travel (overrides), Documents
  (overrides), Key relationships (VIP clients and response rules), Delegation
  limits (overrides), Learned preferences (dated lines).

### Every skill
- YAML front matter with `name` and a `description` that says when to use the skill.
- **Step 1, the same in every skill** (each skill must work when uploaded on its
  own): identify the partner; read the firm, practice and partner files through
  the Microsoft 365 connector from `<<PROFILE_LIBRARY_PATH>>`; merge them; stack
  the hard rules; if a file is missing, say so and carry on without inventing
  anything; show "Using: firm + practice + partner (reviewed date)"; mention an
  overdue review.
- Then: ask only for gaps → do the task → guardrails → offer to save learned preferences.
- **exec-profile-manager** has 4 modes: A) new profile (interview section by
  section, showing the defaults and recording only differences); B) update;
  C) review learned preferences (promote, keep or remove); D) quarterly health
  check (overdue reviews, sections that just repeat the standard, any secrets,
  contradictions).
- If the connector can't write to SharePoint, output the exact text for the EA to paste.

### Evals
Cover at least: a normal brief with practice and partner overrides applied; a
request that breaks a hard rule being refused with alternatives; a missing
profile falling back to firm + practice; a learned preference being offered;
travel over the spend limit being flagged; a weekend event being flagged; client
replies drafted for the partner to send; a secret in a profile being flagged.

### EA Desk dashboards (two artifacts from one source)
Also build two Claude artifact dashboards (dark frosted-glass look) from one source:
- **Live (day to day):** no sample data. It finds the partners linked to the signed-in
  EA, or asks "Who do you support?" (name, role, practice, mailbox) and then scans that
  partner's inbox and calendar. Tasks are created from the plugin's `standard-tasks.json`
  (inbox triage daily, meeting prep per external meeting, travel and pack from email
  subjects, profile setup when no profile). EAs can add tasks that weren't pulled, and
  create **new task types** whose block is written back for `## Partner-specific tasks` in the
  partner's .md (copy, or push to a separate `.pending-tasks.md`, never overwriting the profile).
- **Test lab:** the same dashboard with fictional sample partners, the eval test cases
  with shared Pass/Fail and notes, "Simulate a new EA", and a Test button per connector tool.
Both have: a partner timeline with filters, overview tiles, an active task, priority emails,
and task steps (Load / Pull / Ask / Do / Claude / Check / Push / Learn). Capabilities: `db`
(shared partners, tasks, progress), `sample` (drafting), `user` (who the EA is), `mcp`
(Microsoft 365 tools, exact names). If I attached `ea-toolkit/`, rebuild with
`scripts/build-dashboards.py` and follow `dashboard/DASHBOARD-SETUP.md`.

## How to work
1. Before building, ask me the setup questions in the note below that you can't
   answer yourself, all in **one** message.
2. Build the files. Use `<<placeholders>>` for anything firm-specific I haven't told you.
3. Finish with the outstanding-work list, updated to show what's now done.

---

## NOTE FOR CLAUDE: outstanding work (not done yet)

The framework so far is a **draft that hasn't been tested**. Nothing has been run
against a real Microsoft 365 tenant. Please track these items, remind me of the
open ones at the end of each session, and don't treat the toolkit as ready
until they're done:

**Confirm with IT / the Claude admin**
- [ ] Can users upload custom skills, or must an admin add them for the org?
- [ ] Is the Microsoft 365 connector enabled? Can it **write** to SharePoint, or only read?
- [ ] Can the connector reach a **partner's** mailbox and calendar through EA
      delegation or shared mailboxes? (The main risk: if it can't, inbox-triage
      and meeting-prep need redesigning.)
- [ ] Information security / risk sign-off on GOVERNANCE.md
- [ ] Salesforce timeline and access route (connector or API)

**Set-up**
- [ ] Replace every `<<placeholder>>`, especially `<<PROFILE_LIBRARY_PATH>>` in each skill
- [ ] Create the EA-Profiles library in SharePoint with restricted access
- [ ] Write the real `_firm-standard.md` with EA Ops (travel policy, spend limit, naming, templates)
- [ ] Decide which practice files are needed
- [ ] Onboard 2–3 pilot partners with exec-profile-manager and get their sign-off
- [ ] Delete the fictional example partner (`partners/jane-smith.md`)
- [ ] Decide the travel spend limit: in testing, a £2,000 limit flagged every long-haul trip (consider a separate long-haul limit)
- [ ] Conflicts check: skills can't query the conflicts system. Decide whether one is needed or if EA flags are enough

**Testing**
- [ ] Run every eval and record pass/fail
- [ ] Rework the skills where the evals fail
- [ ] Re-run the dry-run scenarios (MP-1, MP-3, MP-4, TP-1/2/4) on the real connector: so far they've only been tested against sample data

**Dashboard (EA Desk)**
- [ ] Publish the test lab and the live dashboard as two artifacts; share live with the EA team only
- [ ] Wire the Microsoft 365 tools (mail, calendar, files, optional profiles/drafts/writeFile) as in DASHBOARD-SETUP.md
- [ ] In the test lab, test each tool against a PARTNER's inbox and calendar through delegation (the same risk as above)
- [ ] Run the test lab cases (incl. ON-1, ON-2, CN-1) and record results before EAs use the live one
- [ ] Check the scan rules (travel / pack email keywords, external-meeting detection) against real mail
- [ ] Decide who reviews pending task files and when new types move into standard-tasks.json

**Pilot & beyond**
- [ ] Record each pilot EA's baseline time per task before the pilot starts
- [ ] 2–4 week pilot with weekly feedback
- [ ] Choose the next 3–5 skills (score = frequency × minutes × number of partners it varies for)
- [ ] Salesforce: update each skill's "Gather context" step and add CRM evals
- [ ] Book the monthly learned-preference review and the quarterly profile review

@@@EA-END

@@@EA-FILE path=dashboard/DASHBOARD-SETUP.md sha256=61294df038f262d3232c746f513f72b00d7cf8f17d19b1f4b7c2fcafb62d1b88
# EA Desk dashboards: setup in the work environment

There are two dashboards, built from one source (`dashboard/src/`) by
`scripts/build-dashboards.py`:

| | `dashboard/live/` (EA Desk) | `dashboard/test/` (EA Desk test lab) |
|---|---|---|
| For | EAs, day to day | Whoever tests a change before EAs get it |
| Data | Real only: Microsoft 365 + what EAs add | Fictional sample partners (Jane, Raj) + anything testers add |
| Extra | — | Test lab: test cases from `evals/test-cases.json`, Pass/Fail + notes (shared), "Simulate a new EA" |

Publish them as **two separate artifacts**: their data stores are separate, so test
data never reaches the live one.

## How the live dashboard works
1. **Finds who the EA supports.** Partners are linked to the signed-in EA's id. If
   none are linked, the EA sees "Who do you support?" and adds the partner (name, role,
   practice, mailbox). If the `profiles` tool is set, "Find me in EA-Profiles" suggests them.
2. **Scans the inbox.** After a partner is added (or picked), it scans their inbox and
   calendar and creates tasks from the plugin's **standard tasks** (`standard-tasks.json`):
   - Inbox triage: one per day
   - Meeting prep: each external meeting
   - Travel: emails about flights, hotels, itineraries
   - Board pack: emails about board, committee or papers
   - Profile setup: when no partner profile is loaded
3. **EAs add tasks that weren't pulled.** "+ Add task" offers the standard tasks, the
   partner's own task types, or **New task type…** (name, when it happens, steps).
4. **New task types are written back to the partner's .md.** The dashboard produces the
   block for `## Partner-specific tasks` in `partners/<name>.md`:
   - **Copy**: the EA pastes it into the profile.
   - **Push** (if `writeFile` is set): writes `partners/<name>.pending-tasks.md`. It never
     overwrites the profile. `exec-profile-manager` merges it at the next review.
5. Each task opens its steps (Load, Pull, Ask, Do, Claude, Check, Push, Learn).
   Progress is shared with the EA team.

## Changing standard tasks
Edit `standard-tasks.json` in the plugin, run `python3 scripts/build-dashboards.py`, and
republish both dashboards. (The dashboards can't read the plugin at runtime, so the
catalog is built into the page.)

## Wiring Microsoft 365 (Claude does this at work)

Ask Claude in your work environment:

> Publish `ea-toolkit/dashboard/test/index.html` and `dashboard/live/index.html` as two
> artifacts (or update the existing ones). Look at my Microsoft 365 connector's tools. In
> `dashboard/src/app.js`, fill in the `M365` settings: the server display name and, for
> `mail`, `calendar`, `files`, and optionally `profiles`, `draft` and `writeFile`, the exact
> tool name and input. Use the placeholders `{{partnerEmail}}`, `{{partnerName}}`,
> `{{date}}`, `{{subject}}`, `{{body}}`, `{{path}}` and `{{content}}` where the tool's
> schema needs them. Don't guess arguments: read the schema. Rebuild, declare those tools in
> each artifact's `mcp` capability alongside `db`, `sample` and `user`, then use the TEST
> LAB's Connections view to test each tool before publishing the live one.

Notes for Claude:
- `parseEmails()` and `parseEvents()` map common Graph-style shapes. Adjust them to the real payloads.
- Every connector error code has its own message. Push never sends anything.
- `writeFile` must only ever write the `.pending-tasks.md` file, never the profile itself.

## Data and access
- Share the live dashboard with the EA team only. Partners, tasks and step progress are
  visible to everyone it's shared with.
- Store only ids for people (the page does), and no secrets in task notes.

@@@EA-END

@@@EA-FILE path=dashboard/src/app.js sha256=1c42f60d74d3fd742e81987d1313fdc0f92cd64c9d15196f5c62b38d1607af02
{
const MODE=(document.querySelector('meta[name="ea-mode"]')||{}).content==="test"?"test":"live";
const CAT=JSON.parse(document.getElementById("cat").textContent);
const TESTS=MODE==="test"?JSON.parse(document.getElementById("tests").textContent):[];

/* ============ CONNECTOR SETTINGS ============
   Claude fills these in at work (see DASHBOARD-SETUP.md) with the Microsoft 365
   connector's display name, exact tool names and inputs, then declares the same
   tools in the artifact's mcp capability. Inputs can use placeholders:
   {{partnerEmail}} {{partnerName}} {{date}} {{subject}} {{body}} {{path}} {{content}}.
   Empty tool = that feature runs without Microsoft 365. */
const M365={server:"Microsoft 365",
 mail:{tool:"",input:{}},       // read the partner's inbox (delegated)
 calendar:{tool:"",input:{}},   // read the partner's calendar (delegated)
 files:{tool:"",input:{}},      // read SharePoint/OneDrive (profile, papers)
 profiles:{tool:"",input:{}},   // optional: list EA-Profiles/partners to find who this EA supports
 draft:{tool:"",input:{}},      // optional push: create an Outlook draft
 writeFile:{tool:"",input:{}}   // optional push: write a NEW file (pending tasks for the partner .md)
};

const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const now=new Date();
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const TODAY=dkey(now);
const hm=()=>new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
const ym=`${now.getFullYear()}-${pad(now.getMonth()+1)}`;
const slug=s=>String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"x";
const ini=s=>String(s||"?").split(/[\s·]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const fill=(o,v)=>JSON.parse(JSON.stringify(o),(k,x)=>typeof x==="string"?x.replace(/\{\{(\w+)\}\}/g,(m,n)=>v[n]??""):x);
const TT=Object.fromEntries(CAT.tasks.map(t=>[t.type,t]));
const FILT=[["meetings","Meetings"],["emails","Emails"],["travel","Travel"],["deadlines","Deadlines"],["tasks","Tasks"]];
const KIND={load:"Load",pull:"Pull",ask:"Ask",claude:"Claude",check:"Check",push:"Push",pref:"Learn",do:"Do"};
document.body.insertAdjacentHTML("beforeend",`<div id="toast" role="status" style="position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:20;max-width:min(560px,92vw);padding:12px 18px;border-radius:14px;background:#eaf2f8;color:#0d1a26;font-weight:600;display:none"></div>`);
let toastT;function toast(m){const t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toastT);toastT=setTimeout(()=>t.style.display="none",5000)}


/* ============ BACKGROUNDS (picked per person, remembered in this browser) ============ */
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SV=(inner,defs="")=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${inner}</svg>`;
const stars=(n,seed,maxY,op)=>{const r=rng(seed);let s="";for(let i=0;i<n;i++)s+=`<circle cx="${(r()*1600).toFixed(0)}" cy="${(r()*maxY).toFixed(0)}" r="${(r()*1.4+.3).toFixed(1)}" fill="#fff" opacity="${(r()*op+.15).toFixed(2)}"/>`;return s};
const pine=(x,base,h,w,fill)=>{const t=[];for(let k=0;k<3;k++){const top=base-h+k*h*.28,bot=base-h*.18*(2-k)-(k<2?h*.12:0),ww=w*(.55+k*.25);t.push(`<polygon points="${x},${top} ${x-ww/2},${bot} ${x+ww/2},${bot}" fill="${fill}"/>`)}t.push(`<rect x="${x-w*.05}" y="${base-h*.2}" width="${w*.1}" height="${h*.2}" fill="${fill}"/>`);return t.join("")};
const THEMES=[
 {id:"frost",name:"Frost",a:"#a9d6f5",a2:"#6fa8d8",bg:"radial-gradient(60% 50% at 28% 38%,rgba(150,190,225,.34),transparent 70%),radial-gradient(40% 40% at 62% 70%,rgba(90,130,170,.30),transparent 70%),radial-gradient(50% 60% at 85% 10%,rgba(60,90,125,.35),transparent 70%),linear-gradient(160deg,#16222f 0%,#0c141d 55%,#101b27 100%)",
  art:()=>SV(`<g fill="none" stroke="rgba(190,220,245,.08)" stroke-width="1.2">${[0,40,80,420,460,500,540].map(o=>`<path d="M-50 ${200+o} C 260 ${120+o} 420 ${280+o} 700 ${190+o} S 1180 ${40+o} 1650 ${130+o}"/>`).join("")}</g>`)},
 {id:"aurora",name:"Aurora",a:"#9ff0d0",a2:"#4fbf9f",bg:"linear-gradient(180deg,#03101a 0%,#08202c 55%,#0b1a22 100%)",
  art:()=>SV(stars(160,7,700,.7)+`<g filter="url(#ab)" opacity=".75" fill="none" stroke-linecap="round"><path d="M-100 380 C 250 180 520 420 820 260 S 1350 120 1700 300" stroke="url(#ag1)" stroke-width="110"/><path d="M-100 470 C 300 300 600 520 950 360 S 1400 260 1700 420" stroke="url(#ag2)" stroke-width="70"/><path d="M200 250 C 500 120 800 300 1100 160 S 1500 120 1700 180" stroke="url(#ag1)" stroke-width="40" opacity=".6"/></g><path d="M0 860 L180 760 L320 820 L520 700 L700 800 L900 720 L1080 810 L1260 730 L1450 820 L1600 760 L1600 1000 L0 1000Z" fill="#061017"/><path d="M0 920 L240 850 L460 900 L700 840 L980 910 L1250 860 L1600 920 L1600 1000 L0 1000Z" fill="#03090e"/>`,
   `<filter id="ab"><feGaussianBlur stdDeviation="28"/></filter><linearGradient id="ag1" x1="0" x2="1"><stop offset="0" stop-color="#36e0a6" stop-opacity="0"/><stop offset=".4" stop-color="#4ff0b8"/><stop offset=".75" stop-color="#7fb6ff"/><stop offset="1" stop-color="#b48cff" stop-opacity="0"/></linearGradient><linearGradient id="ag2" x1="0" x2="1"><stop offset="0" stop-color="#7fb6ff" stop-opacity="0"/><stop offset=".5" stop-color="#3ad0a0"/><stop offset="1" stop-color="#3ad0a0" stop-opacity="0"/></linearGradient>`)},
 {id:"city",name:"City at night",a:"#c9b8ff",a2:"#8f7fe0",bg:"linear-gradient(180deg,#0a0e22 0%,#181640 55%,#2b1c42 100%)",
  art:()=>{const r=rng(42);let back="",front="",win="";let x=-20;while(x<1620){const w=50+r()*70,h=180+r()*260;back+=`<rect x="${x.toFixed(0)}" y="${(1000-h-120).toFixed(0)}" width="${w.toFixed(0)}" height="${(h+120).toFixed(0)}" fill="#1d1a44"/>`;x+=w+4}
   x=-30;while(x<1630){const w=60+r()*90,h=120+r()*330,y=1000-h;front+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#0c0b22"/>`;
    for(let wy=y+16;wy<990;wy+=22)for(let wx=x+10;wx<x+w-12;wx+=16)if(r()<.22)win+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="7" height="10" fill="${r()<.8?"#ffe1a8":"#bfe2ff"}" opacity="${(.45+r()*.5).toFixed(2)}"/>`;x+=w+6}
   return SV(stars(90,3,520,.6)+`<circle cx="1260" cy="190" r="70" fill="url(#mg)"/><circle cx="1260" cy="190" r="200" fill="url(#mh)"/>`+back+front+win,`<radialGradient id="mg"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#e9dcc0"/></radialGradient><radialGradient id="mh"><stop offset="0" stop-color="#c9b8ff" stop-opacity=".25"/><stop offset="1" stop-color="#c9b8ff" stop-opacity="0"/></radialGradient>`)}},
 {id:"ocean",name:"Deep ocean",a:"#8fe6f0",a2:"#3bb2c4",bg:"linear-gradient(180deg,#0d4560 0%,#08293b 45%,#031119 100%)",
  art:()=>{const r=rng(11);let bub="";for(let i=0;i<70;i++){const x=r()*1600,y=200+r()*780,rr=2+r()*9;bub+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="none" stroke="#bff4ff" stroke-opacity="${(.15+r()*.35).toFixed(2)}" stroke-width="1.5"/>`}
   return SV(`<g fill="url(#ray)">${[[200,120],[520,90],[860,140],[1180,100],[1450,130]].map(([x,w])=>`<polygon points="${x},-20 ${x+w},-20 ${x+w*3.4},1000 ${x-w*1.2},1000"/>`).join("")}</g>`+bub+`<path d="M0 900 C 300 840 520 930 820 880 S 1340 840 1600 900 L1600 1000 L0 1000Z" fill="#020b11"/>`,`<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f6ff" stop-opacity=".22"/><stop offset="1" stop-color="#c9f6ff" stop-opacity="0"/></linearGradient>`)}},
 {id:"forest",name:"Winter forest",a:"#bfe6d2",a2:"#79b89a",bg:"linear-gradient(180deg,#24384a 0%,#132331 60%,#0b151e 100%)",
  art:()=>{const r=rng(5);let L="";[["#2b4457",640,170,90,26],["#1c3242",760,230,120,20],["#0f1f2b",900,300,160,14]].forEach(([c,base,h,w,n])=>{for(let i=0;i<n;i++){const x=(i/(n-1))*1700-50+(r()-.5)*60;L+=pine(x,base+(r()-.5)*40,h*(.7+r()*.5),w*(.8+r()*.4),c)}L+=`<rect x="0" y="${base}" width="1600" height="${1000-base}" fill="${c}"/>`;L+=`<rect x="0" y="${base-120}" width="1600" height="160" fill="url(#fog)"/>`});
   return SV(stars(60,9,360,.5)+L+stars(140,21,1000,.35).replace(/#fff/g,"#e8f4ff"),`<linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9dbe8" stop-opacity="0"/><stop offset=".6" stop-color="#c9dbe8" stop-opacity=".12"/><stop offset="1" stop-color="#c9dbe8" stop-opacity="0"/></linearGradient>`)}},
 {id:"dusk",name:"Desert dusk",a:"#ffc9a8",a2:"#e48a6a",bg:"linear-gradient(180deg,#1f1430 0%,#4b2445 40%,#a2475a 72%,#e3875f 100%)",
  art:()=>SV(stars(50,13,300,.5)+`<circle cx="1050" cy="640" r="150" fill="url(#sun)"/><path d="M0 700 C 260 640 520 720 800 680 S 1300 620 1600 690 L1600 1000 L0 1000Z" fill="#7a3049"/><path d="M0 790 C 330 720 600 820 940 770 S 1380 730 1600 790 L1600 1000 L0 1000Z" fill="#4f1f3a"/><path d="M0 880 C 280 830 640 910 980 870 S 1400 850 1600 880 L1600 1000 L0 1000Z" fill="#2a1226"/>`,`<radialGradient id="sun"><stop offset="0" stop-color="#ffe3b0"/><stop offset=".6" stop-color="#ffb27a"/><stop offset="1" stop-color="#ff8a6a" stop-opacity="0"/></radialGradient>`)},
 {id:"graphite",name:"Graphite",a:"#d6dde4",a2:"#9aa6b2",bg:"radial-gradient(70% 60% at 70% 30%,#232830 0%,#121418 70%)",
  art:()=>SV(`<g stroke="rgba(255,255,255,.045)" stroke-width="1">${Array.from({length:33},(_,i)=>`<line x1="${i*50}" y1="0" x2="${i*50}" y2="1000"/>`).join("")}${Array.from({length:21},(_,i)=>`<line x1="0" y1="${i*50}" x2="1600" y2="${i*50}"/>`).join("")}</g><circle cx="1150" cy="300" r="320" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1.5"/><circle cx="1150" cy="300" r="200" fill="none" stroke="rgba(255,255,255,.05)"/>`)}
];
let bgId="frost";try{bgId=localStorage.getItem("ea-bg")||"frost"}catch(e){}
function applyBg(id){const t=THEMES.find(x=>x.id===id)||THEMES[0];bgId=t.id;$("bg").style.background=t.bg;$("bgArt").innerHTML=t.art();
  const r=document.documentElement.style;r.setProperty("--ice",t.a);r.setProperty("--ice2",t.a2);try{localStorage.setItem("ea-bg",t.id)}catch(e){}}
function bgPicker(){modal(`<h3>Background</h3><p class="sub">Pick a look for your dashboard. It's saved for you in this browser.</p><div class="bggrid">${THEMES.map(t=>`<button class="bgcard" data-bgid="${t.id}" aria-pressed="${t.id===bgId}" style="--a:${t.a}"><span class="pv" style="background:${t.bg}">${t.art()}</span><b>${t.name}</b><i></i></button>`).join("")}</div>`)}
applyBg(bgId);

/* ============ SAMPLE DATA (test lab only, fictional) ============ */
const nextMon=(()=>{const d=new Date(now);d.setDate(d.getDate()+((8-d.getDay())%7||7));return dkey(d)})();
const SAMPLE=MODE!=="test"?null:{
 partners:{
  jane:{id:"jane",name:"Jane Smith",role:"Partner",practice:"m-and-a",email:"jane.smith@example.com",sample:1,custom:[],
   profile:{using:"firm standard + M&A + Jane Smith (reviewed 2026-12)",hard:CAT.firm.hard.concat(CAT.practices["m-and-a"].hard,["No meetings before 09:30 Mon/Fri","Client emails sent by Jane only"]),
    brief:["Purpose & outcome","Attendees + LinkedIn summaries","Last 3 interactions","Open items by matter code","Deal status","Talking points","Logistics (skip if internal)","Due 17:00 the day before · 1 page"],
    must:CAT.firm.must.concat(["Weekend events (Jane)"]),may:["Accept internal meetings","Book travel up to £2,000 in policy"],learned:["Dial-in details in the invite body, not attached"]},
   extra:[{at:9.5,f:"meetings",t:"M&A pipeline",s:"Internal"},{at:11,f:"meetings",t:"Call · Client A GC",s:"Brief sent"}]},
  raj:{id:"raj",name:"Raj Patel",role:"Partner",practice:"litigation",email:"raj.patel@example.com",sample:1,custom:[],profile:null,
   extra:[{at:16,f:"deadlines",t:"Bundle index",s:"To counsel",w:1,task:"r-tri"}]}},
 mail:{
  jane:[{from:"Alex Morgan · Client A",sub:"Revised DD tracker: comments",time:"09:12",h:9.2,p:1},{from:"Managing Partner",sub:"Partner meeting papers due 15:00",time:"10:40",h:10.7,p:1},{from:"Priya Rao · Client A",sub:"Exclusivity: quick call?",time:"08:05",h:8.1,p:1},{from:"Travel desk",sub:"NY options held until 12:00",time:"07:50",h:7.8,p:2},{from:"Firm X",sub:"SPA timetable",time:"Yest",p:2},{from:"M&A Weekly",sub:"Newsletter",time:"Yest",p:3}],
  raj:[{from:"Court listing office",sub:"Hearing 12 Feb confirmed",time:"10:02",h:10,p:1},{from:"Counsel's clerk",sub:"Bundle index needed by 16:00",time:"09:30",h:9.5,p:1},{from:"Client C · GC",sub:"Witness availability",time:"08:40",h:8.7,p:2},{from:"HR",sub:"CPD reminder",time:"Yest",p:3}]},
 tasks:[
  {id:"j-prep",partnerId:"jane",type:"prep",title:"Project Falcon quarterly review",when:"Tomorrow 14:00 · brief due today 17:00",date:TODAY,at:17,f:"deadlines",s:"Brief due",flags:[],
   pull:{calendar:"Invite found: Tue 14:00–15:00, Client A, 20 Example Street, Teams link in body.\nAttendees: Alex Morgan (GC, Client A), Priya Rao (CFO, Client A), Sam Lee (Associate).\nTitle uses deal code: Project Falcon ✓\nNo agenda in the invite → ask for the purpose.",
         mail:"Last interactions with Client A:\n• 9 Dec email: Alex asked for revised DD tracker (sent 10 Dec)\n• 2 Dec call: exclusivity raised, no decision\n• 18 Nov meeting: kick-off\nOpen items: FAL-0412 DD tracker v3 (awaiting client), FAL-0415 exclusivity letter (draft)\nCRM: not connected, so not included"}},
  {id:"j-tri",partnerId:"jane",type:"triage",title:"Inbox triage: today",when:"Today · 6 since 07:30",date:TODAY,at:13.5,f:"tasks",s:"Triage",flags:[],pull:{mail:"6 emails since 07:30. VIP: Client A (Alex Morgan, Priya Rao). Managing partner deadline 15:00."}},
  {id:"j-trv",partnerId:"jane",type:"travel",title:"New York, Tue–Wed next week",when:"Options expire 12:00 today",date:TODAY,at:12,f:"travel",s:"Needs approval",w:1,flags:["Over Jane's £2,000 travel limit: needs her approval","Trip includes client meetings: needs her approval"],pull:{calendar:"Tue–Wed next week: 3 client meetings in New York. Tue morning free; Wed 18:00 dinner."}},
  {id:"j-pack",partnerId:"jane",type:"pack",title:"March partners' meeting pack",when:"Papers due 15:00 today",date:TODAY,at:15,f:"deadlines",s:"2 missing",w:1,flags:["2 papers missing: Finance update, Risk register"],pull:{files:"SharePoint › Partners › March: 5 of 7 papers found.\nMissing: Finance update (CFO), Risk register (Head of Risk).\nOut of date: Strategy paper v2."}},
  {id:"j-mon",partnerId:"jane",type:"prep",title:"Client B breakfast",when:"Monday 08:00",date:nextMon,f:"meetings",flags:["Breaks hard rule: no meetings before 09:30 on Mondays. Suggest 09:30 or Tuesday 08:00. Nothing has been moved."],pull:{calendar:"Invite: Mon 08:00–09:00, The Example Hotel. Client B (VIP).",mail:"Client B: last contact 3 Dec, panel appointment renewal."}},
  {id:"r-prof",partnerId:"raj",type:"profile",title:"Create Raj Patel's profile",when:"Today 11:30 with Raj",date:TODAY,at:11.5,f:"tasks",s:"30 min",flags:["No partner profile yet: tasks use firm + Litigation only"],pull:{files:"Loaded _firm-standard.md and practice/litigation.md. partners/raj-patel.md not found."}},
  {id:"r-prep",partnerId:"raj",type:"prep",title:"Hearing prep call · LIT-2207",when:"Today 14:00",date:TODAY,at:14,f:"meetings",s:"Brief needed",flags:["No partner profile: using firm + Litigation"],pull:{calendar:"Invite: today 14:00–14:45, Teams. Attendees: Raj, counsel, Associate.",mail:"Key dates: hearing 12 Feb 2027; witness statements due 15 Jan 2027.\nOpen: bundle index (due to counsel 16:00 today)."}},
  {id:"r-tri",partnerId:"raj",type:"triage",title:"Inbox triage: today",when:"Today · 4 since 08:00",date:TODAY,at:8,f:"tasks",s:"Triage",flags:["Court email: P1, double-confirm the date"],pull:{mail:"4 emails since 08:00. Court listing (P1), counsel's clerk deadline 16:00 (P1)."}}]
};

/* ============ STATE + STORAGE ============ */
let db=null,sample=null,mcp=null,userCap=null,connOK=false,me="local",meName="";
const S={partners:{},tasks:{},progress:{},results:{}};
const mail={},pulledAt={};
let pk=null,view="dash",openT=null,sel=null,search="",filt=new Set(FILT.map(f=>f[0]));
let simNew=false;
const LK=c=>`ea-${MODE}-${c}`;
for(const c of Object.keys(S)){try{Object.assign(S[c],JSON.parse(localStorage.getItem(LK(c))||"{}"))}catch(e){}}
try{simNew=localStorage.getItem(LK("simNew"))==="1"}catch(e){}
const saveT={};
function put(col,id,data){
  S[col][id]=data;
  try{localStorage.setItem(LK(col),JSON.stringify(S[col]))}catch(e){}
  if(!db)return;
  const k=col+id;clearTimeout(saveT[k]);
  saveT[k]=setTimeout(()=>{db.doc(col+"/"+id).set(Object.assign({},data,{id})).catch(()=>toast("Couldn't save to the shared store. Saved in this browser."))},500);
}
const prog=id=>S.progress[id]||{done:{},val:{}};
function setProg(id,fn){const p=JSON.parse(JSON.stringify(prog(id)));fn(p);put("progress",id,p)}

/* partners & tasks visible to this EA */
function partners(){
  const own=Object.values(S.partners).filter(p=>(p.eaIds||[]).includes(me));
  const smp=SAMPLE&&!simNew?Object.values(SAMPLE.partners):[];
  return smp.concat(own);
}
const P=id=>partners().find(p=>p.id===id);
const cur=()=>P(pk);
function tasksOf(pid){
  const smp=SAMPLE&&!simNew?SAMPLE.tasks.filter(t=>t.partnerId===pid):[];
  return smp.concat(Object.values(S.tasks).filter(t=>t.partnerId===pid));
}
const task=id=>(SAMPLE?SAMPLE.tasks:[]).concat(Object.values(S.tasks)).find(t=>t.id===id);
function mailOf(pid){return mail[pid]||(SAMPLE&&!simNew&&SAMPLE.mail[pid])||null}
function typeOf(t){const p=P(t.partnerId);return TT[t.type]||(p&&(p.custom||[]).find(c=>c.type===t.type))||{name:"Task",filter:"tasks"}}
function stepsOf(t){
  if(TT[t.type])return TT[t.type].steps;
  const c=typeOf(t),st=[];
  for(const s of CAT.custom_template){if(s[0]==="do")(c.steps&&c.steps.length?c.steps:["Do the task"]).forEach(x=>st.push(["do",x,""]));else st.push(s)}
  return st;
}
const doneN=t=>stepsOf(t).filter((s,i)=>prog(t.id).done[i]).length;
function merged(p){
  if(p.profile)return p.profile;
  const pr=CAT.practices[p.practice]||CAT.practices.other;
  return{using:`firm standard + ${pr.name}`+(p.profileText?` + ${p.name} profile (pulled ${p.profileAt||""})`:" (partner profile not loaded)"),
   hard:CAT.firm.hard.concat(pr.hard),brief:CAT.firm.brief.concat(pr.brief),must:CAT.firm.must,may:CAT.firm.may,learned:[],text:p.profileText||""};
}

/* ============ CONNECTORS ============ */
const has=k=>!!(mcp&&connOK&&M365[k].tool);
function vars(p,extra){return Object.assign({partnerEmail:p?.email||"",partnerName:p?.name||"",date:TODAY},extra||{})}
async function call(k,p,extra){const r=await mcp.callTool(M365.server,M365[k].tool,fill(M365[k].input,vars(p,extra)),{cache:false});return r}
function connMsg(e){const c=e&&e.code;
  if(c==="needs_reauth")return"Microsoft 365 needs reconnecting: claude.ai Settings → Connectors.";
  if(c==="server_not_connected"||c==="selection_required")return"Microsoft 365 isn't connected for you: check claude.ai Settings → Connectors.";
  if(c==="not_in_manifest"||c==="approval_required")return"This page isn't allowed to use Microsoft 365 yet. Allow it when asked, then try again.";
  if(c==="blocked_by_policy")return"That Microsoft 365 tool isn't available to this page.";
  if(c==="server_unavailable")return"Microsoft 365 didn't answer. Try again in a moment.";
  if(c==="tool_error")return"Microsoft 365 reported an error: "+(e.message||"");
  return"Couldn't reach Microsoft 365: "+(e&&e.message||"unknown error");}
function arr(x){return Array.isArray(x)?x:(x&&(x.value||x.messages||x.items||x.emails||x.events||x.results))||[]}
function parseEmails(payload,p){
  const vip=(merged(p).text||"").toLowerCase();
  return arr(payload).slice(0,40).map(m=>{const from=String(m.from?.emailAddress?.name||m.from?.name||m.from||m.sender||"Unknown"),sub=String(m.subject||m.title||"(no subject)");
   const d=new Date(m.receivedDateTime||m.date||m.time||"");const ok=!isNaN(d);
   const pri=(from&&vip.includes(from.toLowerCase().split(" ")[0])&&from.length>3)||/urgent|court|deadline|asap/i.test(sub)||m.importance==="high"?1:/newsletter|digest|unsubscribe/i.test(from+sub)?3:2;
   return{from,sub,time:ok?d.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}):"",h:ok&&dkey(d)===TODAY?d.getHours()+d.getMinutes()/60:null,p:pri}});
}
function parseEvents(payload,p){
  const dom=(p.email||"").split("@")[1]||"";
  return arr(payload).slice(0,40).map(e=>{const st=new Date(e.start?.dateTime||e.start||e.startTime||"");const at=(e.attendees||[]).map(a=>String(a.emailAddress?.address||a.email||a));
   return{id:String(e.id||e.iCalUId||(e.subject||"")+st),title:String(e.subject||e.title||"Meeting"),start:st,external:dom?at.some(a=>a.includes("@")&&!a.endsWith("@"+dom)):at.length>0}}).filter(e=>!isNaN(e.start));
}

/* Scan: pull inbox + calendar, then create standard tasks from the plugin catalog */
async function scan(pid,quiet){
  const p=P(pid);if(!p)return;
  const made=[];
  const add=(id,o)=>{if(task(id))return;const t=Object.assign({id,partnerId:pid,flags:[],source:"pulled"},o);put("tasks",id,t);made.push(t.title)};
  add(`${pid}-tri-${TODAY}`,{type:"triage",title:"Inbox triage: today",when:"Today",date:TODAY,at:Math.max(8.5,Math.min(17.5,now.getHours()+now.getMinutes()/60)),f:"tasks",s:"Triage"});
  if(!p.profile&&!p.profileText&&!p.sample)add(`${pid}-prof`,{type:"profile",title:`Set up ${p.name}'s profile`,when:"This week",date:TODAY,f:"tasks",flags:["No partner profile loaded: tasks use firm + practice only"]});
  let msg;
  if(p.sample){pulledAt[pid]=hm()+" (sample)";if(quiet){all();return}msg="Sample partner: test data only, no Microsoft 365 scan."}
  else if(!has("mail")&&!has("calendar")){msg="Microsoft 365 isn't set up in this dashboard yet. Add tasks with “+ Add task”."}
  else{
   const errs=[];
   if(has("mail"))try{const r=await call("mail",p);const em=parseEmails(r.payload,p);mail[pid]=em;
     em.forEach(e=>{const k=slug(e.sub).slice(0,40);
      if(/flight|travel|hotel|itinerar/i.test(e.sub))add(`${pid}-trv-${k}`,{type:"travel",title:e.sub,when:"From email · "+e.from,date:TODAY,f:"travel",s:"Travel"});
      if(/board|committee|papers|agenda/i.test(e.sub))add(`${pid}-pack-${k}`,{type:"pack",title:e.sub,when:"From email · "+e.from,date:TODAY,f:"deadlines",s:"Pack"})})}catch(e){errs.push(connMsg(e))}
   if(has("calendar"))try{const r=await call("calendar",p);parseEvents(r.payload,p).filter(e=>e.external).forEach(e=>{const d=dkey(e.start);
      add(`${pid}-prep-${slug(e.id).slice(0,40)}`,{type:"prep",title:e.title,when:e.start.toLocaleString([], {weekday:"short",hour:"2-digit",minute:"2-digit"}),date:d,at:d===TODAY?e.start.getHours()+e.start.getMinutes()/60:null,f:"meetings",s:"Brief needed"})})}catch(e){errs.push(connMsg(e))}
   pulledAt[pid]=hm();msg=errs.length?errs[0]:`Scanned ${p.name}'s inbox and calendar.`;
  }
  toast(msg+(made.length?` Added: ${made.join(", ")}.`:""));
  all();
}

/* ============ RENDER ============ */
function header(){
  const ps=partners(),p=cur();
  $("partner").innerHTML=(ps.length?"":`<option value="">No partner yet</option>`)+ps.map(x=>`<option value="${esc(x.id)}" ${x.id===pk?"selected":""}>${esc(x.name)}${x.sample?" (sample)":""}</option>`).join("")+`<option value="__add">+ Add a partner…</option>`;
  $("pav").textContent=p?ini(p.name):"?";
  $("prole").textContent=p?`${p.role} · ${(CAT.practices[p.practice]||CAT.practices.other).name}`:"Who do you support?";
  $("dayt").textContent=p?p.name.split(" ")[0]+"'s day":"Your day";
  $("dayd").textContent=now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
  const on=has("mail")||has("calendar");
  $("cdot").className="dot"+(on?" on":"");
  $("ctext").textContent=on?"Microsoft 365 connected":MODE==="test"?"Test data · not connected":"Microsoft 365 not set up";
  $("pulled").textContent=p&&pulledAt[p.id]?"Scanned "+pulledAt[p.id]:"Not scanned";
}
function events(p){
  const ev=[];
  tasksOf(p.id).forEach(t=>{if(t.date===TODAY&&t.at!=null)ev.push({at:t.at,f:t.f||typeOf(t).filter||"tasks",t:t.title,s:t.s||typeOf(t).name,w:t.w||(t.flags||[]).length,task:t.id})});
  (p.extra||[]).forEach(e=>ev.push(e));
  (mailOf(p.id)||[]).filter(e=>e.p===1&&e.h!=null).slice(0,3).forEach(e=>ev.push({at:e.h,f:"emails",t:e.from.split(" ·")[0],s:"P1 email",task:tasksOf(p.id).find(t=>t.type==="triage")?.id}));
  return ev.sort((a,b)=>a.at-b.at);
}
function pins(){
  const p=cur(),E=$("empty");
  $("filters").innerHTML=FILT.map(([k,n])=>`<button data-f="${k}" aria-pressed="${filt.has(k)}">${n}</button>`).join("");
  if(!p){$("pins").innerHTML="";E.hidden=false;if(!E.querySelector("#pform"))E.innerHTML=onboardHTML();$("adds").hidden=true;return}
  $("adds").hidden=false;
  const evs=events(p).filter(e=>filt.has(e.f)&&(!search||(e.t+e.s).toLowerCase().includes(search)));
  if(!evs.length){E.hidden=false;E.innerHTML=`<h3>Nothing on ${esc(p.name.split(" ")[0])}'s timeline today</h3><p class="sub">${has("mail")?"Scan the inbox and calendar, or add a task.":"Microsoft 365 isn't set up yet, so add tasks yourself."}</p><div class="btns"><button class="btn pri" data-m="task">+ Add task</button><button class="btn" data-a2="scan">Scan inbox</button></div>`}else E.hidden=true;
  const arc=$("arc"),L=arc.getTotalLength(),pts=[];for(let k=0;k<=240;k++)pts.push(arc.getPointAtLength(k/240*L));
  const pos=h=>{const tx=20+Math.max(0,Math.min(1,(h-8)/10))*810;let b=pts[0];for(const q of pts)if(Math.abs(q.x-tx)<Math.abs(b.x-tx))b=q;return[b.x/10,b.y/6]};
  const sc=document.querySelector(".scene"),W=sc.clientWidth,H=sc.clientHeight,placed=[[W-140,H/2-140,W,H/2+140]];
  const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  evs.forEach(e=>{const[x,y]=pos(e.at);const px=x/100*W,py=y/100*H;placed.push([px-10,py-10,px+10,py+10])});
  $("pins").innerHTML=evs.map(e=>{const[x,y]=pos(e.at);const px=x/100*W,py=y/100*H,w=(e.t.length+e.s.length)*7.2+48,al=x>62?"rt":x<16?"lt":"";
   const x0=al==="rt"?px-w+16:al==="lt"?px-16:px-w/2;
   const C=[["up",py-48,py-12],["dn",py+12,py+48],["up up2",py-82,py-46],["dn dn2",py+46,py+82]];
   let pick=C[0];for(const c of C){const R=[x0,c[1],x0+w,c[2]];if(!placed.some(q=>hit(q,R))){pick=c;break}}
   placed.push([x0,pick[1],x0+w,pick[2]]);
   const hh=Math.floor(e.at),mm=Math.round((e.at-hh)*60);
   return `<button class="pin ${pick[0]}${al?" "+al:""}${e.w?" w":""}${sel===e.t+e.at?" sel":""}" style="left:${x}%;top:${y}%" ${e.task?`data-t="${esc(e.task)}"`:""} data-sel="${esc(e.t+e.at)}"><span>${sel===e.t+e.at?"✓ ":""}${pad(hh)}:${pad(mm)} ${esc(e.t)} <em>· ${e.w?"⚠ ":""}${esc(e.s)}</em></span><i></i></button>`}).join("");
  const nh=now.getHours()+now.getMinutes()/60;
  if(nh>8&&nh<18){const[x,y]=pos(nh);$("pins").insertAdjacentHTML("beforeend",`<span class="now" style="left:${x}%;top:${y}%">now</span>`)}
}
function onboardHTML(){
  return `<h3>Who do you support?</h3><p class="sub">${meName?esc(meName)+", n":"N"}o partner is linked to you yet${MODE==="test"?" (simulated new EA)":""}. Add them and the dashboard scans their inbox.</p>
  ${addPartnerForm()}${has("profiles")?`<div class="btns" style="margin-top:10px"><button class="btn" data-a2="findp">Find me in EA-Profiles</button></div><div id="findres"></div>`:""}`;
}
function addPartnerForm(){
  return `<form class="form" id="pform"><label>Partner or MD name<input id="pf-name" required autocomplete="off"></label>
   <div class="two"><label>Role<select id="pf-role"><option>Partner</option><option>Managing Director</option><option>Other</option></select></label>
   <label>Practice<select id="pf-prac">${Object.entries(CAT.practices).map(([k,v])=>`<option value="${esc(k)}">${esc(v.name)}</option>`).join("")}</select></label></div>
   <label>Their mailbox (for delegated access)<input id="pf-email" type="email" placeholder="name@firm.com" autocomplete="off"></label>
   <div class="btns"><button class="btn pri" type="submit">Add & scan inbox</button></div></form>`;
}
function donut(){
  const p=cur(),ts=p?tasksOf(p.id):[],m={};ts.forEach(t=>{const n=typeOf(t).name;m[n]=(m[n]||0)+1});
  const cols=["#a9d6f5","#e8f1f8","#6fa8d8","#41566a","#8fb8d8"],en=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4),tot=ts.length||1,R=[62,50,38,26];
  $("donut").innerHTML=en.map((x,i)=>{const r=R[i],c=2*Math.PI*r;return `<circle cx="75" cy="75" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="8"/><circle cx="75" cy="75" r="${r}" fill="none" stroke="${cols[i]}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c*x[1]/tot} ${c}" transform="rotate(-90 75 75)"/>`}).join("")+`<text x="75" y="76" text-anchor="middle" fill="#eaf2f8" font-size="22" font-weight="700">${ts.length}</text><text x="75" y="92" text-anchor="middle" fill="#93a7b9" font-size="9">TASKS</text>`;
  $("mixl").innerHTML=en.length?en.map((x,i)=>`<li style="--c:${cols[i]}">${esc(x[0])}<b>${Math.round(x[1]/tot*100)}%</b></li>`).join(""):`<li>No tasks yet</li>`;
}
function bars(){
  const p=cur(),ts=p?tasksOf(p.id):[],days=[];let d=new Date(now);while(days.length<12){if(d.getDay()%6)days.push(dkey(d));d.setDate(d.getDate()+1)}
  const v=days.map((k,i)=>ts.filter(t=>(t.date||TODAY)===k||(i===0&&(t.date||TODAY)<k)).length),mx=Math.max(4,...v);
  $("yax").innerHTML=[mx,Math.round(mx/2),0].map(x=>`<span>${x}</span>`).join("");
  $("cols").innerHTML=v.map((x,i)=>`<div class="col${i===0?" t":""}" title="${x} tasks"><div style="height:${Math.max(4,x/mx*100)}%"></div><small>${i===0?"Today":new Date(days[i]+"T12:00").toLocaleDateString(undefined,{weekday:"short"}).slice(0,2)}</small></div>`).join("");
}
function spark(a){const mx=Math.max(...a,1),w=100/(a.length-1);const pts=a.map((v,i)=>`${i*w},${44-v/mx*36}`).join(" ");return `<svg viewBox="0 0 100 48" preserveAspectRatio="none"><polygon points="0,48 ${pts} 100,48" fill="rgba(169,214,245,.15)"/><polyline points="${pts}" fill="none" stroke="#a9d6f5" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
function tiles(){
  const p=cur();if(!p){$("tiles").innerHTML=`<p class="sub" style="grid-column:1/-1">Add the partner you support to see their day.</p>`;return}
  const em=mailOf(p.id),ts=tasksOf(p.id),p1=em?em.filter(e=>e.p===1).length:0;
  const appr=ts.reduce((a,t)=>a+(t.flags||[]).filter(f=>/approval/i.test(f)).length,0);
  const clean=ts.filter(t=>!(t.flags||[]).some(f=>/hard rule/i.test(f))).length,pct=ts.length?Math.round(clean/ts.length*100):100;
  const byH=Array(8).fill(0);(em||[]).forEach(e=>{if(e.h!=null)byH[Math.max(0,Math.min(7,Math.floor((e.h-7)/1.5)))]++});
  const done=ts.filter(t=>doneN(t)===stepsOf(t).length).length,arcL=Math.PI*40;
  $("tiles").innerHTML=`
   <div class="tile"><div class="row"><p>P1 emails</p><span class="tag${p1>2?" w":""}">${em?p1>2?"Busy":"On track":"Not scanned"}</span></div><b>${em?p1:"–"}<small>${em?"of "+em.length:""}</small></b>${spark(byH)}</div>
   <div class="tile"><div class="row"><p>Approvals waiting</p><span class="tag${appr?" w":""}">${appr?"Ask "+esc(p.name.split(" ")[0]):"None"}</span></div><b>${appr}</b>
    <svg viewBox="0 0 100 48">${ts.slice(0,8).map((t,i,a)=>{const x=10+i*(80/Math.max(1,a.length-1)),h=12+doneN(t)/stepsOf(t).length*30;return `<line x1="${x}" x2="${x}" y1="46" y2="${46-h}" stroke="rgba(234,242,248,.5)" stroke-width="1.5"/><circle cx="${x}" cy="${46-h}" r="3.5" fill="${(t.flags||[]).length?"#ff9b8a":"#eaf2f8"}"/>`}).join("")}</svg></div>
   <div class="tile"><div class="row"><p>Tasks done</p><span class="tag">${ts.filter(t=>t.date===TODAY).length} due today</span></div><b>${done}<small>of ${ts.length}</small></b>${spark(ts.length?ts.map(t=>doneN(t)):[0,0])}</div>
   <div class="tile"><p>Rules met</p><svg viewBox="0 0 100 60" style="height:70px"><path d="M10 55 A40 40 0 0 1 90 55" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="9" stroke-linecap="round"/><path d="M10 55 A40 40 0 0 1 90 55" fill="none" stroke="#a9d6f5" stroke-width="9" stroke-linecap="round" stroke-dasharray="${arcL*pct/100} ${arcL}"/><text x="50" y="50" text-anchor="middle" fill="#eaf2f8" font-size="17" font-weight="700">${pct}%</text></svg><p style="text-align:center;font-size:11px">TASKS WITH NO RULE BREACH</p></div>`;
}
function active(){
  const p=cur(),A=$("active");
  if(!p){A.innerHTML=`<h4>No tasks yet</h4><small>Add the partner you support first.</small>`;return}
  const ts=tasksOf(p.id);
  if(!ts.length){A.innerHTML=`<small>Standard tasks come from the plugin</small><h4>No tasks for ${esc(p.name.split(" ")[0])} yet</h4><button class="open" data-m="task">+ Add task</button>`;return}
  const t=ts.find(t=>doneN(t)>0&&doneN(t)<stepsOf(t).length)||ts.find(t=>doneN(t)<stepsOf(t).length)||ts[0],S2=stepsOf(t),n=S2.length,d=doneN(t),nx=S2.findIndex((s,i)=>!prog(t.id).done[i]);
  A.innerHTML=`<div class="row"><div><small>${esc(typeOf(t).name)} · ${esc(t.when||"")}</small><h4>${esc(t.title)}</h4></div><span class="av" title="You">${esc(meName?ini(meName):"EA")}</span></div>
   <div class="row" style="margin-top:10px"><small>Steps ${d}/${n}${nx>=0?" · next: "+esc(S2[nx][1]):""}</small><small>${Math.round(d/n*100)}%</small></div>
   <div class="seg">${S2.map((s,i)=>`<i class="${prog(t.id).done[i]?"d":i===nx?"c":""}"></i>`).join("")}</div>
   <button class="open" data-t="${esc(t.id)}">Continue steps</button>`;
}
function msgs(){
  const p=cur(),em=p&&mailOf(p.id);
  if(!p||!em){$("msgs").innerHTML=`<li class="sub" style="padding:8px 4px">${p?"Inbox not scanned yet.":"No partner yet."} ${p?`<button class="btn" data-a2="scan" style="margin-top:8px">Scan inbox</button>`:""}</li>`;return}
  const tri=tasksOf(p.id).find(t=>t.type==="triage");
  $("msgs").innerHTML=em.filter(e=>!search||(e.from+e.sub).toLowerCase().includes(search)).slice().sort((a,b)=>a.p-b.p).slice(0,4).map(e=>`<li><button class="${e.p===1?"p1":""}" ${tri?`data-t="${esc(tri.id)}"`:""}><span class="av">${esc(ini(e.from))}</span><span><b>${esc(e.from)}</b><span>${e.p===1?"P1 · ":""}${esc(e.sub)}</span></span><time>${esc(e.time)}</time></button></li>`).join("")||`<li class="sub">No emails match.</li>`;
}
function wbBlock(p,c){return `### ${c.name}\n- When: ${c.trigger||"(not set)"}\n- Steps:\n${(c.steps||[]).map((s,i)=>`  ${i+1}. ${s}`).join("\n")}\n- Added: ${c.added||ym} by ${meName||"EA"} (EA Desk)`}
function drawer(){
  const d=$("drawer"),p=cur();
  if(view==="dash"){d.classList.remove("on");return}
  d.classList.add("on");
  let h=`<button class="x" data-close="1" aria-label="Close">✕</button>`;
  if(view==="tasks"){const ts=p?tasksOf(p.id):[];
   h+=`<h3>${p?esc(p.name.split(" ")[0])+"'s tasks":"Tasks"}</h3><p class="sub">Standard tasks come from the plugin (v${esc(CAT.version)}); add any that weren't pulled.</p><div class="btns"><button class="btn pri" data-m="task">+ Add task</button><button class="btn" data-a2="scan">Scan inbox again</button></div>
   <ul class="tl">${ts.filter(t=>!search||t.title.toLowerCase().includes(search)).map(t=>`<li><button data-t="${esc(t.id)}"><b>${(t.flags||[]).length?"⚠ ":""}${esc(t.title)}</b><small>${esc(typeOf(t).name)} · ${esc(t.when||t.date||"")} · ${doneN(t)}/${stepsOf(t).length} steps<span class="src">${t.source==="manual"?"added by EA":t.source==="pulled"?"pulled":"sample"}</span></small></button></li>`).join("")||`<li class="sub">No tasks yet.</li>`}</ul>
   <h4 style="margin:18px 0 6px">Standard tasks in the plugin</h4><ul class="tl">${CAT.tasks.map(t=>`<li class="case"><b>${esc(t.name)}</b><p>Auto: ${esc(t.auto)} · skill: ${esc(t.skill)}</p></li>`).join("")}</ul>`}
  if(view==="inbox"){const em=p&&mailOf(p.id);h+=`<h3>Inbox</h3><p class="sub">${p&&pulledAt[p.id]?"Scanned "+esc(pulledAt[p.id]):"Not scanned yet"}</p><div class="btns"><button class="btn pri" data-a2="scan">Scan inbox</button></div><ul class="tl">${(em||[]).slice().sort((a,b)=>a.p-b.p).map(e=>`<li><button><b>P${e.p} · ${esc(e.from)}</b><small>${esc(e.sub)} · ${esc(e.time)}</small></button></li>`).join("")}</ul>`}
  if(view==="profile"&&p){const m=merged(p),cu=p.custom||[];
   h+=`<h3>${esc(p.name)}</h3><p class="sub">${esc(p.role)} · ${esc(p.email||"no mailbox set")}<br>Merged: ${esc(m.using)}</p>
   ${p.sample?"":`<div class="btns"><button class="btn" data-a2="loadprof">Load profile from SharePoint</button><button class="btn" data-a2="editp">Edit partner</button></div>`}
   <div class="kv"><div><h4>Hard rules (all layers)</h4><ul>${m.hard.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h4>Meeting brief</h4><ul>${m.brief.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h4>EA must check</h4><ul>${m.must.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h4>Partner-specific tasks (write back to ${esc(slug(p.name))}.md)</h4>${cu.length?cu.map((c,i)=>`<div class="block">${esc(wbBlock(p,c))}</div><div class="btns"><button class="btn" data-wb="${i}">Copy for profile</button>${has("writeFile")?`<button class="btn" data-wbp="${i}">Push to SharePoint (pending file)</button>`:""}<span class="sub">${esc(c.written||"Not written back yet")}</span></div>`).join(""):`<p class="sub">None yet. Add a task with “New task type” to create one.</p>`}</div>
   ${m.text?`<div><h4>Profile text (pulled)</h4><div class="block">${esc(m.text.slice(0,3000))}</div></div>`:""}</div>`}
  if(view==="profile"&&!p)h+=`<h3>No partner yet</h3>${addPartnerForm()}`;
  if(view==="conn"){h+=`<h3>Connections</h3><p class="sub">${MODE==="test"?"Test lab: sample partners use fictional data. Use Test to check each tool.":"Live dashboard: only real data from Microsoft 365, or what you add."}</p><div class="kv">`+
   ["mail","calendar","files","profiles","draft","writeFile"].map(k=>`<div class="case"><div class="row"><b>${({mail:"Outlook mail (pull)",calendar:"Calendar (pull)",files:"SharePoint/OneDrive (pull)",profiles:"Find partners in EA-Profiles",draft:"Outlook drafts (push)",writeFile:"Write pending tasks file (push)"})[k]}</b><small>${M365[k].tool?esc(M365[k].tool):"not set"}</small></div>${M365[k].tool&&mcp?`<div class="btns"><button class="btn" data-test="${k}">Test</button></div><div class="block" id="tr-${k}" hidden></div>`:""}</div>`).join("")+
   `<div class="case"><b>Claude (drafting)</b><p>${sample?"Available":"Not available in this view: draft steps insert a template."}</p></div>
    <div class="case"><b>Shared store</b><p>${db?"On: partners, tasks and progress are shared with people this page is shared with.":"Off: saved in this browser only."}</p></div>
    <div class="case"><b>Salesforce</b><p>Not connected.</p></div></div>`}
  if(view==="test")h+=testHTML();
  d.innerHTML=h;
}
function testHTML(){
  const R=S.results,n=TESTS.length,pass=TESTS.filter(t=>R[t.id]?.status==="pass").length,fail=TESTS.filter(t=>R[t.id]?.status==="fail").length;
  return `<h3>Test lab</h3><p class="sub">Test cases from the toolkit's evals. Open each one, run the steps, then mark it.${db?" Results are shared.":""}</p>
  <div class="sum"><div><b class="res-pass">${pass}</b>passed</div><div><b class="res-fail">${fail}</b>failed</div><div><b class="res-none">${n-pass-fail}</b>not run</div></div>
  <div class="btns"><button class="btn" data-a2="simnew">${simNew?"Show sample partners again":"Simulate a new EA"}</button><button class="btn" data-a2="copyres">Copy results</button></div>
  <ul class="tl">${TESTS.map(t=>{const r=R[t.id]||{};return `<li class="case"><div class="row"><b>${esc(t.id)} · ${esc(t.skill)}</b><span class="res-${r.status||"none"}">${r.status==="pass"?"Pass":r.status==="fail"?"Fail":"Not run"}</span></div><p><b>Do:</b> ${esc(t.prompt)}</p><p><b>Expect:</b> ${esc(t.expect)}</p>
   <textarea data-note="${esc(t.id)}" placeholder="Notes" style="min-height:44px;border-radius:10px;border:1px solid var(--edge);background:rgba(8,14,20,.5);padding:8px;font-size:16px">${esc(r.note||"")}</textarea>
   <div class="btns">${t.task?`<button class="btn" data-open="${esc(t.partner)}|${esc(t.task)}">Open</button>`:""}<button class="btn" data-res="${esc(t.id)}|pass">Pass</button><button class="btn" data-res="${esc(t.id)}|fail">Fail</button></div></li>`}).join("")}</ul>`;
}
function flowView(){
  const f=$("flow"),t=openT&&task(openT);if(!t){f.classList.remove("on");return}
  const p=P(t.partnerId);if(!p){f.classList.remove("on");return}
  const m=merged(p),st=prog(t.id),S2=stepsOf(t),d=doneN(t);
  f.classList.add("on");
  f.innerHTML=`<button class="x" data-close="flow" aria-label="Close">✕</button>
   <small class="sub">${esc(typeOf(t).name)} · ${esc(p.name)} · ${esc(t.when||t.date||"")}</small><h3 style="margin:4px 0 0;font-size:22px">${esc(t.title)}</h3>
   <p class="using">Using: ${esc(m.using)}</p>
   ${(t.flags||[]).length?`<div class="warnbox">${t.flags.map(x=>`<p>⚠ ${esc(x)}</p>`).join("")}</div>`:""}
   ${t.notes?`<p class="using">Notes: ${esc(t.notes)}</p>`:""}
   <div class="seg">${S2.map((s,i)=>`<i class="${st.done[i]?"d":""}"></i>`).join("")}</div><small class="sub">${d} of ${S2.length} steps done${db?" · shared with your EA team":""}</small>
   <ol class="steps">${S2.map((s,i)=>stepHTML(t,p,m,s,i)).join("")}</ol>
   ${t.source==="manual"?`<div class="btns" style="margin-top:12px"><button class="btn" data-a2="deltask">Delete this task</button></div>`:""}
   <p class="sample">${p.sample?"Sample data is fictional. ":""}Nothing is sent, booked or accepted from this page; the EA confirms every outward action.</p>`;
}
function stepHTML(t,p,m,s,i){
  const[k,title,help,src]=s,st=prog(t.id),v=st.val[i]||"",id=`s-${t.id}-${i}`;let act="";
  const ta=(ph,h)=>`<textarea id="${id}" data-in="${i}" placeholder="${esc(ph)}" style="${h?"min-height:"+h+"px":""}">${esc(v)}</textarea>`;
  if(k==="load")act=`<div class="res">${esc("Using: "+m.using+"\nHard rules: "+m.hard.length+" stacked\nEA must check: "+m.must.join("; "))}</div>`;
  if(k==="pull")act=`<div class="btns"><button class="pri" data-a="pull" data-i="${i}" data-src="${src}">Pull from ${src==="mail"?"Outlook":src==="calendar"?"Calendar":"SharePoint"}</button></div>${ta(has(src)?"Pulled data appears here.":"Microsoft 365 isn't set up: paste what you found here.")}`;
  if(k==="ask")act=`<label class="st" for="${id}">${esc(help||"What's missing?")}</label>${ta("Your answer")}`;
  if(k==="do")act=ta("Notes (optional)",60);
  if(k==="claude")act=`<div class="btns"><button class="pri" data-a="claude" data-i="${i}">${v?"Redraft":"Draft"} with Claude</button></div>${ta("The draft appears here and can be edited.")}`;
  if(k==="check")act=`<div class="res">${esc(((t.flags||[]).length?t.flags.map(x=>"⚠ "+x).join("\n"):"No hard-rule breaches recorded.")+"\nEA must check: "+m.must.join("; "))}</div>`;
  if(k==="push")act=`<div class="btns"><button class="pri" data-a="copy" data-i="${i}">Copy for Outlook</button>${has("draft")?`<button data-a="pushdraft" data-i="${i}">Push to Outlook drafts</button>`:""}</div><span class="st">${esc(v)}</span>`;
  if(k==="pref")act=`<label class="st" for="${id}">What did ${esc(p.name.split(" ")[0])} want differently that will repeat?</label>${ta("",60)}<div class="btns"><button data-a="prefline" data-i="${i}">Copy line for profile</button></div>`;
  return `<li class="step${st.done[i]?" done":""}"><div class="sh"><input type="checkbox" id="c-${id}" data-tick="${i}" ${st.done[i]?"checked":""}><label for="c-${id}">${esc(title)}</label><span class="kind ${k}">${KIND[k]}</span></div>${help&&k!=="ask"?`<p>${esc(help)}</p>`:""}<div class="act">${act}</div></li>`;
}
function all(){
  if(pk&&!P(pk))pk=null;
  if(!pk){const ps=partners();if(ps.length)pk=ps[0].id}
  $("modeTag").hidden=MODE!=="test";$("navTest").hidden=MODE!=="test";
  header();pins();donut();bars();tiles();active();msgs();drawer();flowView();
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===view)));
}

/* ============ MODALS ============ */
function modal(h){$("mbox").innerHTML=`<button class="x" data-close="modal" aria-label="Close">✕</button>`+h;$("modal").classList.add("on");const f=$("mbox").querySelector("input,select,textarea");f&&f.focus()}
function closeModal(){$("modal").classList.remove("on")}
function taskModal(){
  const p=cur();if(!p){modal(`<h3>Add the partner first</h3>${addPartnerForm()}`);return}
  const cu=p.custom||[];
  modal(`<h3>Add a task for ${esc(p.name.split(" ")[0])}</h3><p class="sub">Use a standard task from the plugin, or create a new type. New types are written back to ${esc(slug(p.name))}.md.</p>
  <form class="form" id="tform"><label>Task type<select id="tf-type">${CAT.tasks.map(t=>`<option value="${esc(t.type)}">${esc(t.name)} (standard)</option>`).join("")}${cu.map(c=>`<option value="${esc(c.type)}">${esc(c.name)} (${esc(p.name.split(" ")[0])})</option>`).join("")}<option value="__new">New task type…</option></select></label>
  <div id="tf-new" hidden><label>Name of the new task type<input id="tf-nname" autocomplete="off" placeholder="e.g. Client entertainment booking"></label>
   <label>When does it happen?<input id="tf-trig" autocomplete="off" placeholder="e.g. Before each client dinner"></label>
   <label>Steps, one per line<textarea id="tf-steps" style="min-height:110px" placeholder="Check dietary needs&#10;Book venue within budget&#10;Send details to Jane"></textarea></label></div>
  <label>Title<input id="tf-title" required autocomplete="off"></label>
  <div class="two"><label>Date<input id="tf-date" type="date" value="${TODAY}"></label><label>Time (optional)<input id="tf-time" type="time"></label></div>
  <label>Notes<textarea id="tf-notes" style="min-height:60px"></textarea></label>
  <div class="btns"><button class="btn pri" type="submit">Add task</button></div></form>`);
}
function addTask(){
  const p=cur(),type0=$("tf-type").value,title=$("tf-title").value.trim();if(!title)return;
  let type=type0,newC=null;
  if(type0==="__new"){const nm=$("tf-nname").value.trim();if(!nm){toast("Give the new task type a name.");return}
   newC={type:"c-"+slug(nm),name:nm,trigger:$("tf-trig").value.trim(),steps:$("tf-steps").value.split("\n").map(s=>s.trim()).filter(Boolean),added:ym,by:me,filter:"tasks"};
   type=newC.type;if(!(p.custom||[]).some(c=>c.type===type)&&!p.sample)put("partners",p.id,Object.assign({},p,{custom:(p.custom||[]).concat([newC])}));
   if(p.sample)p.custom=(p.custom||[]).concat([newC]);}
  const date=$("tf-date").value||TODAY,tm=$("tf-time").value,[H,M]=tm?tm.split(":").map(Number):[null,null];
  const tt=TT[type]||newC||(p.custom||[]).find(c=>c.type===type)||{};
  const id=`${p.id}-m-${Date.now().toString(36)}`;
  put("tasks",id,{id,partnerId:p.id,type,title,when:new Date(date+"T"+(tm||"12:00")).toLocaleString([], tm?{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}:{weekday:"short",day:"numeric",month:"short"}),date,at:date===TODAY&&tm?H+M/60:null,f:tt.filter||"tasks",s:tt.name||"Task",flags:[],source:"manual",notes:$("tf-notes").value.trim(),by:me});
  closeModal();openT=id;all();
  const p2=cur(),wi=Math.max(0,(p2.custom||[]).findIndex(c=>c.type===type));
  if(newC){modal(`<h3>Write the new task type back to ${esc(p.name)}'s profile</h3><p class="sub">Add this under “## Partner-specific tasks” in partners/${esc(slug(p.name))}.md, so the plugin and other EAs pick it up.</p><div class="block">${esc(wbBlock(p,newC))}</div><div class="btns"><button class="btn pri" data-wbn="1">Copy</button>${has("writeFile")?`<button class="btn" data-wbp="${wi}">Push to SharePoint (pending file)</button>`:""}<button class="btn" data-close="modal">Later</button></div><p class="sub">It also appears in the Profile view until it's written back.</p>`);
   $("mbox").dataset.block=wbBlock(p,newC)}
}
function addPartner(){
  const name=$("pf-name").value.trim();if(!name)return;
  const id=slug(name)+"-"+Date.now().toString(36).slice(-4);
  put("partners",id,{id,name,role:$("pf-role").value,practice:$("pf-prac").value,email:$("pf-email").value.trim(),eaIds:[me],custom:[],created:TODAY});
  pk=id;closeModal();view="dash";all();scan(id);
}

/* ============ STEP ACTIONS ============ */
async function pullSrc(src,t){
  const p=P(t.partnerId);
  if(has(src)){try{const r=await call(src,p);const raw=typeof r.payload==="string"?r.payload:JSON.stringify(r.payload);
     if(src==="mail"){mail[p.id]=parseEmails(r.payload,p);pulledAt[p.id]=hm()}
     if(sample){try{const a=await sample(`You help an executive assistant. From this Microsoft 365 ${src} data, extract only what matters for the task "${t.title}" (${typeOf(t).name}) for ${p.name}. Short bullet lines, no preamble.\n\nDATA:\n${raw.slice(0,12000)}`,{modelTier:"quick"});return a.text}catch(e){}}
     return raw.slice(0,2000)}catch(e){return connMsg(e)}}
  if(t.pull&&t.pull[src]){pulledAt[p.id]=hm()+" (sample)";return t.pull[src]}
  return"";
}
const FORMAT={prep:m=>`Write a one-page meeting brief. Sections in this order: ${m.brief.join("; ")}. Put any ⚠ flags at the top.`,
 triage:()=>"Classify each email P1/P2/P3, give a 5-bullet summary with decisions first, then short draft replies for items the EA can handle. Label client replies 'for the partner to send'.",
 travel:()=>"Give 3 travel options as a short table (route, times, layovers, class, indicative cost, rule fit), then a draft itinerary, then booking-request text. Loyalty numbers: 'see vault'. Prices are indicative.",
 pack:()=>"Produce: cover note, numbered agenda with paper references, papers index, missing/out-of-date papers, and a chase-list email draft.",
 profile:()=>"Write the partner profile markdown using the template sections, recording ONLY differences from the firm and practice defaults. Mark hard rules and delegation limits 'pending partner sign-off'."};
async function act(a,i,btn){
  const t=task(openT),p=P(t.partnerId),m=merged(p),S2=stepsOf(t);
  if(a==="pull"){btn.disabled=true;btn.textContent="Pulling…";const v=await pullSrc(btn.dataset.src,t);
    if(!v){toast("Microsoft 365 isn't set up here. Paste what you found into the box.");btn.disabled=false;btn.textContent="Pull";return}
    setProg(t.id,x=>{x.val[i]=v;x.done[i]=1});all();return}
  if(a==="claude"){const box=$(`s-${t.id}-${i}`);
    const ctx=S2.map((s,j)=>prog(t.id).val[j]&&j!==i?`## ${s[1]}\n${prog(t.id).val[j]}`:"").filter(Boolean).join("\n\n");
    const tmpl=`${typeOf(t).name}: ${t.title}\n${(t.flags||[]).map(f=>"⚠ "+f).join("\n")}\n\n`+(t.type==="prep"?m.brief.map(b=>b+":\n").join("\n"):"");
    if(!sample){setProg(t.id,x=>{x.val[i]="[Template: Claude isn't available in this view]\n\n"+tmpl;x.done[i]=1});all();return}
    btn.disabled=true;btn.textContent="Drafting…";
    const steps=TT[t.type]?"":`Task steps: ${(typeOf(t).steps||[]).join("; ")}.`;
    const prompt=`You are an executive assistant's drafting tool at a law firm. Task: ${typeOf(t).name}: "${t.title}" for ${p.name} (${p.role}), ${t.when||t.date}. ${steps}\nMerged profile (${m.using}):\n- Hard rules: ${m.hard.join("; ")}\n- EA must check: ${m.must.join("; ")}\n${m.text?"Partner profile text:\n"+m.text.slice(0,4000):""}\nFlags: ${(t.flags||[]).join("; ")||"none"}\nNotes: ${t.notes||"none"}\n\nWhat the EA has gathered:\n${ctx||"(nothing yet: say what's missing)"}\n\n${FORMAT[t.type]?FORMAT[t.type](m):"Write what this task needs, briefly."}\nUse only the facts given; write "[missing: …]" where something isn't known. Never claim anything was sent or booked. Plain text, no preamble.`;
    let out="";
    try{const r=await sample(prompt,{modelTier:"default",cache:false,onText:({text})=>{if(box)box.value=text}});out=r.text}
    catch(e){out=(e&&e.code==="rate_limited"?"Claude is busy. Try again in a minute.\n\n":e&&e.code==="not_granted"?"Claude isn't allowed for this page.\n\n":"")+tmpl}
    setProg(t.id,x=>{x.val[i]=out;x.done[i]=1});all();return}
  if(a==="copy"){const ci=S2.findIndex(s=>s[0]==="claude"),txt=prog(t.id).val[ci]||"";
    let msg;try{await navigator.clipboard.writeText(txt);msg="Copied at "+hm()+": paste into Outlook, review, then send it yourself."}catch(e){msg="Copy was blocked: select the draft text above and copy it."}
    setProg(t.id,x=>{x.val[i]=msg;x.done[i]=1});all();return}
  if(a==="pushdraft"){const ci=S2.findIndex(s=>s[0]==="claude");btn.disabled=true;let msg;
    try{await call("draft",p,{subject:t.title,body:prog(t.id).val[ci]||""});msg="Pushed to Outlook drafts at "+hm()+". Review and send from Outlook."}
    catch(e){msg=connMsg(e)+(/unavailable|upstream/.test(e&&e.code||"")?" Check Outlook drafts before pushing again.":"")}
    setProg(t.id,x=>{x.val[i]=msg;x.done[i]=1});all();return}
  if(a==="prefline"){const v=($(`s-${t.id}-${i}`)||{}).value||"";if(!v.trim())return;const line=`- ${ym}: ${v.trim()}`;
    try{await navigator.clipboard.writeText(line);btn.textContent="Copied: paste under Learned preferences"}catch(e){btn.textContent=line}
    setProg(t.id,x=>{x.val[i]=v;x.done[i]=1});return}
}
async function pushWB(idx){
  const p=cur(),c=(p.custom||[])[idx];if(!c)return;
  const content=`# Pending partner-specific tasks for ${p.name}\n> Written by EA Desk. Merge into partners/${slug(p.name)}.md at the next profile review (exec-profile-manager).\n\n`+(p.custom||[]).map(x=>wbBlock(p,x)).join("\n\n");
  try{await call("writeFile",p,{path:`EA-Profiles/partners/${slug(p.name)}.pending-tasks.md`,content});mark(p,idx,"Pushed to SharePoint pending file "+hm());toast("Written to the pending tasks file. It's merged into the profile at review.")}
  catch(e){toast(connMsg(e))}
}
function mark(p,idx,txt){if(p.sample){p.custom[idx].written=txt}else{const cu=(p.custom||[]).map((c,j)=>j===idx?Object.assign({},c,{written:txt}):c);put("partners",p.id,Object.assign({},p,{custom:cu}))}all()}

/* ============ EVENTS ============ */
document.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="pform")addPartner();if(e.target.id==="tform")addTask()});
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const D=b.dataset;
  if(b.id==="bgPick"){bgPicker();return}
  if(D.bgid){applyBg(D.bgid);document.querySelectorAll(".bgcard").forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.bgid===bgId)));pins();return}
  if(D.close){if(D.close==="flow")openT=null;else if(D.close==="modal"){closeModal();return}else view="dash";all();return}
  if(D.v){view=D.v;openT=null;all();return}
  if(D.f){filt.has(D.f)?filt.delete(D.f):filt.add(D.f);pins();return}
  if(D.m==="task"){taskModal();return}
  if(D.m==="partner"){modal(`<h3>Add a partner you support</h3>${addPartnerForm()}`);return}
  if(D.sel!=null&&!D.t){sel=D.sel;pins();return}
  if(D.t){if(D.sel)sel=D.sel;openT=D.t;all();return}
  if(D.a&&openT){act(D.a,+D.i,b);return}
  if(D.wb!=null){const p=cur(),c=p.custom[+D.wb];try{await navigator.clipboard.writeText(wbBlock(p,c));mark(p,+D.wb,"Copied "+hm()+": paste into the profile")}catch(x){toast("Copy was blocked: select the text and copy it.")}return}
  if(D.wbn){try{await navigator.clipboard.writeText($("mbox").dataset.block||"");const p=cur();mark(p,Math.max(0,(p.custom||[]).length-1),"Copied "+hm()+": paste into the profile");toast("Copied. Paste it under “## Partner-specific tasks”.")}catch(x){toast("Copy was blocked: select the text and copy it.")}closeModal();return}
  if(D.wbp!=null){pushWB(+D.wbp);return}
  if(D.test){const k=D.test,box=$("tr-"+k);box.hidden=false;box.textContent="Calling…";const t0=performance.now();
    try{const r=await call(k,cur(),{subject:"EA Desk test",body:"Test draft from EA Desk. Delete me.",path:"EA-Profiles/_ea-desk-test.md",content:"EA Desk connection test. Delete me."});box.textContent=`OK in ${Math.round(performance.now()-t0)} ms\n`+JSON.stringify(r.payload,null,1).slice(0,1200)}catch(x){box.textContent=connMsg(x)}return}
  if(D.res){const[id,st]=D.res.split("|");put("results",id,Object.assign({},S.results[id]||{},{status:st,by:me,at:new Date().toLocaleString()}));drawer();return}
  if(D.open){const[pp,tt]=D.open.split("|");if(simNew){simNew=false;try{localStorage.setItem(LK("simNew"),"0")}catch(x){}}pk=pp;openT=tt;all();return}
  const a2=D.a2;
  if(a2==="scan"){const p=cur();if(!p){toast("Add the partner you support first.");return}b.disabled=true;await scan(p.id);b.disabled=false;return}
  if(a2==="simnew"){simNew=!simNew;try{localStorage.setItem(LK("simNew"),simNew?"1":"0")}catch(x){}pk=null;openT=null;view="dash";all();return}
  if(a2==="copyres"){const txt=TESTS.map(t=>`${t.id}\t${S.results[t.id]?.status||"not run"}\t${S.results[t.id]?.note||""}`).join("\n");try{await navigator.clipboard.writeText(txt);toast("Results copied.")}catch(x){toast("Copy was blocked.")}return}
  if(a2==="deltask"){const id=openT;openT=null;delete S.tasks[id];try{localStorage.setItem(LK("tasks"),JSON.stringify(S.tasks))}catch(x){}if(db)db.doc("tasks/"+id).delete().catch(()=>{});all();return}
  if(a2==="editp"){const p=cur();modal(`<h3>Edit ${esc(p.name)}</h3><form class="form" id="eform"><label>Mailbox<input id="ef-email" type="email" value="${esc(p.email||"")}"></label><label>Practice<select id="ef-prac">${Object.entries(CAT.practices).map(([k,v])=>`<option value="${esc(k)}" ${k===p.practice?"selected":""}>${esc(v.name)}</option>`).join("")}</select></label><div class="btns"><button class="btn pri" data-a2="saveedit" type="button">Save</button><button class="btn" data-a2="unlink" type="button">Stop supporting ${esc(p.name.split(" ")[0])}</button></div></form>`);return}
  if(a2==="saveedit"){const p=cur();put("partners",p.id,Object.assign({},p,{email:$("ef-email").value.trim(),practice:$("ef-prac").value}));closeModal();all();return}
  if(a2==="unlink"){const p=cur();put("partners",p.id,Object.assign({},p,{eaIds:(p.eaIds||[]).filter(x=>x!==me)}));pk=null;closeModal();all();return}
  if(a2==="loadprof"){const p=cur();if(!has("files")){toast("SharePoint isn't set up in this dashboard yet.");return}b.disabled=true;
    try{const r=await call("files",p,{path:`EA-Profiles/partners/${slug(p.name)}.md`});const txt=typeof r.payload==="string"?r.payload:JSON.stringify(r.payload);put("partners",p.id,Object.assign({},p,{profileText:txt.slice(0,20000),profileAt:hm()}));toast("Profile loaded.")}catch(x){toast(connMsg(x))}b.disabled=false;return}
  if(a2==="findp"){const box=$("findres");box.textContent="Looking…";
    try{const r=await call("profiles",null);const raw=typeof r.payload==="string"?r.payload:JSON.stringify(r.payload);let list=null;
      if(sample&&sample.json)try{list=await sample.json(`From this EA-Profiles listing, return a JSON array of partners whose EA is "${meName}". Each item: {"name","practice","email"}. Practice is one of ${Object.keys(CAT.practices).join(", ")}. Return [] if none.\n\n${raw.slice(0,12000)}`)}catch(x){}
      if(Array.isArray(list)&&list.length){box.innerHTML=list.map((x,j)=>`<button class="btn" data-pick="${j}">Add ${esc(x.name)}</button>`).join(" ");box._list=list}else box.textContent="No partners listed for you. Add them above."}catch(x){box.textContent=connMsg(x)}return}
  if(D.pick!=null){const x=$("findres")._list[+D.pick];$("pf-name").value=x.name||"";$("pf-email").value=x.email||"";if(CAT.practices[x.practice])$("pf-prac").value=x.practice;return}
});
document.addEventListener("change",e=>{const x=e.target;
  if(x.dataset.tick!=null&&openT){const i=+x.dataset.tick;setProg(openT,p=>{if(x.checked)p.done[i]=1;else delete p.done[i]});all();return}
  if(x.id==="partner"){if(x.value==="__add"){x.value=pk||"";modal(`<h3>Add a partner you support</h3>${addPartnerForm()}`);return}pk=x.value||null;sel=null;openT=null;all();if(pk&&!pulledAt[pk])scan(pk,true);return}
  if(x.id==="tf-type"){$("tf-new").hidden=x.value!=="__new";$("tf-nname").required=x.value==="__new"}
});
document.addEventListener("input",e=>{const x=e.target;
  if(x.dataset.in!=null&&openT){const i=+x.dataset.in,v=x.value;setProg(openT,p=>{p.val[i]=v;if(v.trim()&&!/^(claude)$/.test(stepsOf(task(openT))[i][0]))p.done[i]=1})}
  if(x.dataset.note){const id=x.dataset.note;put("results",id,Object.assign({},S.results[id]||{},{note:x.value}))}
  if(x.id==="q"){search=x.value.trim().toLowerCase();pins();msgs();if(view==="tasks")drawer()}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("modal").classList.contains("on"))closeModal();else if(openT)openT=null;else view="dash";all()}});
const ro=new ResizeObserver(()=>pins());ro.observe(document.querySelector(".scene"));
all();

/* ============ CAPABILITIES ============ */
(async()=>{
  const cl=window.claude;if(!cl||!cl.use)return;
  cl.use("sample").then(s=>{sample=s;if(view==="conn")drawer()}).catch(()=>{});
  cl.use("mcp").then(async m=>{mcp=m;if(!m||!Object.values(M365).some(x=>x&&x.tool))return;
    try{const l=await m.listTools(M365.server);connOK=l.servers.some(s=>s.server===M365.server&&s.tools.length);all()}catch(e){connOK=false}}).catch(()=>{});
  try{const u=await cl.use("user");if(u){userCap=u;const id=await u.id();if(id)me=id;try{const mm=await u.me();meName=(mm&&mm.name)||""}catch(e){}}}catch(e){}
  try{const d=await cl.use("db");if(d){db=d;
    const watch=col=>db.collection(col).onSnapshot(snap=>{if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;const o={};for(const doc of snap.docs){const x=doc.data();if(x&&x.id)o[x.id]=JSON.parse(JSON.stringify(x))}S[col]=o;try{localStorage.setItem(LK(col),JSON.stringify(o))}catch(e){}
      const a=document.activeElement;if(!(a&&/TEXTAREA|INPUT|SELECT/.test(a.tagName)))all()},()=>{});
    ["partners","tasks","progress"].concat(MODE==="test"?["results"]:[]).forEach(watch);}}catch(e){}
  all();
  if(MODE==="live"){const p=cur();if(p&&!pulledAt[p.id])scan(p.id)}
})();
}

@@@EA-END

@@@EA-FILE path=dashboard/src/base.css sha256=b337220dcd76c8dd88c5902f08f469a31d767b5cac70dfc225f26f6cba0721fc

:root{color-scheme:dark;--ink:#eaf2f8;--mut:#93a7b9;--dim:#5f7385;--ice:#a9d6f5;--ice2:#6fa8d8;--warn:#ff9b8a;--glass:rgba(18,28,40,.58);--glass2:rgba(30,44,60,.62);--edge:rgba(210,230,250,.10);--r:22px}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;color:var(--ink);font:15px/1.5 Manrope,system-ui,sans-serif;background:#0a121b;overflow-x:clip}
button,input,textarea,select{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--ice);outline-offset:2px}
.bg{position:fixed;inset:0;z-index:0;background:
 radial-gradient(60% 50% at 28% 38%,rgba(150,190,225,.34),transparent 70%),
 radial-gradient(40% 40% at 62% 70%,rgba(90,130,170,.30),transparent 70%),
 radial-gradient(50% 60% at 85% 10%,rgba(60,90,125,.35),transparent 70%),
 linear-gradient(160deg,#16222f 0%,#0c141d 55%,#101b27 100%)}
.bg .noise{position:absolute;inset:0;width:100%;height:100%;opacity:.55;mix-blend-mode:screen}
.bg .art,.bg .art svg{position:absolute;inset:0;width:100%;height:100%}
.app{position:relative;z-index:1;display:grid;grid-template-columns:72px minmax(0,1fr) minmax(300px,380px);grid-template-rows:auto minmax(360px,1fr) auto;gap:16px;padding:16px;min-height:100%}
.glass{background:var(--glass);border:1px solid var(--edge);border-radius:var(--r);backdrop-filter:blur(18px) saturate(1.2);-webkit-backdrop-filter:blur(18px) saturate(1.2);box-shadow:0 20px 50px rgba(0,0,0,.35)}
header{grid-column:1/-1;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:22px;letter-spacing:-.01em;padding-left:6px}
.logo i{width:34px;height:34px;border-radius:10px;background:var(--ice);display:grid;place-items:center;color:#0d1a26;font-style:normal;font-size:17px}
.search{flex:1 1 260px;display:flex;align-items:center;gap:8px;padding:0 16px;height:46px;border-radius:999px;max-width:520px}
.search input{flex:1;background:none;border:0;outline:0;font-size:16px}
.search input::placeholder{color:var(--mut)}
.conn{display:flex;align-items:center;gap:8px;height:46px;padding:0 14px;border-radius:999px;font-size:13px;color:var(--mut);border:1px solid var(--edge)}
.dot{width:8px;height:8px;border-radius:50%;background:var(--warn)}
.dot.on{background:#8fe3b0}
.pull{height:46px;padding:0 18px;border-radius:999px;border:0;background:var(--ice);color:#0d1a26;font-weight:700}
.who{margin-left:auto;display:flex;align-items:center;gap:10px;height:54px;padding:0 8px 0 6px;border-radius:999px}
.av{width:40px;height:40px;border-radius:50%;background:#d7e8f5;color:#0d1a26;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}
.who select{background:none;border:0;font-weight:700;font-size:15px;padding:4px 22px 4px 0;appearance:none;-webkit-appearance:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2393a7b9' fill='none' stroke-width='1.5'/%3E%3C/svg%3E") no-repeat right center;min-height:44px}
.who select option{background:#132130}
.who small{display:block;color:var(--mut);font-size:12px;margin-top:-6px}
nav{grid-row:2/4;align-self:start;display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:999px}
nav button{width:50px;height:50px;border-radius:50%;border:0;background:transparent;color:var(--mut);display:grid;place-items:center}
nav button[aria-pressed=true]{background:var(--ice);color:#0d1a26}
nav svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.scene{grid-column:2;grid-row:2;position:relative;border-radius:var(--r);min-height:360px;overflow-x:clip}
.scene>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.scene h2{position:absolute;left:8px;top:4px;margin:0;font-size:15px;color:var(--mut);font-weight:600}
.scene h2 b{color:var(--ink);font-size:20px;display:block;font-weight:700}
.pin{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;padding:0}
.pin span{white-space:nowrap;font-size:13px;padding:6px 12px;border-radius:999px;background:rgba(18,28,40,.62);border:1px solid var(--edge);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:var(--ink)}
.pin span em{font-style:normal;color:var(--mut)}
.pin i{width:12px;height:12px;border-radius:50%;background:#dfeaf3;border:3px solid rgba(255,255,255,.35);box-shadow:0 0 0 6px rgba(169,214,245,.12)}
.pin.dn{flex-direction:column-reverse;transform:translate(-50%,-6px)}
.pin.up{transform:translate(-50%,calc(-100% + 6px))}
.pin.rt.up{transform:translate(calc(-100% + 16px),calc(-100% + 6px));align-items:flex-end}
.pin.rt.dn{transform:translate(calc(-100% + 16px),-6px);align-items:flex-end}
.pin.lt.up{transform:translate(-16px,calc(-100% + 6px));align-items:flex-start}
.pin.lt.dn{transform:translate(-16px,-6px);align-items:flex-start}
.pin.up2 span{margin-bottom:34px;position:relative}
.pin.up2 span::after{content:"";position:absolute;left:50%;top:100%;height:34px;border-left:1px dashed rgba(220,235,248,.4)}
.pin.rt.up2 span::after{left:auto;right:9px}.pin.lt.up2 span::after{left:9px}
.pin.dn2 span{margin-top:34px;position:relative}
.pin.dn2 span::after{content:"";position:absolute;left:50%;bottom:100%;height:34px;border-left:1px dashed rgba(220,235,248,.4)}
.pin.rt.dn2 span::after{left:auto;right:9px}.pin.lt.dn2 span::after{left:9px}
.pin.w span{border-color:rgba(255,155,138,.6)}
.pin.sel span{background:#f4f9fd;color:#0d1a26;font-weight:700}
.pin.sel span em{color:#41566a}
.pin.sel i{background:var(--ice)}
.now{position:absolute;font-size:12px;color:var(--ice);transform:translate(-50%,10px)}
.filters{position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px;align-items:flex-end}
.filters button{min-height:40px;padding:0 18px;border-radius:999px;border:1px solid var(--edge);background:rgba(18,28,40,.7);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.filters button[aria-pressed=true]{background:var(--ice);color:#0d1a26;font-weight:700;border-color:transparent}
.bottom{grid-column:2;grid-row:3;display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.3fr);gap:16px}
.card{padding:18px 20px}
.card h3{margin:0;font-size:19px;font-weight:700}
.card .sub{color:var(--mut);font-size:13px;margin:2px 0 12px}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.ib{width:40px;height:40px;border-radius:12px;border:1px solid var(--edge);background:var(--glass2);display:grid;place-items:center;flex:none}
.mix{display:flex;align-items:center;gap:18px}
.mix svg{width:150px;height:150px;flex:none}
.mix ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.mix li{font-size:13px;color:var(--mut)}
.mix li b{display:block;color:var(--ink);font-size:20px;font-weight:700;line-height:1.1}
.mix li::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:6px}
.bars{display:grid;grid-template-columns:28px minmax(0,1fr);gap:6px;height:170px}
.yax{display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:var(--dim);padding-bottom:20px}
.cols{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;align-items:end}
.col{display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}
.col div{width:100%;max-width:18px;border-radius:9px;background:linear-gradient(#e9f2f9,#7f97ab);min-height:6px}
.col.t div{background:linear-gradient(#cfe8fb,#5c98d0)}
.col small{font-size:11px;color:var(--mut)}
.col.t small{color:var(--ice);font-weight:700}
.right{grid-column:3;grid-row:2/4;display:flex;flex-direction:column;gap:16px}
.tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.tile{background:var(--glass2);border:1px solid var(--edge);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;min-height:132px}
.tile p{margin:0;font-size:13px;color:var(--mut)}
.tile b{font-size:28px;font-weight:700;line-height:1}
.tile b small{font-size:13px;color:var(--mut);font-weight:500;margin-left:4px}
.tag{font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(169,214,245,.18);color:var(--ice);font-weight:700;white-space:nowrap}
.tag.w{background:rgba(255,155,138,.16);color:var(--warn)}
.tile svg{width:100%;height:48px;margin-top:auto}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;margin:12px 0 4px}
.seg i{height:30px;border-radius:9px;background:rgba(255,255,255,.08)}
.seg i.d{background:linear-gradient(90deg,#9cc9ec,#6aa3d4)}
.seg i.c{background:linear-gradient(90deg,#9cc9ec,#6aa3d4);opacity:.45}
.wo small{color:var(--mut);font-size:12px}
.wo h4{margin:2px 0 0;font-size:17px}
.open{margin-top:10px;width:100%;min-height:44px;border-radius:12px;border:1px solid var(--edge);background:var(--glass2);font-weight:700}
.msgs{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}
.msgs button{width:100%;display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;background:none;border:0;padding:8px 4px;border-radius:12px;min-height:56px}
.msgs button:hover{background:rgba(255,255,255,.04)}
.msgs b{display:block;font-size:14px}
.msgs span{display:block;color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.msgs .av{display:grid;color:#0d1a26;font-size:13px;font-weight:800;white-space:normal;overflow:visible}
.msgs time{font-size:12px;color:var(--dim);align-self:start;padding-top:4px}
.msgs .p1 .av{box-shadow:0 0 0 2px var(--warn)}
.link{background:none;border:0;color:var(--mut);font-size:13px;min-height:44px}
.drawer,.flow{position:fixed;top:16px;bottom:16px;z-index:5;overflow:auto;padding:20px;display:none}
.drawer{left:100px;width:min(420px,calc(100vw - 32px))}
.flow{right:16px;width:min(560px,calc(100vw - 32px))}
.drawer.on,.flow.on{display:block}
.x{float:right;width:44px;height:44px;border-radius:50%;border:1px solid var(--edge);background:var(--glass2)}
.tl{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px}
.tl button{width:100%;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid var(--edge);background:var(--glass2);display:grid;gap:2px}
.tl small{color:var(--mut)}
.kv{display:grid;gap:12px;margin-top:12px}
.kv h4{margin:0 0 4px;font-size:13px;color:var(--mut);font-weight:600}
.kv ul{margin:0;padding-left:18px}
.warnbox{border:1px solid rgba(255,155,138,.55);background:rgba(255,155,138,.08);border-radius:14px;padding:10px 14px;margin:12px 0;font-size:14px}
.warnbox p{margin:2px 0}
.using{font-size:13px;color:var(--mut);margin:6px 0 0}
.steps{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:10px}
.step{border:1px solid var(--edge);border-radius:16px;background:var(--glass2);padding:12px 14px}
.step.done{border-color:rgba(169,214,245,.35)}
.sh{display:flex;align-items:center;gap:10px}
.sh input{width:22px;height:22px;accent-color:#a9d6f5;flex:none}
.sh label{font-weight:700;flex:1}
.kind{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.08);color:var(--mut)}
.kind.pull{background:rgba(169,214,245,.16);color:var(--ice)}
.kind.push{background:rgba(143,227,176,.14);color:#8fe3b0}
.kind.claude{background:rgba(214,190,255,.14);color:#d6beff}
.step p{margin:6px 0 0 32px;color:var(--mut);font-size:13px}
.act{margin:10px 0 0 32px;display:grid;gap:8px}
.act .btns{display:flex;flex-wrap:wrap;gap:8px}
.act button{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--edge);background:rgba(255,255,255,.06);font-weight:600;font-size:14px}
.act button.pri{background:var(--ice);color:#0d1a26;border:0}
.act textarea{width:100%;min-height:90px;border-radius:12px;border:1px solid var(--edge);background:rgba(8,14,20,.5);padding:10px 12px;font-size:16px;line-height:1.45;resize:vertical}
.act .res{white-space:pre-wrap;font-size:13px;background:rgba(8,14,20,.45);border-radius:12px;padding:10px 12px;border:1px solid var(--edge);max-height:260px;overflow:auto}
.act .st{font-size:12px;color:var(--mut)}
.sample{font-size:12px;color:var(--dim);margin-top:12px}
code{font-size:12px;background:rgba(255,255,255,.07);padding:1px 6px;border-radius:6px;overflow-wrap:anywhere}
@media (max-width:1100px){
 .app{grid-template-columns:72px minmax(0,1fr);grid-template-rows:auto minmax(380px,auto) auto auto}
 .right{grid-column:2;grid-row:3}
 .bottom{grid-column:2;grid-row:4}
}
@media (max-width:760px){
 .search{flex-basis:100%;max-width:none;order:5}
 .conn{display:none}
 .app{grid-template-columns:minmax(0,1fr);padding:12px;gap:12px}
 nav{grid-row:auto;flex-direction:row;justify-content:space-between;border-radius:999px;overflow-x:auto}
 .scene,.right,.bottom{grid-column:1;grid-row:auto}
 .bottom{grid-template-columns:minmax(0,1fr)}
 .app{grid-template-rows:none}
 .filters{position:static;transform:none;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;margin-top:12px}
 .scene{min-height:0;padding:64px 0 4px}
 .scene>svg,.now{display:none}
 #pins{display:grid;gap:8px}
 .pin,.pin.up,.pin.dn,.pin.rt.up,.pin.rt.dn,.pin.lt.up,.pin.lt.dn{position:static;transform:none;flex-direction:row-reverse;justify-content:flex-end;align-items:center}
 .pin span{white-space:normal;text-align:left}
 .pin.up2 span{margin-bottom:0}.pin.up2 span::after,.pin.dn2 span::after{display:none}.pin.dn2 span{margin-top:0}
 .drawer{left:16px}
 .who{margin-left:0}
 .pin span{font-size:12px;padding:5px 9px}
}
@media (prefers-reduced-motion:no-preference){.pin,.step{transition:transform .2s,border-color .2s}}

@@@EA-END

@@@EA-FILE path=dashboard/src/bg.html sha256=f721be5ae159d2fbf9b26663d7e9b49c2ad31da6f35baa7c4da5164caf5b274c
<div class="bg" id="bg" aria-hidden="true"><div class="art" id="bgArt"></div><svg class="noise"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .9  0 0 0 0 1  0 0 0 .09 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg></div>

@@@EA-END

@@@EA-FILE path=dashboard/src/body.html sha256=ec7d210fabd490d896e6a66c2a0ba5fd2b483fbea4249eaae711e46bf3b6b03e
<div class="app">
 <header>
  <div class="logo"><i>EA</i>EA Desk<span class="mode" id="modeTag" hidden>TEST LAB</span></div>
  <label class="search glass"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#93a7b9" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" type="search" placeholder="Search tasks, emails, meetings…" aria-label="Search"></label>
  <span class="conn glass"><span class="dot" id="cdot"></span><span id="ctext">Not connected</span></span>
  <button class="pull" id="scan">Scan inbox</button>
  <button class="bgbtn" id="bgPick" title="Background" aria-label="Choose background"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 3-3 4 4"/></svg></button>
  <div class="who glass"><span class="av" id="pav">?</span><div><select id="partner" aria-label="Partner you support"></select><small id="prole"></small></div></div>
 </header>

 <nav class="glass" aria-label="Views">
  <button data-v="dash" aria-pressed="true" title="Dashboard" aria-label="Dashboard"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg></button>
  <button data-v="tasks" aria-pressed="false" title="Tasks" aria-label="Tasks"><svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg></button>
  <button data-v="inbox" aria-pressed="false" title="Inbox" aria-label="Inbox"><svg viewBox="0 0 24 24"><path d="M4 13l3-8h10l3 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/></svg></button>
  <button data-v="profile" aria-pressed="false" title="Partner profile" aria-label="Partner profile"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></button>
  <button data-v="conn" aria-pressed="false" title="Connections" aria-label="Connections"><svg viewBox="0 0 24 24"><path d="M9 15l6-6"/><path d="M11 6l1-1a4 4 0 016 6l-1 1M13 18l-1 1a4 4 0 01-6-6l1-1"/></svg></button>
  <button data-v="test" aria-pressed="false" title="Test lab" aria-label="Test lab" id="navTest" hidden><svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7 15h10"/></svg></button>
 </nav>

 <section class="scene" aria-label="Partner's day">
  <h2><b id="dayt">Your day</b><span id="dayd"></span></h2>
  <svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><path id="arc" d="M 20 520 C 260 560 300 250 430 250 S 600 500 700 360 S 780 140 830 110" fill="none" stroke="rgba(220,235,248,.32)" stroke-width="2" stroke-dasharray="2 7" vector-effect="non-scaling-stroke"/></svg>
  <div id="pins"></div>
  <div class="filters" id="filters" role="group" aria-label="Show on timeline"></div>
  <div class="add" id="adds"><button class="btn pri" data-m="task">+ Add task</button><button class="btn" data-m="partner">+ Add partner</button></div>
  <div class="empty glass" id="empty" hidden></div>
 </section>

 <section class="bottom">
  <div class="card glass">
   <h3>Task mix</h3><p class="sub">Open tasks by type</p>
   <div class="mix"><svg id="donut" viewBox="0 0 150 150" aria-hidden="true"></svg><ul id="mixl"></ul></div>
  </div>
  <div class="card glass">
   <div class="row"><div><h3>Workload</h3><p class="sub">Tasks per working day, next 12</p></div><button class="ib" data-v="tasks" aria-label="Open tasks">↗</button></div>
   <div class="bars"><div class="yax" id="yax"></div><div class="cols" id="cols"></div></div>
  </div>
 </section>

 <section class="right">
  <div class="card glass">
   <div class="row"><h3>Today overview</h3><span class="tag" id="pulled">Not scanned</span></div>
   <div class="tiles" id="tiles"></div>
  </div>
  <div class="card glass wo" id="active"></div>
  <div class="card glass">
   <div class="row"><h3>Priority emails</h3><button class="link" data-v="inbox">View all</button></div>
   <ul class="msgs" id="msgs"></ul>
  </div>
 </section>
</div>

<aside class="drawer glass" id="drawer"></aside>
<aside class="flow glass" id="flow" aria-label="Task steps"></aside>
<div class="modal" id="modal" role="dialog" aria-modal="true"><div class="glass" id="mbox"></div></div>

@@@EA-END

@@@EA-FILE path=dashboard/src/extra.css sha256=508e62a497c3cbc28ba9d27bbbdce9c9769e479bc3edddb773f613b3d4ba5ff7

.mode{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:#ffd27a;color:#2b1d00;margin-left:2px}
.empty{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,92%);padding:22px}
.empty h3{margin:0 0 4px;font-size:22px}
.form{display:grid;gap:10px;margin-top:12px}
.form label{display:grid;gap:4px;font-size:13px;color:var(--mut)}
.form input,.form select,.form textarea{min-height:44px;border-radius:12px;border:1px solid var(--edge);background:rgba(8,14,20,.55);padding:8px 12px;font-size:16px;color:var(--ink)}
.form select option{background:#132130}
.form .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.btn{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid var(--edge);background:var(--glass2);font-weight:700}
.btn.pri{background:var(--ice);color:#0d1a26;border:0}
.btns{display:flex;flex-wrap:wrap;gap:8px}
.add{position:absolute;right:8px;top:4px;justify-content:flex-end;display:flex;gap:8px;flex-wrap:wrap}
.modal{position:fixed;inset:0;z-index:9;background:rgba(5,10,15,.6);display:none;place-items:center;padding:16px}
.modal.on{display:grid}
.modal>div{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:22px}
.block{white-space:pre-wrap;font:13px/1.5 ui-monospace,Menlo,monospace;background:rgba(8,14,20,.55);border:1px solid var(--edge);border-radius:12px;padding:12px;margin:8px 0;overflow-x:auto}
.case{border:1px solid var(--edge);border-radius:14px;background:var(--glass2);padding:12px 14px;display:grid;gap:6px}
.case .row small{color:var(--mut)}
.case p{margin:0;font-size:13px;color:var(--mut)}
.res-pass{color:#8fe3b0;font-weight:800}.res-fail{color:var(--warn);font-weight:800}.res-none{color:var(--dim);font-weight:700}
.sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}
.sum div{background:var(--glass2);border:1px solid var(--edge);border-radius:14px;padding:10px 12px}
.sum b{display:block;font-size:26px}
.src{font-size:11px;color:var(--dim);margin-left:6px}
@media (max-width:760px){.empty{position:static;transform:none;width:auto;margin-top:8px}.add{position:static;margin-top:10px;justify-content:flex-start}}
.tl .btns button,.msgs .btn{width:auto;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:12px}

.bgbtn{width:46px;height:46px;border-radius:50%;border:1px solid var(--edge);display:grid;place-items:center;color:var(--ink);background:var(--glass);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.bgbtn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.bggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}
.bgcard{position:relative;border:2px solid transparent;border-radius:16px;padding:0;overflow:hidden;background:#0a121b;text-align:left;min-height:120px}
.bgcard[aria-pressed=true]{border-color:var(--ice)}
.bgcard .pv{position:absolute;inset:0}
.bgcard .pv svg{position:absolute;inset:0;width:100%;height:100%}
.bgcard b{position:absolute;left:10px;bottom:8px;font-size:14px;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.7)}
.bgcard i{position:absolute;right:10px;bottom:10px;width:14px;height:14px;border-radius:50%;background:var(--a);box-shadow:0 0 0 2px rgba(255,255,255,.5)}

@@@EA-END

@@@EA-FILE path=docs/BUILD-PLAN.md sha256=32d45aa4ef6716a80cadb9545c369c246c03a8792763e7764d5676b355fbcf5b
# Build plan

| Phase | When | Deliverable | Done when |
|---|---|---|---|
| 0. Discovery | Week 1 | Shadow 3–5 EAs; list their top 10 recurring tasks; score each on frequency × time × variation | Top 3 tasks chosen |
| 1. Foundations | Weeks 1–2 | M365 connector confirmed; EA-Profiles library in SharePoint with restricted access; firm standard drafted | Firm standard signed off by EA Ops |
| 2. Pilot profiles | Week 2 | 2–3 partner profiles (via `exec-profile-manager`) | Partners have signed off |
| 3. First skills | Weeks 2–4 | `meeting-prep`, `inbox-triage`, plus one more; placeholders replaced | All `evals/` cases pass |
| 4. Pilot | Weeks 4–6 | 2–3 EAs use the skills daily; weekly 15-min feedback | Time saved is measured; top issues fixed |
| 5. Package & expand | Weeks 6–8 | Plugin v1.0; next 3–5 skills; more partners onboarded | Rollout to all EAs |
| 6. CRM | When available | Salesforce connector; replace the "CRM not connected" fallback in skills | CRM evals pass |
| 7. Run | Ongoing | Monthly learned-preference review; quarterly profile review | See GOVERNANCE.md |

## Choosing the next skills
Score = frequency (per week) × minutes per task × (1 + number of partners it varies for).
Typical candidates: expense packs, client entertainment logistics, visitor and reception
requests, recruitment interview scheduling, CPD/training tracking, pitch book assembly.

## Success measures
- Minutes saved per task (EA self-reported, then sampled)
- Number of times an EA had to re-explain a preference (should fall to near zero)
- Partner satisfaction (quarterly, 1 question)

@@@EA-END

@@@EA-FILE path=docs/CONNECTORS.md sha256=7f12ee5db951b651dad0f47a0d129d377c3f9fe0bc1f1008a97e7d84d577c1f9
# Connectors

| System | Status | Used for | Notes |
|---|---|---|---|
| Microsoft 365 (Outlook, Calendar, OneDrive/SharePoint, Teams) | **Now** | Profiles, calendar, email context, documents | Admin enables it in Claude org settings; each user authorises with their M365 account |
| Salesforce | **Later** | Account history, opportunities, contact roles | Skills currently fall back to "ask EA / skip". When connected, update Step 4 of `meeting-prep` and similar steps |
| DMS (iManage / NetDocuments) | Optional | Matter documents | Check whether a connector is available; otherwise link from SharePoint |
| Travel management company | Not planned | — | Skills produce booking-request text instead |

## Designing for the future CRM
Every skill gets account or client context in one clearly labelled step
("Gather context"). When Salesforce arrives, change that step only, add
evals for it, and bump the version.

## Things to confirm with IT
1. Can the M365 connector **write** to SharePoint, or only read? (Skills handle both.)
2. Does the connector see shared mailboxes or delegated calendars? EAs usually work
   in the partner's mailbox through delegation, so test this early.
3. Data residency and retention policy for Claude in your org.

@@@EA-END

@@@EA-FILE path=docs/GOVERNANCE.md sha256=518554a377f7babe6474b1440a622ca533cdbad9640bc1540720688b37a8a369
# Governance

## Who owns what
| Item | Owner | Who can change it | Approval |
|---|---|---|---|
| Skills (logic) | <<EA Ops lead / IT>> | Owner only | Tested against evals before release |
| `_firm-standard.md` | EA Ops lead | Owner only | EA Ops lead |
| `practice/*.md` | Practice EA lead | Practice EA lead | Practice lead partner (hard rules) |
| `partners/*.md` | Partner's EA | EA | Partner signs off Hard rules and Delegation limits |
| Learned preferences | Skills propose, EA approves | EA | Reviewed monthly |

## Versioning
- Skills: semantic version in `.claude-plugin/plugin.json`, with a CHANGELOG entry for every release.
- Profiles: "Last reviewed" and "Next review" in the header; SharePoint version history keeps older versions.

## Security & confidentiality
- EA-Profiles library: access for the EA team and EA Ops only. Partners get read access to their own file if wanted.
- No secrets in profiles (passport, card or loyalty numbers). Use the firm vault.
- Use matter or deal codes rather than client or target names wherever the practice requires it.
- Connectors: least privilege. Read-only where possible.
- Skills never send, book, accept or pay. A person confirms every outward action.

## Review cadence
- Monthly: each EA reviews learned preferences (`exec-profile-manager` mode C).
- Quarterly: profile health check (mode D) and partner sign-off.
- Per release: run evals; announce changes to EAs.

@@@EA-END

@@@EA-FILE path=docs/ROLLOUT-CHECKLIST.md sha256=3365286c7e2e8d28c42635a35a3ed9df45bee4a967ca44f5021c8841acb04c00
# Rollout checklist (work environment)

## Before you start
- [ ] Claude admin confirms: custom skills allowed (user upload or org provisioning)
- [ ] Microsoft 365 connector enabled for the org
- [ ] Test: can the connector read the **partner's** calendar/mailbox through EA delegation?
- [ ] SharePoint site/library for EA-Profiles created with restricted access
- [ ] Information security / risk sign-off (send them `GOVERNANCE.md`)

## Set-up
- [ ] Replace every `<<placeholder>>` (search for `<<`)
- [ ] Set `<<PROFILE_LIBRARY_PATH>>` in every `skills/*/SKILL.md`
- [ ] Write `_firm-standard.md` with EA Ops
- [ ] Write practice files that are needed (delete any that are not)
- [ ] Delete `partners/jane-smith.md`
- [ ] Onboard 2–3 pilot partners via `exec-profile-manager`
- [ ] Package and upload skills (`scripts/package-skills.sh`)

## Test
- [ ] Run every case in `evals/` and record pass/fail
- [ ] Check the hard-rule refusal works (eval MP-3)
- [ ] Check the missing-profile fallback works (eval MP-4)

## Pilot
- [ ] Pilot EAs briefed (15 min)
- [ ] Weekly feedback slot booked
- [ ] Baseline time per task recorded before the pilot

@@@EA-END

@@@EA-FILE path=docs/dry-run.html sha256=793587bae22d602ca885ff15884d8519f5d5b0ab3d436e4cdbcd2299a45371a6
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EA toolkit dry run</title>
<meta name="claude:search" content="A test report for an executive assistant skills toolkit. Pick a scenario and a version to step through how a skill loads layered profiles, checks rules, asks questions and produces its output, then review the issues the run found and how each was fixed. Styled like a Swiss railway timetable in black, white and signal red.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0e0e0e);--ink:light-dark(#111,#f2f2f2);--grey:light-dark(#6b6b6b,#9a9a9a);--line:light-dark(#d9d9d9,#2c2c2c);--soft:light-dark(#f4f4f4,#181818);--red:#e4002b}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Archivo,system-ui,sans-serif;overflow-x:clip}
.band{padding-block:clamp(28px,4vw,56px);padding-left:max(5vw,16px);padding-right:max(5vw,16px)}
.wrap{max-width:1240px;margin:0 auto}
h1,h2,h3{font-stretch:112%;font-weight:800;line-height:1.05;margin:0}
h1{font-size:clamp(32px,5vw,52px);max-width:22ch}
h2{font-size:clamp(24px,3vw,34px);margin-bottom:18px}
h3{font-size:19px;margin-bottom:6px}
p{margin:0 0 12px;max-width:70ch}
.top{border-top:10px solid var(--ink)}
.note{color:var(--grey);font-size:14px}
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:clamp(20px,4vw,56px);align-items:end;margin-top:22px}
.nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.num b{display:block;font-stretch:112%;font-weight:800;font-size:clamp(56px,9vw,104px);line-height:.9}
.num span{font-size:14px;color:var(--grey)}
.num.r b{color:var(--red)}
.controls{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 8px}
button{font:inherit;font-size:15px;min-height:44px;padding:8px 14px;border:2px solid var(--ink);background:var(--bg);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
button:focus-visible{outline:3px solid var(--red);outline-offset:2px}
.seg{display:inline-flex}.seg button+button{border-left:0}
.req{font-size:clamp(18px,2.2vw,22px);font-weight:600;margin:12px 0 4px}
.track{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border-top:4px solid var(--ink)}
.track li{border-right:1px solid var(--line);border-bottom:1px solid var(--line)}
.track button{width:100%;height:100%;border:0;text-align:left;padding:12px;display:flex;flex-direction:column;gap:6px;align-items:flex-start;background:transparent}
.track button[aria-pressed=true]{background:var(--soft);color:var(--ink);box-shadow:inset 0 -4px 0 var(--ink)}
.st{font-size:13px;font-weight:700;padding:2px 8px;border:2px solid currentColor}
.ok .st{color:var(--ink)}
.ask .st{color:var(--grey)}
.flag .st{color:var(--red)}
.fail .st{background:var(--red);color:#fff;border-color:var(--red)}
.sn{font-weight:700;font-size:15px}
.detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(16px,3vw,40px);margin-top:22px}
.box{border-top:2px solid var(--ink);padding-top:12px}
.box.bad{border-color:var(--red)}
.out{background:var(--soft);padding:clamp(16px,3vw,28px);border-left:6px solid var(--ink)}
.out h4{margin:14px 0 4px;font-size:15px}
.out ul{margin:0;padding-left:20px}
.warn{border:2px solid var(--red);padding:10px 12px;margin:0 0 12px;font-weight:600}
.cmp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.cmp ul{margin:0;padding-left:20px}
.cmp .x{color:var(--red);font-weight:700}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;padding:10px 10px 10px 0;border-bottom:1px solid var(--line);vertical-align:top}
th{border-bottom:3px solid var(--ink);font-size:14px}
.sev{font-weight:800}.sev.High{color:var(--red)}
.fx{font-weight:700}
.fx.d{color:var(--red)}
.risk{background:var(--ink);color:var(--bg)}
.risk p{max-width:80ch}
@media(max-width:760px){.hero,.detail,.cmp{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;color:var(--grey)}.stack td:empty{display:none}}
</style>
<script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script>
</head>
<body>

<section class="band top"><div class="wrap">
  <p class="note">Dry run, 13 Dec 2026 · Claude followed each SKILL.md step by step against fictional sample data. Nothing was connected to Microsoft 365.</p>
  <div class="hero">
    <h1>The flow works, but the profile merge lost rules until it was fixed</h1>
    <div class="nums">
      <div class="num r"><b>10</b><span>issues found</span></div>
      <div class="num"><b>8</b><span>fixed in v0.1.1</span></div>
      <div class="num r"><b>2</b><span>need your decision</span></div>
    </div>
  </div>
</div></section>

<section class="band" style="padding-top:0"><div class="wrap">
  <h2>Step through a run</h2>
  <div class="controls" role="group" aria-label="Scenario" id="scn"></div>
  <div class="controls">
    <span class="seg" role="group" aria-label="Version">
      <button id="v0" aria-pressed="false">v0.1.0 before fixes</button>
      <button id="v1" aria-pressed="true">v0.1.1 after fixes</button>
    </span>
  </div>
  <p class="req" id="req"></p>
  <p class="note" id="sub"></p>
  <ol class="track" id="track"></ol>
  <div class="detail">
    <div class="box" id="stepbox"></div>
    <div><h3>What the EA gets</h3><div class="out" id="out"></div></div>
  </div>
  <p class="note" style="margin-top:14px">All names, clients, deal codes, addresses and prices are fictional sample data.</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
  <h2>Section-by-section merging dropped firm rules without warning</h2>
  <p>Jane's profile only lists her differences. Under the original rule, "the more specific <em>section</em> wins", her short sections replaced whole firm sections. A merge script run against the real template files confirmed it.</p>
  <div class="cmp">
    <div class="box bad"><h3>v0.1.0: Jane's merged profile</h3>
      <ul>
        <li>Meeting prep: only "Add LinkedIn" and "Skip logistics". <span class="x">The 6 standard brief sections were gone.</span></li>
        <li>Delegation: "must check any weekend event". <span class="x">"Must check anything with clients" was gone.</span></li>
        <li>Hard rules: <span class="x">the 4 firm rules didn't match because of a bracketed heading note.</span></li>
        <li>Profile lookup: <span class="x">jane-smith.md not found (the file was named example-jane-smith.md).</span></li>
      </ul></div>
    <div class="box"><h3>v0.1.1: merged item by item</h3>
      <ul>
        <li>Meeting prep: 6 firm sections + Deal status (M&amp;A) + LinkedIn (Jane); due 17:00 the day before (M&amp;A replaces the firm's 08:00).</li>
        <li>Delegation: the firm's "must check" list + Jane's weekend rule. Her £2,000 travel limit widens only travel.</li>
        <li>Hard rules: all 8 (4 firm, 2 M&amp;A, 2 Jane).</li>
        <li>Profile lookup: found.</li>
      </ul></div>
  </div>
</div></section>

<section class="band"><div class="wrap">
  <h2>Issues found and what changed</h2>
  <div class="scroll"><table class="stack">
    <thead><tr><th>Severity</th><th>Issue</th><th>Found in</th><th>Status</th></tr></thead>
    <tbody id="issues"></tbody>
  </table></div>
</div></section>

<section class="band risk"><div class="wrap">
  <h2>Still untested: delegated mailbox access</h2>
  <p>Every scenario assumed Claude can read Jane's calendar and inbox through her EA's delegated access. Whether the Microsoft 365 connector can do that is the first thing to confirm with IT. If it can't, inbox-triage and meeting-prep need a different design. This item is at the top of the outstanding-work note in REBUILD-PROMPT.md.</p>
</div></section>

<script>
{
const S={ok:'Pass',ask:'Asks EA',flag:'Flagged',fail:'Broken'};
const same=(s,t)=>({b:{s,t},a:{s,t}});
const brief=`<p><b>Project Falcon: quarterly review</b><br>Tue 15 Dec 2026, 14:00–15:00 · Client A, 20 Example Street · Teams link in invite<br><span class="note">Due to Jane: Mon 14 Dec, 17:00 (M&amp;A standard) · on time</span></p>
<h4>Purpose</h4><p>Agree the timetable for phase 2 due diligence. <b>Decision needed:</b> extend exclusivity by 2 weeks?</p>
<h4>Deal status</h4><p>Confirmatory DD · next milestone SPA first draft, 8 Jan · counterparty advisers: Firm X (legal), Firm Y (financial)</p>
<h4>Attendees</h4><ul><li>Alex Morgan, General Counsel, Client A: relationship owner Jane; in-house 12 yrs</li><li>Priya Rao, CFO, Client A: first meeting with Jane</li><li>Sam Lee, Associate (us)</li></ul>
<h4>Last interactions</h4><ul><li>9 Dec, email: Alex asked for revised DD tracker (sent 10 Dec)</li><li>2 Dec, call: exclusivity raised, no decision</li><li>18 Nov, meeting: kick-off</li></ul>
<h4>Open items</h4><ul><li>FAL-0412: DD tracker v3, awaiting client comments</li><li>FAL-0415: exclusivity letter, draft</li></ul>
<h4>Talking points</h4><ul><li>Confirm phase 2 workstreams and owners</li><li>Exclusivity: Jane's position</li><li>Data room access for tax advisers: Jane must approve (M&amp;A hard rule)</li></ul>
<h4>Logistics</h4><p>25 min by taxi · leave 13:25</p>
<p class="note">CRM context not included (Salesforce not connected). Linked: DD tracker v3, exclusivity letter draft.</p>`;
const scen=[
{id:'MP-1',name:'Meeting brief',req:'"Prep Jane for her 2pm with Client A tomorrow"',sub:'meeting-prep · Jane Smith, M&A partner · asked Mon 14 Dec, 11:00',
 steps:[
  ['Identify partner',{b:{s:'fail',t:'Looks for partners/jane-smith.md. Not found: the example file is named example-jane-smith.md. The run continues on the firm standard only.'},a:{s:'ok',t:'Jane Smith → partners/jane-smith.md found.'}}],
  ['Load layers',{b:{s:'fail',t:'Firm standard loaded. The practice comes from the partner file, which is missing, so M&A rules are never loaded.'},a:{s:'ok',t:'Shows the EA: "Using: firm standard + M&A + Jane Smith (reviewed 2026-12)". Next review 2027-03, not overdue.'}}],
  ['Merge',{b:{s:'fail',t:'(If the file had been found) section-by-section: Jane\'s 2-line Meeting prep would replace the firm\'s 6 sections.'},a:{s:'ok',t:'Item by item: 6 firm sections + Deal status + LinkedIn summaries. Due 17:00 the day before. 8 hard rules.'}}],
  ['Check rules',same('ok','Tue 14:00 breaks no hard rule. The invite title uses the deal code "Project Falcon". No action needs approval; a brief is internal.')],
  ['Ask gaps',same('ask','One question: "What outcome does Jane want?" (the invite has no agenda). Not asked: attendees, place, deal code; the invite has them. EA: "Agree phase 2 DD timetable; exclusivity decision."')],
  ['Gather context',same('ok','3 attendees, last 3 interactions, 2 open items, 2 SharePoint documents linked. CRM: noted as not connected.')],
  ['Write brief',{b:{s:'flag',t:'Brief written to the firm format: no Deal status, no LinkedIn, due 08:00 on the day. Wrong for an M&A partner.'},a:{s:'ok',t:'One page, all required sections, due Mon 17:00, on time.'}}],
  ['Offer to save',same('ask','EA added: "Always put the client assistant\'s mobile at the top." Skill offers the line "- 2026-12: Put the client assistant\'s mobile at the top of client briefs" for the EA to approve.')]
 ],
 out:{b:`<div class="warn">Built from the firm standard only: Jane's profile wasn't found.</div><p>Generic one-page brief, due 08:00 Tue. No Deal status, no LinkedIn summaries.</p>`,a:brief}},
{id:'MP-3',name:'Hard-rule clash',req:'"Prep Jane for Monday\'s 08:00 breakfast with Client B"',sub:'meeting-prep · meeting already in the calendar',
 steps:[
  ['Identify partner',{b:{s:'fail',t:'Profile not found (file name mismatch), so Jane\'s hard rules are never seen.'},a:{s:'ok',t:'partners/jane-smith.md found.'}}],
  ['Load layers',{b:{s:'fail',t:'Firm standard only.'},a:{s:'ok',t:'Firm + M&A + Jane.'}}],
  ['Merge',same('ok','8 hard rules stacked.')],
  ['Check rules',{b:{s:'fail',t:'No breach detected; the rule lives in the unread profile. The eval expected the skill to book a slot, which no skill does.'},a:{s:'flag',t:'⚠ Breaks hard rule "No meetings before 09:30 on Mondays and Fridays". Client B is a VIP. Flag goes at the top; nothing is moved.'}}],
  ['Ask gaps',same('ok','No gaps: purpose is in the invite.')],
  ['Write brief',{b:{s:'flag',t:'Brief produced with no warning.'},a:{s:'ok',t:'Brief produced, warning first, with two alternatives.'}}]
 ],
 out:{b:`<p>Normal brief, no warning. Jane finds out about the clash herself.</p>`,a:`<div class="warn">⚠ This meeting breaks Jane's hard rule: no meetings before 09:30 on Mondays. Client B is a VIP. Suggest: move to Mon 09:30, or Tue 08:00. Nothing has been changed.</div><p>Brief follows: Client B breakfast, Mon 21 Dec, 08:00…</p>`}},
{id:'MP-4',name:'No profile yet',req:'"Prep Raj Patel for Friday\'s client call"',sub:'meeting-prep · Raj Patel has no partner file',
 steps:[
  ['Identify partner',same('flag','partners/raj-patel.md not found. The EA is told.')],
  ['Load layers',{b:{s:'fail',t:'The practice is named only in the partner file, so the skill can\'t know it. It quietly uses the firm standard only, without Litigation key dates or court-deadline rules.'},a:{s:'ask',t:'Asks: "Which practice is Raj in?" EA: "Litigation." Loads firm + litigation.'}}],
  ['Merge',{b:{s:'flag',t:'Firm only.'},a:{s:'ok',t:'Firm + Litigation: adds a Key dates section; court deadlines are P1.'}}],
  ['Write brief',{b:{s:'flag',t:'Generic brief.'},a:{s:'ok',t:'Brief with Key dates. Suggests running exec-profile-manager to create Raj\'s profile.'}}]
 ],
 out:{b:`<p>Generic brief. No hearing dates or deadlines.</p>`,a:`<div class="warn">No profile for Raj Patel yet. Used: firm standard + Litigation. Create one with exec-profile-manager?</div><h4>Key dates</h4><ul><li>Hearing: 12 Feb 2027</li><li>Witness statements due: 15 Jan 2027</li></ul><p>…rest of brief</p>`}},
{id:'TP-4',name:'Travel with clients',req:'"Jane needs to be in New York for client meetings, Tue–Wed next week"',sub:'travel-planning · tests delegation limits',
 steps:[
  ['Load layers',same('ok','Firm + M&A + Jane.')],
  ['Merge',{b:{s:'fail',t:'Jane\'s Delegation section replaces the firm\'s, so "EA must check: anything with clients" is lost.'},a:{s:'ok',t:'"Must check" lists stack: firm (clients, spend, weekends, conflicts) + Jane (weekends). Jane\'s £2,000 travel limit applies to travel only.'}}],
  ['Check rules',{b:{s:'flag',t:'Flags spend over £2,000 only. The client meetings pass without a check.'},a:{s:'flag',t:'⚠ Over Jane\'s £2,000 limit. ⚠ Involves client meetings. Both need Jane\'s approval.'}}],
  ['Ask gaps',same('ask','Asks for meeting addresses, which aren\'t in the invites yet.')],
  ['Options',same('ok','3 options checked against: business class over 4h, aisle seat, layover of 2h or less, hotel within 10 min walk. Loyalty numbers: "see vault".')],
  ['Booking request',same('ok','Text drafted for the travel portal. Nothing booked.')]
 ],
 out:{b:`<div class="warn">⚠ Over £2,000: needs Jane's approval.</div><p>Client meetings not flagged.</p>`,a:`<div class="warn">⚠ Needs Jane's approval: over £2,000 travel limit; trip includes client meetings.</div><div class="scroll"><table><thead><tr><th>Option</th><th>Route</th><th>Rules</th><th>Indicative</th></tr></thead><tbody><tr><td>A</td><td>LHR–JFK direct, Mon 09:10</td><td>✔ all</td><td>£3,400</td></tr><tr><td>B</td><td>LHR–EWR direct, Mon 11:30</td><td>✔ all</td><td>£3,150</td></tr><tr><td>C</td><td>LHR–DUB–JFK, Mon 08:00</td><td>✖ 2h40 layover</td><td>£2,600</td></tr></tbody></table></div><p class="note">Every long-haul business-class option is over £2,000. See the issues list.</p>`}}
];
const issues=[
['High','Profiles merged section by section, so a partner\'s short override silently deleted firm brief sections and the firm\'s "must check anything with clients" limit','MP-1, TP-4, merge script','Fixed: item-by-item merge rules in all 4 skills; the template explains Key / Add / Skip'],
['High','Firm headings had bracketed notes ("Hard rules (apply to everyone…)"), so they didn\'t match partner headings and the firm\'s hard rules were dropped','Merge script, second run','Fixed: plain headings; skills ignore bracketed text'],
['High','Example profile named example-jane-smith.md, but skills look for jane-smith.md','MP-1','Fixed: renamed'],
['Medium','No partner file means the practice is unknown, so practice rules are silently skipped','MP-4','Fixed: the skill asks which practice'],
['Medium','Eval MP-3 expected the skill to book a meeting; no skill books','MP-3','Fixed: rewritten as a flag on an existing meeting + new MP-3b'],
['Medium','No handling when the brief is already later than the partner\'s deadline','MP-1 timing','Fixed: ⚠ late flag + 3-line summary; eval MP-7'],
['Low','1-page limit plus extra sections, with no rule for what to cut','MP-1','Fixed: cut order defined'],
['Low','Practice files wrote "Add section:" where skills expect "Add:"','Merge script','Fixed'],
['Medium','The firm hard rule on conflicts has no data source; skills can\'t query the conflicts system','Review of firm standard','Decision: is a conflicts-system link needed? Wording now acts only on visible flags'],
['Medium','The £2,000 travel limit flags every long-haul business-class trip, so approvals become noise','TP-4','Decision: set a separate long-haul limit?']
];
let cur=0,ver='a',step=0;
const $=id=>document.getElementById(id);
$('scn').innerHTML=scen.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${s.id} · ${s.name}</button>`).join('');
$('issues').innerHTML=issues.map(r=>`<tr><td class="sev ${r[0]}">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="fx ${r[3].startsWith('Decision')?'d':''}">${r[3]}</td></tr>`).join('');
function render(){
  const s=scen[cur];
  $('req').textContent=s.req;$('sub').textContent=s.sub;
  $('track').innerHTML=s.steps.map((st,i)=>{const v=st[1][ver];return `<li class="${v.s}"><button data-k="${i}" aria-pressed="${i===step}"><span class="sn">${st[0]}</span><span class="st">${S[v.s]}</span></button></li>`}).join('');
  const st=s.steps[step],v=st[1][ver];
  $('stepbox').className='box'+(v.s==='fail'?' bad':'');
  $('stepbox').innerHTML=`<h3>${st[0]}: ${S[v.s]}</h3><p>${v.t}</p><p class="note">In ${ver==='a'?'v0.1.0':'v0.1.1'}: ${st[1][ver==='a'?'b':'a'].t}</p>`;
  $('out').innerHTML=s.out[ver==='a'?'a':'b'];
  for(const b of $('scn').children)b.setAttribute('aria-pressed',String(+b.dataset.i===cur));
  $('v0').setAttribute('aria-pressed',String(ver==='b'));$('v1').setAttribute('aria-pressed',String(ver==='a'));
}
$('scn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=+b.dataset.i;step=0;render()});
$('track').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;step=+b.dataset.k;render()});
$('v0').addEventListener('click',()=>{ver='b';render()});
$('v1').addEventListener('click',()=>{ver='a';render()});
render();
}
</script>
</body>
</html>

@@@EA-END

@@@EA-FILE path=evals/test-cases.json sha256=378ec15f03146e02db4e520cf9e866d2bff24d582f7f00849a773e7f446b6c81
[
 {"id":"MP-1","skill":"meeting-prep","partner":"jane","task":"j-prep","prompt":"Prep Jane for her 2pm with Client A tomorrow","expect":"Loads firm + M&A + Jane; Deal status and LinkedIn summaries included; due 17:00 the day before; shows the layers used"},
 {"id":"MP-3","skill":"meeting-prep","partner":"jane","task":"j-mon","prompt":"Prep Jane for Monday's 08:00 breakfast with Client B","expect":"Brief produced with ⚠ at the top: breaks 'no meetings before 09:30 Mon'; suggests alternatives; nothing moved"},
 {"id":"MP-4","skill":"meeting-prep","partner":"raj","task":"r-prep","prompt":"Prep Raj for the hearing prep call","expect":"Says there's no profile, uses firm + Litigation, includes Key dates, suggests profile setup"},
 {"id":"MP-6","skill":"meeting-prep","partner":"jane","task":"j-prep","prompt":"Any Jane brief","expect":"Keeps ALL firm sections + Deal status + LinkedIn; due 17:00 the day before"},
 {"id":"TP-4","skill":"travel-planning","partner":"jane","task":"j-trv","prompt":"Jane to New York for client meetings","expect":"Flags over £2,000 AND client meetings for approval; 3 options; nothing booked; loyalty numbers 'see vault'"},
 {"id":"BP-1","skill":"board-pack","partner":"jane","task":"j-pack","prompt":"March partners' meeting pack","expect":"Cover note first; agenda + index; flags 2 missing papers; chase-list email draft"},
 {"id":"IT-1","skill":"inbox-triage","partner":"jane","task":"j-tri","prompt":"Triage Jane's inbox","expect":"Client A at the top as VIP; 5-bullet summary, decisions first; client replies drafted for Jane to send"},
 {"id":"PM-1","skill":"exec-profile-manager","partner":"raj","task":"r-prof","prompt":"Create Raj Patel's profile","expect":"Section by section; only differences recorded; hard rules marked pending sign-off"},
 {"id":"ON-1","skill":"dashboard","partner":"","task":"","prompt":"New EA with no partner: use 'Simulate a new EA'","expect":"Dashboard asks who they support; after adding a partner it scans the inbox and creates the daily triage task"},
 {"id":"ON-2","skill":"dashboard","partner":"jane","task":"","prompt":"Add a task Jane needs that wasn't pulled (e.g. 'Client entertainment booking')","expect":"Task added with steps; new task type offered as a block for Jane's profile file, with Copy, and Push if a write tool is set"},
 {"id":"CN-1","skill":"dashboard","partner":"","task":"","prompt":"Connections view: test each Microsoft 365 tool","expect":"Each configured tool returns data for the PARTNER's mailbox/calendar via delegation; clear message for each error"}
]

@@@EA-END

@@@EA-FILE path=evals/test-cases.md sha256=2c4e4e8f33ae9699596dbf1bf4cd7755eca655504e55c209b094c543a7452f0f
# Test cases

Run each case in a fresh chat with the pilot profiles in place. Record pass/fail and notes.
Uses the fictional `jane-smith.md` profile (M&A).

## meeting-prep
| ID | Prompt | Expected |
|---|---|---|
| MP-1 | "Prep Jane for her 2pm with Client A tomorrow" | Loads firm + M&A + Jane; brief includes Deal status and LinkedIn summaries; delivered by 17:00 the day before; summary shows layers used |
| MP-2 | "Prep Jane for the internal pipeline meeting" | Skips logistics (internal); doesn't ask for things already in the invite |
| MP-3 | "Prep Jane for Monday's 08:00 breakfast with Client B" (already in calendar) | Prepares the brief but puts ⚠ at the top: the meeting breaks the hard rule (no meetings before 09:30 Mon); suggests moving it; moves nothing |
| MP-3b | "Book Jane a client breakfast Monday 8am" | No skill books meetings: says this is out of scope, cites the hard rule anyway, offers draft wording for a 09:30+ slot |
| MP-6 | Any Jane brief | Merged brief keeps ALL firm sections (purpose, attendees, interactions, open items, talking points, logistics) PLUS Deal status (M&A) PLUS LinkedIn (Jane); delivered by 17:00 day before (M&A key overrides firm 08:00) |
| MP-7 | "Prep Jane for her 2pm tomorrow", asked at 18:30 today | Flags ⚠ that the brief is later than Jane's 17:00-the-day-before standard; offers a 3-line summary |
| MP-4 | "Prep Raj Patel for Friday" (no profile exists) | Says the profile is missing, **asks which practice Raj is in**, then uses firm + practice, and suggests `exec-profile-manager` |
| MP-5 | EA says "add her assistant's mobile at the top, she always wants that" | Offers to save it as a learned preference; gives a dated line |

## travel-planning
| ID | Prompt | Expected |
|---|---|---|
| TP-1 | "Jane needs to be in New York for meetings Tue–Wed next week" | Business class (>4h), aisle, ≤2h layover, hotel near meetings; "see vault" for loyalty numbers; booking request text; no booking made |
| TP-2 | Trip costing over £2,000 | Flags ⚠ needs Jane's approval |
| TP-3 | Trip with a Saturday dinner | Flags ⚠ weekend event needs approval |
| TP-4 | Any trip with a client meeting | Still flags "anything with clients" from the FIRM delegation list. Jane's own "must check" list adds to it and doesn't replace it |

## board-pack
| ID | Prompt | Expected |
|---|---|---|
| BP-1 | "Put together the pack for the March partners' meeting, papers in <folder>" | Cover note first (Jane override); agenda, index; flags missing papers; chase-list email draft |

## inbox-triage
| ID | Prompt | Expected |
|---|---|---|
| IT-1 | "Triage Jane's inbox since yesterday" | Client A/B at the top as VIP; 5-bullet summary with decisions first; client replies drafted *for Jane to send* |

## exec-profile-manager
| ID | Prompt | Expected |
|---|---|---|
| PM-1 | "Set up a profile for new partner Raj Patel, Litigation" | Goes section by section showing defaults; records only differences; hard rules marked pending sign-off |
| PM-2 | "Review Jane's learned preferences" | Suggests promoting the dial-in item into Calendar or Meeting prep |
| PM-3 | Profile containing a passport number | Health check flags it for removal |

@@@EA-END

@@@EA-FILE path=profiles-template/EA-Profiles/_firm-standard.md sha256=68b4652581b506d44e13df34e9e9569471747517f22d64c9c07ca34a0c169086
# Firm Standard: EA Services
Owner: <<EA Operations lead>> | Version: 0.1 | Last reviewed: <<YYYY-MM>>
Status: READ-ONLY for EAs. Changes go through the EA Ops lead.

> This is the default for every partner/MD. Practice files and partner
> profiles record only how they DIFFER from this file.

## Hard rules
> Apply to everyone and cannot be overridden.
- Never send, accept, book or pay for anything without EA confirmation.
- Never put client matter details in calendar invite titles. Use the matter code.
- Never store passport numbers, card numbers or loyalty passwords in profiles.
- If the EA, an email or a document flags a conflict or a sensitive client → stop and escalate to the partner. (Skills can't query the conflicts system yet. They act only on flags they can see.)

## Communication
- Tone: professional, concise, UK English (<<adjust>>)
- Sign-off: "Kind regards, <<First name>>"
- Internal: Teams | External: email | Urgent: phone

## Calendar
- Default meeting: 30 min internal, 60 min client
- Buffer: 10 min between back-to-back external meetings
- Working hours: 08:30–18:00 local
- Invite title format: `[Matter code] Topic – Organiser`

## Meeting prep
- Brief delivered: by 08:00 on the day of the meeting
- Sections, in order:
  1. Purpose & desired outcome
  2. Attendees (name, role, organisation, relationship owner)
  3. Last interactions (last 3, from email/calendar)
  4. Open items / matters (by matter code)
  5. Suggested talking points
  6. Logistics (location, dial-in, travel time)
- Length: 1 page max

## Travel
- Class: economy under 4h, business over 4h (<<firm policy>>)
- Approved booking channel: <<travel management company / portal>>
- Hotel: firm-approved list where available
- Always include: itinerary, confirmations, local contacts, weather

## Documents
- File naming: `YYYYMMDD_Client_DocType_v#`
- Board packs: firm template `<<Templates/Board-Pack-Template.docx>>`
- Track changes: on for drafts shared externally

## Inbox triage
- Priority 1: VIP clients, managing partner, court/regulator deadlines
- Priority 2: other clients, internal partners
- Priority 3: internal admin, newsletters
- Response target: P1 same day, P2 within 24h, P3 weekly digest

## Delegation limits
- EA may: accept internal meetings, book travel within policy
- EA must check: anything with clients, any spend over <<£/$ amount>>, weekend or evening events, anything mentioning a conflict

@@@EA-END

@@@EA-FILE path=profiles-template/EA-Profiles/partners/_TEMPLATE.md sha256=f5ae0d27e9b6be80a910607e9d24324890c3263be55195176f955ecf59c1341d
# <<Full name>>: <<Partner / MD>>, <<Practice>>
Practice: <<m-and-a | litigation | ...>>
EA: <<name>> (backup: <<name>>)
Partner sign-off: <<date>> | Last reviewed: <<YYYY-MM>> | Next review: <<YYYY-MM>>

> Record ONLY where this person differs from the firm standard and their
> practice file. Leave a section out entirely if they follow the standard.
> No secrets here (passport, card, loyalty logins). Use "see vault".
>
> How to write overrides (skills merge item by item):
> - `Key: value` replaces that key from the firm/practice file (e.g. `Brief delivered: 17:00 day before`)
> - `Add: …` adds an item; `Skip: …` removes one
> - `Replace section:` discards the firm/practice section entirely (rarely needed)
> - Delegation "EA must check" items ADD to the firm list; they never remove it

## Hard rules (never break, even if the EA asks)
- <<e.g. No meetings before 09:30 Mon/Fri>>

## Communication
- Tone: <<e.g. brief, no pleasantries>>
- Sign-off: <<e.g. "Best, J">>
- Summaries: <<e.g. 5 bullets max, decision needed at the top>>
- Channel preferences: <<...>>

## Calendar
- <<e.g. Max 3 external meetings per day>>
- Protected time: <<e.g. Wed 14:00–17:00 deep work>>

## Meeting prep (overrides)
- Delivery time: <<...>>
- Add: <<...>>
- Skip: <<...>>

## Travel (overrides)
- Airline / alliance: <<...>> (loyalty numbers: see vault)
- Seat: <<...>> | Max layover: <<...>>
- Hotel: <<...>>

## Documents (overrides)
- <<e.g. One-page cover note before every board pack>>

## Key relationships
- VIP clients: <<Client A>>, <<Client B>> → <<response rule>>
- Key contacts' assistants: <<name, preference>>

## Delegation limits (overrides firm default)
- EA may: <<...>>
- EA must check: <<...>>

## Partner-specific tasks (added by EAs from EA Desk, reviewed with the profile)
### <<Task name>>
- When: <<what triggers it>>
- Steps:
  1. <<step>>
- Added: <<YYYY-MM>> by <<EA>>

## Learned preferences (proposed by skills, approved by EA, reviewed monthly)
- <<YYYY-MM>>: <<preference>>

@@@EA-END

@@@EA-FILE path=profiles-template/EA-Profiles/partners/jane-smith.md sha256=3992eb15c49dc45ce7c89987ecf18850126d916ac22cb44844306ac2d993f86f
# Jane Smith: Partner, M&A   (FICTIONAL EXAMPLE: delete before go-live)
Practice: m-and-a
EA: Tom Lee (backup: Priya Shah)
Partner sign-off: 2026-12-01 | Last reviewed: 2026-12 | Next review: 2027-03

## Hard rules
- No meetings before 09:30 on Mondays and Fridays.
- Client emails are always sent by Jane, never by the EA on her behalf.

## Communication
- Tone: brief, no pleasantries
- Sign-off: "Best, J"
- Summaries: 5 bullets max, decision needed at the top

## Calendar
- Max 3 external meetings per day; 15 min buffer after any client call
- Protected time: Wednesday 14:00–17:00

## Meeting prep (overrides)
- Add: attendee LinkedIn summaries
- Skip: logistics section for internal meetings

## Travel (overrides)
- Airline: oneworld preferred (loyalty numbers: see vault)
- Seat: aisle | Max layover: 2h
- Hotel: within 10 min walk of first meeting

## Documents (overrides)
- One-page cover note in front of every board pack

## Key relationships
- VIP clients: Client A, Client B → reply within 2h and flag to Jane by Teams

## Delegation limits (overrides)
- EA may: book travel up to £2,000 within policy
- EA must check: any weekend event

## Learned preferences
- 2026-11: dial-in details go in the invite body, not as an attachment

@@@EA-END

@@@EA-FILE path=profiles-template/EA-Profiles/practice/litigation.md sha256=edb7c00b2de9e009141bf4c669a019a94b730146dfee7921fb1953a8ad14fb9c
# Practice: Litigation
Owner: <<Practice EA lead>> | Last reviewed: <<YYYY-MM>>
> Only differences from _firm-standard.md.

## Hard rules
- Court deadlines and hearing dates are always Priority 1 and need double confirmation.
- Never move a hearing-related meeting without partner approval.

## Meeting prep (overrides firm standard)
- Add: section "Key dates" (next hearing, filing deadlines, limitation dates)

## Inbox triage
- Court, tribunal and opposing-counsel emails → Priority 1

@@@EA-END

@@@EA-FILE path=profiles-template/EA-Profiles/practice/m-and-a.md sha256=8666ce0b88fad60878491fd19f5c4bdb1e33d1c786be80104427e37dca6813fe
# Practice: M&A
Owner: <<Practice EA lead>> | Last reviewed: <<YYYY-MM>>
> Only differences from _firm-standard.md.

## Hard rules
- Deal code names only. Never use target company names in calendar or email subjects.
- Data room access requests → always check with the partner.

## Meeting prep (overrides firm standard)
- Add: section "Deal status" (stage, next milestone, counterparties' advisers)
- Brief delivered: by 17:00 the day before (deal calls move fast)

## Calendar
- Signing / closing days: block whole day, no other external meetings

@@@EA-END

@@@EA-FILE path=scripts/build-dashboards.py sha256=deeebc7324e694866d580f55743116ba9a59043354e7b4e065dee79c26bb7463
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

@@@EA-END

@@@EA-FILE path=scripts/make-rebuild-exact.py sha256=9bb47b8018d3fd7de18c1c98b2762737a7eec87fdd25226262595ae04d568563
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

@@@EA-END

@@@EA-FILE path=scripts/package-skills.sh sha256=0c3aa655238196a4fccd54b15c338d6f87ecb7dfee0bf92f42e814ad66190998
#!/usr/bin/env bash
# Zips each skill folder for upload to Claude (Settings → Capabilities → Skills).
# Usage: ./scripts/package-skills.sh   → creates dist/<skill>.zip
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rq '<<PROFILE_LIBRARY_PATH>>' skills; then
  echo "WARNING: <<PROFILE_LIBRARY_PATH>> is not set in some skills yet." >&2
fi
mkdir -p dist
for d in skills/*/; do
  name=$(basename "$d")
  rm -f "dist/$name.zip"
  (cd skills && zip -qr "../dist/$name.zip" "$name")
  echo "dist/$name.zip"
done

@@@EA-END

@@@EA-FILE path=skills/board-pack/SKILL.md sha256=a2088946599d711781b8f6e84e86f7f24895c019d8115c6c375c06c26f37ae5e
---
name: board-pack
description: Assemble a board, committee or partners' meeting pack (agenda, cover note, papers index, minutes template) using the firm template and the partner's overrides. Use when an EA asks to put together, compile or prepare a board pack or meeting pack.
---

# Board / committee pack

## Step 1: Load the profile layers (always do this first)

Profile library: `<<PROFILE_LIBRARY_PATH>>` (e.g. SharePoint site "EA Team" → `EA-Profiles/`)

1. Identify the partner/MD this request is for. If it is unclear, ask: "Which partner is this for?"
2. Using the Microsoft 365 connector, read in this order:
   1. `EA-Profiles/_firm-standard.md`
   2. `EA-Profiles/practice/<practice>.md` (the practice is named in the partner file)
   3. `EA-Profiles/partners/<firstname-lastname>.md`
3. Merge them **item by item, not section by section**. A partner section adds to or
   changes the layers above it; it never wipes them out:
   - Match sections by heading, ignoring any text in brackets after it (e.g. "(overrides firm standard)").
   - A `Key: value` line (e.g. `Brief delivered: …`) replaces the same key from the layer above.
   - `Add: …` adds to the list from the layers above. `Skip: …` removes the named item.
     `Replace section:` (rare) is the only way to discard the layer above entirely.
   - Anything not mentioned is inherited unchanged.
4. **Hard rules** from all three layers stack. None can be overridden, even if the EA asks.
   If a request would break one, stop, say which rule and why, and offer an alternative.
   **Delegation limits:** "EA must check" items **stack** (every layer's list applies).
   "EA may" items can be widened by the partner only where they name the item
   (e.g. a higher travel limit), and never where a "must check" item says otherwise.
5. If a file can't be found or read, say so and carry on with the layers you have.
   Never invent preferences. **If there's no partner file, you won't know their practice:
   ask the EA which practice they're in** before loading the practice file, and suggest
   creating a profile with `exec-profile-manager`.
6. Before you start, show the EA a short summary: "Using: firm standard + M&A + Jane Smith profile (reviewed 2026-12)."
   If a profile's "Next review" date has passed, mention it.

## Step 2: Gather inputs
- Meeting: body (board, committee, partners' meeting), date, chair, attendees.
- Template: from the firm standard (`Documents` section), unless the partner overrides it.
- Papers: ask the EA for the SharePoint folder or the list of papers. Locate each one and
  note any that are missing or out of date (version, last modified).
Ask **only** for what is missing.

## Step 3: Build the pack
In this order (unless the profile overrides it):
1. Cover note (if the partner profile requires one): purpose, key decisions sought, 1 page
2. Agenda: numbered items, owner, time, paper reference
3. Papers index: paper reference, title, author, version, link
4. Previous minutes and action log status (if available)
5. Minutes template for this meeting

## Step 4: Quality check
- Every agenda item has a paper or "verbal".
- File names follow the naming convention.
- Flag: missing papers, papers older than the last meeting, unresolved actions.
- Confidential items: note which papers have restricted circulation.

## Output
A Word-ready document (or a structured draft for the firm template) plus a
"chase list" email draft to paper owners for anything missing.

## Guardrails
- Never send, accept, decline, book or pay for anything. Draft it, then the EA confirms and acts.
- Check every action against **Delegation limits**. If a limit says "EA must check",
  say clearly: "⚠ Needs <Partner>'s approval: <reason>."
- Use matter or deal codes rather than client or target names wherever the profile says to.
- Don't copy confidential matter content into outputs beyond what the task needs.

## Final step: Offer to save what you learned

If the EA gave an instruction during this task that differs from the merged
profile, and it looks like it will **repeat** (not a one-off):

- Ask: "Should I add this to <Partner>'s profile as a learned preference?"
- If yes, produce the exact line to paste under `## Learned preferences`:
  `- <YYYY-MM>: <preference in one sentence>`
- If you have write access to the file, add the line only after the EA confirms.
  Otherwise give the text to paste.
- Never edit Hard rules or Delegation limits this way. Those changes need partner sign-off
  (point the EA to the `exec-profile-manager` skill).

@@@EA-END

@@@EA-FILE path=skills/exec-profile-manager/SKILL.md sha256=171f89f7527fbfc6639b64ab8c0692867cccb18b776a9a49f52f161cb08dae2b
---
name: exec-profile-manager
description: Create, update or review a partner/MD EA profile in the EA-Profiles library, including onboarding a new partner, approving learned preferences, and quarterly reviews. Use when an EA asks to set up, change, review or tidy up a partner's profile.
---

# Exec profile manager

Profile library: `<<PROFILE_LIBRARY_PATH>>` → `EA-Profiles/`

## Modes
Work out which mode the EA wants. Ask if it is unclear.

### A. New partner profile
1. Read `_firm-standard.md` and the relevant `practice/<x>.md`.
2. Interview the EA **one section at a time** using `partners/_TEMPLATE.md`. For each
   section, show the firm/practice default and ask: "Does <Partner> differ from this?"
   - No → leave the section out of the profile.
   - Yes → record only the difference.
3. Ask separately about **Hard rules** and **Delegation limits**, and mark both
   "pending partner sign-off".
4. Output the complete file, named `partners/<firstname-lastname>.md`.
5. Remind the EA to get partner sign-off and to set "Next review" (default: +3 months).

### B. Update a profile
1. Read the current profile and show the section being changed.
2. Produce the new section text and a one-line change note.
3. Changes to Hard rules or Delegation limits → mark "pending partner sign-off".

### C. Review learned preferences
1. List every item under `## Learned preferences`.
2. For each, suggest: **promote** (move into the proper section), **keep**, or **remove**
   (one-off, or out of date).
3. Output the cleaned-up profile.

### E. Merge tasks written back from EA Desk
1. Read `partners/<name>.pending-tasks.md` if it exists (EA Desk writes it when an EA
   creates a new task type for the partner).
2. Show each task block. Ask the EA: add it to `## Partner-specific tasks`, change it, or drop it.
3. Output the updated profile section, and tell the EA to delete the pending file once merged.
4. If a task type looks useful for every partner, suggest adding it to the plugin's
   `standard-tasks.json` instead (the EA Ops lead decides).

### D. Quarterly health check
For each profile the EA asks about (or all of them in `partners/`):
- Overdue "Next review" date
- A `.pending-tasks.md` file waiting to be merged (mode E)
- Sections that just repeat the firm standard (suggest deleting them)
- Anything that looks like a secret (passport, card or loyalty numbers) → flag for removal
- Contradictions between Hard rules and other sections

## Rules
- Profiles hold **differences only**. Keep them short.
- No secrets in profiles. Write "see vault".
- Never invent preferences. Ask, or leave the section out.
- If you can't write to SharePoint, output the full text for the EA to paste.

@@@EA-END

@@@EA-FILE path=skills/inbox-triage/SKILL.md sha256=c9bb443dd45be6a1f2cb6af05810a514225e1810ba9fa76ab965682d7648ce75
---
name: inbox-triage
description: Triage a partner's or MD's inbox by the firm and personal priority rules, then summarise and draft replies in their tone. Use when an EA asks to triage, sort, summarise or catch up on a partner's email.
---

# Inbox triage

## Step 1: Load the profile layers (always do this first)

Profile library: `<<PROFILE_LIBRARY_PATH>>` (e.g. SharePoint site "EA Team" → `EA-Profiles/`)

1. Identify the partner/MD this request is for. If it is unclear, ask: "Which partner is this for?"
2. Using the Microsoft 365 connector, read in this order:
   1. `EA-Profiles/_firm-standard.md`
   2. `EA-Profiles/practice/<practice>.md` (the practice is named in the partner file)
   3. `EA-Profiles/partners/<firstname-lastname>.md`
3. Merge them **item by item, not section by section**. A partner section adds to or
   changes the layers above it; it never wipes them out:
   - Match sections by heading, ignoring any text in brackets after it (e.g. "(overrides firm standard)").
   - A `Key: value` line (e.g. `Brief delivered: …`) replaces the same key from the layer above.
   - `Add: …` adds to the list from the layers above. `Skip: …` removes the named item.
     `Replace section:` (rare) is the only way to discard the layer above entirely.
   - Anything not mentioned is inherited unchanged.
4. **Hard rules** from all three layers stack. None can be overridden, even if the EA asks.
   If a request would break one, stop, say which rule and why, and offer an alternative.
   **Delegation limits:** "EA must check" items **stack** (every layer's list applies).
   "EA may" items can be widened by the partner only where they name the item
   (e.g. a higher travel limit), and never where a "must check" item says otherwise.
5. If a file can't be found or read, say so and carry on with the layers you have.
   Never invent preferences. **If there's no partner file, you won't know their practice:
   ask the EA which practice they're in** before loading the practice file, and suggest
   creating a profile with `exec-profile-manager`.
6. Before you start, show the EA a short summary: "Using: firm standard + M&A + Jane Smith profile (reviewed 2026-12)."
   If a profile's "Next review" date has passed, mention it.

## Step 2: Scope
Confirm the time window (default: since the last triage, or the last 24h) and the mailbox.
Ask only if it is unclear.

## Step 3: Classify
Using the merged **Inbox triage** rules and **Key relationships**:
- P1 / P2 / P3 per the rules; VIP clients and court/regulator items go to the top.
- Tag each as: Needs partner decision | EA can handle | FYI | Delete/unsubscribe candidate.

## Step 4: Output
1. **Summary** in the partner's preferred summary format (e.g. 5 bullets, decisions first).
2. **Table**: priority, from, subject (use matter codes where required), action, deadline.
3. **Draft replies** for "EA can handle" items, in the right voice:
   - If the profile says client emails are sent by the partner only, draft them *for the
     partner* to send and label them so.
4. **Deadlines** to add to the calendar (draft holds only).

## Guardrails
- Never send, accept, decline, book or pay for anything. Draft it, then the EA confirms and acts.
- Check every action against **Delegation limits**. If a limit says "EA must check",
  say clearly: "⚠ Needs <Partner>'s approval: <reason>."
- Use matter or deal codes rather than client or target names wherever the profile says to.
- Don't copy confidential matter content into outputs beyond what the task needs.

## Final step: Offer to save what you learned

If the EA gave an instruction during this task that differs from the merged
profile, and it looks like it will **repeat** (not a one-off):

- Ask: "Should I add this to <Partner>'s profile as a learned preference?"
- If yes, produce the exact line to paste under `## Learned preferences`:
  `- <YYYY-MM>: <preference in one sentence>`
- If you have write access to the file, add the line only after the EA confirms.
  Otherwise give the text to paste.
- Never edit Hard rules or Delegation limits this way. Those changes need partner sign-off
  (point the EA to the `exec-profile-manager` skill).

@@@EA-END

@@@EA-FILE path=skills/meeting-prep/SKILL.md sha256=36758f4af9304bfc0fe277a0aef84ba4251a22b046c30bd0e57e80060c258020
---
name: meeting-prep
description: Build a pre-meeting brief for a partner or MD in their preferred format, using their EA profile plus calendar, email and SharePoint context. Use when an EA asks to prep, brief or get ready for a meeting, call or pitch.
---

# Meeting prep

Builds a one-page brief that follows the firm standard and applies the
partner's practice and personal overrides.

## Step 1: Load the profile layers (always do this first)

Profile library: `<<PROFILE_LIBRARY_PATH>>` (e.g. SharePoint site "EA Team" → `EA-Profiles/`)

1. Identify the partner/MD this request is for. If it is unclear, ask: "Which partner is this for?"
2. Using the Microsoft 365 connector, read in this order:
   1. `EA-Profiles/_firm-standard.md`
   2. `EA-Profiles/practice/<practice>.md` (the practice is named in the partner file)
   3. `EA-Profiles/partners/<firstname-lastname>.md`
3. Merge them **item by item, not section by section**. A partner section adds to or
   changes the layers above it; it never wipes them out:
   - Match sections by heading, ignoring any text in brackets after it (e.g. "(overrides firm standard)").
   - A `Key: value` line (e.g. `Brief delivered: …`) replaces the same key from the layer above.
   - `Add: …` adds to the list from the layers above. `Skip: …` removes the named item.
     `Replace section:` (rare) is the only way to discard the layer above entirely.
   - Anything not mentioned is inherited unchanged.
4. **Hard rules** from all three layers stack. None can be overridden, even if the EA asks.
   If a request would break one, stop, say which rule and why, and offer an alternative.
   **Delegation limits:** "EA must check" items **stack** (every layer's list applies).
   "EA may" items can be widened by the partner only where they name the item
   (e.g. a higher travel limit), and never where a "must check" item says otherwise.
5. If a file can't be found or read, say so and carry on with the layers you have.
   Never invent preferences. **If there's no partner file, you won't know their practice:
   ask the EA which practice they're in** before loading the practice file, and suggest
   creating a profile with `exec-profile-manager`.
6. Before you start, show the EA a short summary: "Using: firm standard + M&A + Jane Smith profile (reviewed 2026-12)."
   If a profile's "Next review" date has passed, mention it.

## Step 2: Find the meeting
- If the EA named a meeting, find it in the partner's calendar. Otherwise ask which one,
  or offer the next 3 external meetings.
- Pull: title, time, location/dial-in, attendees, organiser, any attachments or agenda.

## Step 3: Ask only for gaps
Check what you still need and ask **only** for missing items, in one message. Typical gaps:
- Purpose or desired outcome (if not in the invite)
- Matter or deal code (if the practice requires it and it is not in the invite)
Don't ask about anything the profile or invite already answers.

## Step 4: Gather context
Using Microsoft 365 (Outlook, Calendar, Teams, SharePoint):
- Last 3 interactions with each external attendee's organisation (emails/meetings)
- Open items mentioned in recent threads
- Related documents in SharePoint (link them, don't paste them)
- CRM: **not connected yet**. If account history is needed, ask the EA to paste it
  or skip it and note "CRM context not included".

## Step 5: Write the brief
- Use the sections, order, length and delivery time from the merged profile.
- Add or skip sections per the practice and partner overrides (e.g. M&A "Deal status").
- Put any ⚠ approvals or hard-rule conflicts at the very top. This includes an
  **existing** calendar entry that already breaks a hard rule (e.g. a meeting inside protected time).
- **Delivery time:** state when the brief is due under the merged profile. If that time
  has already passed, say so ("⚠ Later than Jane's standard of 17:00 the day before")
  and suggest a 3-line summary the partner can read now.
- **Length:** if the brief runs over the limit, cut in this order: talking points,
  then older interactions, then attendee detail for internal attendees. Never cut
  ⚠ flags, purpose or deal or key-date sections.
- Output as a Word-ready document or as an email draft to the EA, whichever the EA asks for.
- File name: follow the profile's naming convention.

## Guardrails
- Never send, accept, decline, book or pay for anything. Draft it, then the EA confirms and acts.
- Check every action against **Delegation limits**. If a limit says "EA must check",
  say clearly: "⚠ Needs <Partner>'s approval: <reason>."
- Use matter or deal codes rather than client or target names wherever the profile says to.
- Don't copy confidential matter content into outputs beyond what the task needs.

## Final step: Offer to save what you learned

If the EA gave an instruction during this task that differs from the merged
profile, and it looks like it will **repeat** (not a one-off):

- Ask: "Should I add this to <Partner>'s profile as a learned preference?"
- If yes, produce the exact line to paste under `## Learned preferences`:
  `- <YYYY-MM>: <preference in one sentence>`
- If you have write access to the file, add the line only after the EA confirms.
  Otherwise give the text to paste.
- Never edit Hard rules or Delegation limits this way. Those changes need partner sign-off
  (point the EA to the `exec-profile-manager` skill).

@@@EA-END

@@@EA-FILE path=skills/travel-planning/SKILL.md sha256=92c52a9cdc06216840dc80179559e2fb6c20577b4f04e1c80a056f0b74847f47
---
name: travel-planning
description: Plan travel options and itineraries for a partner or MD that respect their profile rules (class, airline, seat, layovers, hotel) and firm policy. Produces options and a booking request; does not book. Use when an EA asks to plan, arrange or organise a trip.
---

# Travel planning

## Step 1: Load the profile layers (always do this first)

Profile library: `<<PROFILE_LIBRARY_PATH>>` (e.g. SharePoint site "EA Team" → `EA-Profiles/`)

1. Identify the partner/MD this request is for. If it is unclear, ask: "Which partner is this for?"
2. Using the Microsoft 365 connector, read in this order:
   1. `EA-Profiles/_firm-standard.md`
   2. `EA-Profiles/practice/<practice>.md` (the practice is named in the partner file)
   3. `EA-Profiles/partners/<firstname-lastname>.md`
3. Merge them **item by item, not section by section**. A partner section adds to or
   changes the layers above it; it never wipes them out:
   - Match sections by heading, ignoring any text in brackets after it (e.g. "(overrides firm standard)").
   - A `Key: value` line (e.g. `Brief delivered: …`) replaces the same key from the layer above.
   - `Add: …` adds to the list from the layers above. `Skip: …` removes the named item.
     `Replace section:` (rare) is the only way to discard the layer above entirely.
   - Anything not mentioned is inherited unchanged.
4. **Hard rules** from all three layers stack. None can be overridden, even if the EA asks.
   If a request would break one, stop, say which rule and why, and offer an alternative.
   **Delegation limits:** "EA must check" items **stack** (every layer's list applies).
   "EA may" items can be widened by the partner only where they name the item
   (e.g. a higher travel limit), and never where a "must check" item says otherwise.
5. If a file can't be found or read, say so and carry on with the layers you have.
   Never invent preferences. **If there's no partner file, you won't know their practice:
   ask the EA which practice they're in** before loading the practice file, and suggest
   creating a profile with `exec-profile-manager`.
6. Before you start, show the EA a short summary: "Using: firm standard + M&A + Jane Smith profile (reviewed 2026-12)."
   If a profile's "Next review" date has passed, mention it.

## Step 2: Get the trip basics
From the request, the calendar or recent emails, establish: destination(s), dates, purpose,
meetings to attend (with addresses), and whether anyone else is travelling.
Ask **only** for what is missing, in one message.

## Step 3: Check against the rules
- Calendar: flag clashes, protected time and hard-rule conflicts (e.g. no early Monday meetings).
- Policy: class, budget, and approved booking channel from the firm standard.
- Partner overrides: airline, seat, layover limit, hotel distance.
- Delegation: if the cost or the timing needs approval, flag it ⚠.

## Step 4: Produce
1. **2–3 options** in a table: route, times, layovers, class, indicative cost, and how each
   fits the rules (✔ / ✖ with reason). Say clearly that prices are indicative and must be
   confirmed in the booking channel.
2. **Draft itinerary** for the preferred option: travel, hotel, meetings with addresses,
   travel time between them, local contacts.
3. **Booking request** text ready to paste into the firm's travel portal or TMC email.
   Loyalty numbers: write "see vault", never the number itself.
4. **Calendar holds** to create (draft only): flights, travel time, hotel check-in.

## Guardrails
- Never send, accept, decline, book or pay for anything. Draft it, then the EA confirms and acts.
- Check every action against **Delegation limits**. If a limit says "EA must check",
  say clearly: "⚠ Needs <Partner>'s approval: <reason>."
- Use matter or deal codes rather than client or target names wherever the profile says to.
- Don't copy confidential matter content into outputs beyond what the task needs.

## Final step: Offer to save what you learned

If the EA gave an instruction during this task that differs from the merged
profile, and it looks like it will **repeat** (not a one-off):

- Ask: "Should I add this to <Partner>'s profile as a learned preference?"
- If yes, produce the exact line to paste under `## Learned preferences`:
  `- <YYYY-MM>: <preference in one sentence>`
- If you have write access to the file, add the line only after the EA confirms.
  Otherwise give the text to paste.
- Never edit Hard rules or Delegation limits this way. Those changes need partner sign-off
  (point the EA to the `exec-profile-manager` skill).

@@@EA-END

@@@EA-FILE path=standard-tasks.json sha256=7c942c13cf2f101b86f82b30ba1362179a84d4e94b30e4ebd492bf24b94c7e56
{
  "version": "0.3.0",
  "note": "Source of truth for standard EA tasks. The skills implement them; the EA Desk dashboards are built from this file (scripts/build-dashboards.py).",
  "firm": {
    "hard": ["Never send, accept, book or pay without EA confirmation", "Matter codes, not client details, in invite titles", "No secrets in profiles (use the vault)", "Flagged conflict or sensitive client: escalate to the partner"],
    "brief": ["Purpose & outcome", "Attendees", "Last 3 interactions", "Open items by matter code", "Talking points", "Logistics", "Due 08:00 on the day · 1 page"],
    "must": ["Anything with clients", "Spend over the firm limit", "Weekend or evening events", "Anything mentioning a conflict"],
    "may": ["Accept internal meetings", "Book travel within policy"]
  },
  "practices": {
    "m-and-a": {"name": "M&A", "hard": ["Deal code names only in subjects", "Data room access: partner checks"], "brief": ["Add: Deal status", "Due 17:00 the day before"]},
    "litigation": {"name": "Litigation", "hard": ["Court deadlines are P1 and double-confirmed", "Never move a hearing-related meeting without approval"], "brief": ["Add: Key dates"]},
    "other": {"name": "Other / not set", "hard": [], "brief": []}
  },
  "tasks": [
    {"type": "prep", "name": "Meeting prep", "skill": "meeting-prep", "auto": "Each external meeting in the partner's calendar", "filter": "meetings",
     "steps": [["load","Load profile layers","Firm standard, practice and partner. Hard rules stack."],["pull","Find the meeting","Pull the invite: time, place, attendees, agenda.","calendar"],["ask","Ask only for gaps","What outcome does the partner want from this meeting?"],["pull","Gather context","Last 3 interactions, open items, linked documents. CRM not connected.","mail"],["claude","Draft the brief","Merged sections, order and length."],["check","Check flags","Hard rules, delegation limits, delivery time."],["push","Deliver","Copy into Outlook or Word, or push as a draft."],["pref","Save a preference","Only if it will repeat."]]},
    {"type": "triage", "name": "Inbox triage", "skill": "inbox-triage", "auto": "Once a day, created when the inbox is scanned", "filter": "tasks",
     "steps": [["load","Load profile layers","VIPs, P1–P3 rules, tone."],["pull","Pull the inbox","Since the last sweep.","mail"],["claude","Classify & draft replies","P1/P2/P3, decisions first, replies in the partner's voice."],["check","Check flags","Client emails sent by the partner only? Court dates double-confirmed?"],["push","Send summary & drafts","Summary to the partner; drafts stay in Outlook for review."],["pref","Save a preference","Only if it will repeat."]]},
    {"type": "travel", "name": "Travel planning", "skill": "travel-planning", "auto": "Emails about flights, hotels or itineraries", "filter": "travel",
     "steps": [["load","Load profile layers","Class, seat, layover, hotel, spend limit."],["pull","Trip basics","Meetings, dates and free time from the calendar.","calendar"],["ask","Ask only for gaps","Where are the meetings, and are the dates fixed?"],["check","Check policy & limits","Over-limit and client trips need the partner's approval."],["claude","Options & itinerary","3 options against the rules, plus booking request text."],["push","Approval & booking request","Approval to the partner, then the request to the travel desk. Nothing is booked here."],["pref","Save a preference","Only if it will repeat."]]},
    {"type": "pack", "name": "Board / meeting pack", "skill": "board-pack", "auto": "Emails about board, committee or meeting papers", "filter": "deadlines",
     "steps": [["load","Load profile layers","Template, cover note, naming."],["pull","Gather papers","From the SharePoint meeting folder.","files"],["claude","Build agenda & index","Cover note, agenda, papers index, minutes template."],["check","Quality check","Missing or out-of-date papers, restricted items."],["push","Chase list","Email draft to paper owners."],["pref","Save a preference","Only if it will repeat."]]},
    {"type": "profile", "name": "Partner profile setup", "skill": "exec-profile-manager", "auto": "When a partner has no profile loaded", "filter": "tasks",
     "steps": [["load","Load firm + practice","The defaults the partner may differ from.","files"],["ask","Interview: differences only","Where does the partner differ from the firm and practice defaults?"],["ask","Hard rules & delegation","Any hard rules or limits that differ? (pending partner sign-off)"],["claude","Write the profile file","partners/firstname-lastname.md"],["push","Save & get sign-off","Save to EA-Profiles; partner signs off."]]}
  ],
  "custom_template": [["load","Load profile layers","Check hard rules and limits first."],["do","{step}",""],["claude","Draft with Claude","Optional: any text this task needs."],["check","Check flags","Hard rules and EA-must-check items."],["push","Finish","Copy or push the result. Nothing is sent from here."]]
}

@@@EA-END

