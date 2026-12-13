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
3. Merge them. For each section, the **more specific** layer wins
   (partner > practice > firm). A section missing from a layer means "use the layer above".
4. **Hard rules** from all three layers stack. None can be overridden, even if the EA asks.
   If a request would break one, stop, say which rule and why, and offer an alternative.
5. If a file can't be found or read, say so and carry on with the layers you have.
   Never invent preferences.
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
