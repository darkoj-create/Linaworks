# AI / digital product release review — template
For each product record: purpose, intended users, intended/foreseeable misuse, EU market availability, client responsibilities, LinaWorks role, external model/provider and contract, data categories and transfers, risk classification, evidence and approval. The current public Ask Lina chatbot has prepared local responses, not an external LLM.

Before live AI integration:
- Determine AI Act provider/deployer roles and classification; check prohibited practices, applicable high-risk obligations and transparency requirements including Article 50 where applicable. Maintain AI literacy appropriate to the roles.
- Clearly disclose AI interaction when required. Provide instructions, limitations, human escalation and documented oversight; assess accuracy, privacy, security, discrimination and accessibility as relevant.
- GDPR legal basis and notices, data minimisation, vendor terms, transfer safeguards and DPIA screening. No personal data in prompts without documented authorisation. No automated significant decisions without a separate Article 22 assessment.
- Test prompt injection, retrieval/access isolation, leakage, tool permissions, validation, cost/rate limits, error handling and escalation. Document tests and residual risks.

Before distributing software:
- Check Cyber Resilience Act scope, exemptions, manufacturer/importer/distributor roles and dates. For in-scope products, assess vulnerability reporting, component inventory/SBOM, secure development, vulnerability handling, support period, documentation and conformity requirements. No CE or conformity claim before applicable requirements met.
- Identify applicable licensing/IP terms and client confidentiality. Evaluate accessibility and consumer protection obligations per use case.
- Link security findings, approvals and release version in private project passport. No client data or vulnerabilities in public trust center.

- Separate anonymisation from masking/pseudonymisation. Verify model inference geography, storage, logs, backups, subprocessors, training and retention terms. Agentforce native pattern/field masking is disabled for agents; verify pre-processing design and test leakage before release. Reference: https://help.salesforce.com/s/articleView?id=ai.agent_trust_data_masking.htm&language=en_US&type=5
