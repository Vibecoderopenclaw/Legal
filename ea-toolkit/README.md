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
