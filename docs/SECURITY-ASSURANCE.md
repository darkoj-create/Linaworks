# LinaWorks Security Assurance Program

## Scope and responsibility
Apply this programme to every LinaWorks delivery, scaled to the specific product, data, environment and contract. The website checks demonstrate website controls only. Use OWASP ASVS for application verification and ISO/IEC 27001 principles for risk management; neither this programme nor the automated scans constitute certification or an independent penetration test.

## Delivery lifecycle
1. Define scope, asset inventory, data flows, accountable owner, authorised environments, requirements and risk register. Review supplier terms, data processing and access before using real data.
2. Develop with least privilege, approved dependencies, reviewed changes, separation of environments and synthetic test data. Review secrets, authentication, authorization, input/output handling and error paths.
3. Before release, review the existing CI results (source, secret scanning, CodeQL), dependency advisories, static analysis (Semgrep), configuration/dependency scanning (Trivy) and local dynamic baseline (ZAP). A scan failure or unavailable scanner is not a pass. Triage findings and block critical/high exploitable issues until fixed or explicitly accepted by the responsible risk owner with expiry. Assess whether project-specific ASVS checks, manual authorization tests, or an independent pentest are required.
4. Active dynamic testing is limited to an explicitly authorised isolated test environment containing no live client data or credentials. Never test a third-party system or production application without written scope and permission. Define stop conditions, rate limits, test window, excluded routes, and escalation before testing.
5. Produce a project security report and data passport (docs/SECURITY-DATA-PASSPORT.md). Record version, scope, tool versions, date, findings, risk, remediation, retest, exceptions, residual risk and approval. Store actual customer reports and findings in access-controlled project storage, not this public repository.
6. Handover documentation, access revocation, maintenance, incident contacts, backup/restore responsibilities and acceptance criteria. Review risk and findings after material changes and incidents.

## Controls and records
- Risk register: risk ID, asset, threat, impact, likelihood, rating, controls, accountable owner, treatment, due date, evidence, status, residual risk and review date.
- Access review: least privilege, MFA where supported, service identity, separation, periodic review and revocation.
- Incident procedure: contain, preserve evidence privately, assess scope and legal/contractual notice duties, remediate, recover and document lessons.
- Recovery: agree RPO/RTO, backup scope, retention and restore test; do not claim tested recovery without evidence.
- Supplier review: subprocessors, processing terms, location, access, retention, support and exit.
- ASVS: select applicable requirements and record requirement identifier, version, result, reviewer and evidence. No blanket compliance claim.
- Exceptions: written approval by risk owner, compensating controls, expiration and retest.
- Release evidence: machine-readable scan summaries and existing CI logs; confidential details reviewed privately.

## Review and cost
Review programme annually and after major changes. Open-source tools and public-repository CI are used subject to applicable free limits; independent assurance and paid services need separate approval.
