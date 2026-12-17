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
