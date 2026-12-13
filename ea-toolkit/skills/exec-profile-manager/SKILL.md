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

### D. Quarterly health check
For each profile the EA asks about (or all of them in `partners/`):
- Overdue "Next review" date
- Sections that just repeat the firm standard (suggest deleting them)
- Anything that looks like a secret (passport, card or loyalty numbers) → flag for removal
- Contradictions between Hard rules and other sections

## Rules
- Profiles hold **differences only**. Keep them short.
- No secrets in profiles. Write "see vault".
- Never invent preferences. Ask, or leave the section out.
- If you can't write to SharePoint, output the full text for the EA to paste.
