# EA Desk dashboard: setup in the work environment

`index.html` is a Claude artifact (a web page hosted on claude.ai). Out of the box
it runs on **fictional sample data**: two partners (Jane Smith, M&A; Raj Patel,
Litigation), their day, emails and standard tasks.

## What the EA does on it
1. Choose the partner they support (top right).
2. See that partner's day on the timeline: meetings, P1 emails, travel and
   deadlines. Filter with the pills.
3. Check today's overview: P1 emails, approvals waiting, tasks done, rules met.
4. Open a task (the active task card, a timeline pin, an email, or the Tasks view)
   and follow its steps, the same steps as the matching skill:
   - **Load**: merged profile (firm → practice → partner), hard rules, limits
   - **Pull**: from Outlook, Calendar or SharePoint
   - **Ask**: only the missing facts
   - **Claude**: drafts the brief, triage summary, travel options, pack or profile
   - **Check**: hard rules and the "EA must check" items
   - **Push**: copy into Outlook, or push to Outlook drafts if a write tool is set
   - **Learn**: copies a dated line for the partner's Learned preferences
5. Progress is saved to the artifact's shared store, so the backup EA sees the same steps.

## Switching from sample data to live Microsoft 365 (Claude does this at work)

Ask Claude in your work environment:

> Open the EA Desk artifact (or publish `ea-toolkit/dashboard/index.html` as a new
> artifact). Look at my Microsoft 365 connector's tools. In the `M365` settings at
> the top of the page's script, set the server display name and, for `mail`,
> `calendar`, `files` and (optionally) `draft`, the exact tool name and the input
> that reads the **partner's** mailbox/calendar (delegated), then declare those
> tools in the page's `mcp` capability alongside `db` and `sample`. Don't guess
> tool arguments: use the tool's schema. Test one pull for each and show me.

Notes for Claude:
- The page already handles each connector error code with its own message
  (reconnect, not connected, not allowed, unavailable, tool error).
- `parseEmails()` maps common mail shapes (`value[]`, `messages[]`, `from.emailAddress.name`,
  `subject`, `receivedDateTime`). Adjust it to the real payload.
- Pulled data for a step is summarised by Claude (`sample`) for that task.
- **Partner data is still sample data**: profiles, events and tasks are built into
  the page. Phase 2: read the profiles from SharePoint `EA-Profiles/` (files tool),
  build events from the calendar pull, and build tasks from the standard task rules.
- Push never sends. "Push to Outlook drafts" appears only if a `draft` tool is set.
  The EA reviews and sends from Outlook.

## Data and access
- Shared progress (`db`): step ticks and text per task are readable and editable by
  people the artifact is shared with. Share it with the EA team only.
- Don't paste secrets into steps. Matter codes rather than client names where the
  practice requires it.
