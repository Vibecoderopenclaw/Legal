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
