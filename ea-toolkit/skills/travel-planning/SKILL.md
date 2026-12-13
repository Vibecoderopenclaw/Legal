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
