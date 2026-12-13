# Governance

## Who owns what
| Item | Owner | Who can change it | Approval |
|---|---|---|---|
| Skills (logic) | <<EA Ops lead / IT>> | Owner only | Tested against evals before release |
| `_firm-standard.md` | EA Ops lead | Owner only | EA Ops lead |
| `practice/*.md` | Practice EA lead | Practice EA lead | Practice lead partner (hard rules) |
| `partners/*.md` | Partner's EA | EA | Partner signs off Hard rules and Delegation limits |
| Learned preferences | Skills propose, EA approves | EA | Reviewed monthly |

## Versioning
- Skills: semantic version in `.claude-plugin/plugin.json`, with a CHANGELOG entry for every release.
- Profiles: "Last reviewed" and "Next review" in the header; SharePoint version history keeps older versions.

## Security & confidentiality
- EA-Profiles library: access for the EA team and EA Ops only. Partners get read access to their own file if wanted.
- No secrets in profiles (passport, card or loyalty numbers). Use the firm vault.
- Use matter or deal codes rather than client or target names wherever the practice requires it.
- Connectors: least privilege. Read-only where possible.
- Skills never send, book, accept or pay. A person confirms every outward action.

## Review cadence
- Monthly: each EA reviews learned preferences (`exec-profile-manager` mode C).
- Quarterly: profile health check (mode D) and partner sign-off.
- Per release: run evals; announce changes to EAs.
