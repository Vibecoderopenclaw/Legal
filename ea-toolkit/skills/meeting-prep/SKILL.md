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
