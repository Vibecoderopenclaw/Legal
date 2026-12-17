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
