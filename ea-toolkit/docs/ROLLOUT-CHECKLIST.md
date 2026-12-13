# Rollout checklist (work environment)

## Before you start
- [ ] Claude admin confirms: custom skills allowed (user upload or org provisioning)
- [ ] Microsoft 365 connector enabled for the org
- [ ] Test: can the connector read the **partner's** calendar/mailbox through EA delegation?
- [ ] SharePoint site/library for EA-Profiles created with restricted access
- [ ] Information security / risk sign-off (send them `GOVERNANCE.md`)

## Set-up
- [ ] Replace every `<<placeholder>>` (search for `<<`)
- [ ] Set `<<PROFILE_LIBRARY_PATH>>` in every `skills/*/SKILL.md`
- [ ] Write `_firm-standard.md` with EA Ops
- [ ] Write practice files that are needed (delete any that are not)
- [ ] Delete `partners/example-jane-smith.md`
- [ ] Onboard 2–3 pilot partners via `exec-profile-manager`
- [ ] Package and upload skills (`scripts/package-skills.sh`)

## Test
- [ ] Run every case in `evals/` and record pass/fail
- [ ] Check the hard-rule refusal works (eval MP-3)
- [ ] Check the missing-profile fallback works (eval MP-4)

## Pilot
- [ ] Pilot EAs briefed (15 min)
- [ ] Weekly feedback slot booked
- [ ] Baseline time per task recorded before the pilot
