# Records of processing activities — working template
Keep a completed copy privately. No real contacts, incident details or customer records in GitHub.

Controller record (Art. 30(1)): legal identity/contact; joint controller, representative and DPO if applicable; purpose; categories of data subjects/data; recipients including third countries; transfers and safeguards; envisaged erasure deadlines where possible; general technical/organisational security measures.
Processor record (Art. 30(2)): processor and each controller contact; relevant representative/DPO; categories of processing for each controller; transfers/safeguards; general security measures.

## Initial website inventory (verify operational facts)
| Activity | Subjects / data | Purpose and proposed basis | Recipient / transfer | Retention and controls |
|---|---|---|---|---|
| Web delivery/security | Visitors; IP/request metadata, logs | Availability/security, Art. 6(1)(f) | Vercel; verify plan, roles, regions and mechanism | Verify provider logs and retention; HTTPS/header checks |
| Inquiries | Prospects/representatives; names, email, message | Response/negotiation, Art. 6(1)(b) or (f); legal record duties (c) where applicable | Actual mail service; verify contract/transfers | Review when no longer needed; adopt documented schedule; restricted mailbox |
| Chat handoff | Visitor; optional description | User-requested local function | Browser only unless visitor sends email | Session storage, discard after 30 minutes on read, remove on contact load/reset |
| Trust evidence | Visitor; request metadata | User-requested verification transparency, Art. 6(1)(f) | GitHub API on explicit user action; provider role/transfer assessment | Verify provider terms; no message text transmitted |
| Client processing | Client-specific | Documented instructions, controller's basis | Complete separately per client, authorised subprocessors | Contract-defined retention/access/export/deletion |

For every activity: record owner, legal basis analysis (legitimate interest balancing where used), notice version, actual recipients, transfers, retention schedule and evidence, security controls, approval date and review date. Record Art. 14 information where personal data comes from sources other than the person; evaluate exceptions.

Suggested retention decision for approval, not current verified policy: review unsuccessful inquiries at 12 months and delete if no active purpose, legal requirement or documented legal claim. Confirm statutory accounting/document retention with accountant. Confirm provider log retention separately; do not conflate backup retention with live deletion.
