# Connectors

| System | Status | Used for | Notes |
|---|---|---|---|
| Microsoft 365 (Outlook, Calendar, OneDrive/SharePoint, Teams) | **Now** | Profiles, calendar, email context, documents | Admin enables it in Claude org settings; each user authorises with their M365 account |
| Salesforce | **Later** | Account history, opportunities, contact roles | Skills currently fall back to "ask EA / skip". When connected, update Step 4 of `meeting-prep` and similar steps |
| DMS (iManage / NetDocuments) | Optional | Matter documents | Check whether a connector is available; otherwise link from SharePoint |
| Travel management company | Not planned | — | Skills produce booking-request text instead |

## Designing for the future CRM
Every skill gets account or client context in one clearly labelled step
("Gather context"). When Salesforce arrives, change that step only, add
evals for it, and bump the version.

## Things to confirm with IT
1. Can the M365 connector **write** to SharePoint, or only read? (Skills handle both.)
2. Does the connector see shared mailboxes or delegated calendars? EAs usually work
   in the partner's mailbox through delegation, so test this early.
3. Data residency and retention policy for Claude in your org.
