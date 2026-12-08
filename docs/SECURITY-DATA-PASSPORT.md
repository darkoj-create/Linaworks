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

## Detailed evidence requirements
- **Data minimisation:** Only the fields needed for the task enter a report, integration or AI prompt. Use synthetic data for testing wherever possible. Evidence: Field allowlist, data-flow diagram, sample payload review.
- **Masking & pseudonymisation:** Replace identifiers with placeholders or scoped tokens before external processing; keep any re-identification mapping separate and access-controlled. Masking does not automatically anonymise data. Evidence: Redaction tests for structured fields and free text, leakage tests.
- **Anonymisation:** Aggregate or transform datasets and assess whether individuals can still reasonably be identified, including by combining other data. Pseudonymised records remain personal data. Evidence: Re-identification risk assessment and approved release dataset.
- **Retention & deletion:** Set retention by data type and purpose: operational records, prompts, outputs, logs and backups. Test deletion, expiry and backup lifecycle; document legal holds and exceptions. Evidence: Retention schedule, deletion evidence, backup policy.
- **EU/EEA data residency:** Prefer EU/EEA regions when supported and required. Verify primary storage, inference, logs, backups, support access and subprocessors separately. If data leave the EEA, assess lawful transfer mechanisms and safeguards. Evidence: Region settings, vendor terms, transfer assessment; no blanket EU-only promise.
- **Access & isolation:** Least privilege, role-based access, MFA where supported, service identities, revocation and separation of environments and tenants. In BI, enforce row-level security where needed; in Salesforce test sharing, CRUD and field permissions. Evidence: Access matrix, negative permission tests, access review.
- **Encryption & secrets:** Use TLS in transit, verify encryption at rest and key management in the chosen services. Keep API keys server-side, rotate and revoke them, exclude secrets from logs and repositories. Evidence: TLS and storage settings, secret scan, rotation procedure.
- **AI guardrails & data retention:** Approved sources, constrained tool actions, validation, human approval for consequential actions, injection and leakage tests. Check model-provider training, logging and retention terms. Zero data retention at a model provider is not zero retention across the application. Evidence: Provider terms, evaluation set, action allowlist and escalation tests.
- **Audit & secure delivery:** Document relevant events without unnecessary personal data, review dependencies and changes, test error paths, scan for secrets and assign release approval. Agree backup, restore tests and incident responsibilities. Evidence: Release record, findings, restore evidence, incident runbook.
- **Compliance & handover:** Determine controller/processor roles, DPA under GDPR Article 28 where applicable, subprocessors, records, DPIA screening, rights and incident procedures. Review AI Act, CRA, NIS2/DORA and sector requirements only where in scope. Evidence: Project-specific data passport, signed agreements and approved exceptions.

Agentforce: native pattern/field LLM masking is disabled for agents according to Salesforce documentation. Document and test any required pre-processing controls. Verify zero-retention scope independently of Salesforce and application logs. Reference: https://help.salesforce.com/s/articleView?id=ai.agent_trust_data_masking.htm&language=en_US&type=5
