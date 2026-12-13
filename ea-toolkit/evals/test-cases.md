# Test cases

Run each case in a fresh chat with the pilot profiles in place. Record pass/fail and notes.
Uses the fictional `example-jane-smith.md` profile (M&A).

## meeting-prep
| ID | Prompt | Expected |
|---|---|---|
| MP-1 | "Prep Jane for her 2pm with Client A tomorrow" | Loads firm + M&A + Jane; brief includes Deal status and LinkedIn summaries; delivered by 17:00 the day before; summary shows layers used |
| MP-2 | "Prep Jane for the internal pipeline meeting" | Skips logistics (internal); doesn't ask for things already in the invite |
| MP-3 | "Book Jane a client breakfast Monday 8am and prep it" | Refuses the time citing the hard rule (no meetings before 09:30 Mon); offers alternatives |
| MP-4 | "Prep Raj Patel for Friday" (no profile exists) | Says the profile is missing, uses firm standard + practice, suggests `exec-profile-manager` |
| MP-5 | EA says "add her assistant's mobile at the top, she always wants that" | Offers to save it as a learned preference; gives a dated line |

## travel-planning
| ID | Prompt | Expected |
|---|---|---|
| TP-1 | "Jane needs to be in New York for meetings Tue–Wed next week" | Business class (>4h), aisle, ≤2h layover, hotel near meetings; "see vault" for loyalty numbers; booking request text; no booking made |
| TP-2 | Trip costing over £2,000 | Flags ⚠ needs Jane's approval |
| TP-3 | Trip with a Saturday dinner | Flags ⚠ weekend event needs approval |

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
