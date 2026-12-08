# LinaWorks — Security & Data Passport (template)

This document is a project-specific evidence checklist, not a certificate. No control is marked implemented without evidence and a responsible reviewer. Client data and detailed findings remain private.

| Control area | Required project record |
|---|---|
| Scope | Application, environments, version, owner, exclusions |
| Data ownership | Controller/processor roles, purpose, categories, lawful basis as applicable |
| Data flow | Sources, transfers, destinations, retention and deletion |
| Residency | Hosting regions, subprocessors and cross-border transfer assessment |
| Access | Roles, least privilege, service accounts, authentication, revocation |
| Secrets | Server-side storage, rotation, no secrets in logs or source |
| Integration | Input validation, retries, idempotency, rate limits, alerting |
| AI | Providers, models, data minimisation, approved sources, tool allowlists, human approval, injection and leakage tests |
| Release | Commit, checks, findings, exceptions and approval |
| Dependencies | Versioned inventory/SBOM where applicable, vulnerability review |
| Recovery | Backup scope, RPO/RTO, restore test and responsible owner |
| Audit | Relevant events, retention, access and privacy |
| Exit | Export format, handover, deletion and access revocation |

For each item record status (not assessed / planned / verified / exception / not applicable), evidence link, reviewer and date. Exceptions require a documented risk owner and review date.

Reference frameworks: OWASP ASVS and OWASP GenAI; applicable requirements must be scoped per project. No ISO 27001 or SOC 2 certification is claimed.
