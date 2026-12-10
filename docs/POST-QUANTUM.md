# Lina Shield — cryptographic assurance

## Public website evidence
The Trust verification workflow runs on pushes, pull requests, daily and on demand. The separate Post-quantum TLS verification job connects directly to both public hostnames on TCP 443. Go 1.24+ standard library verifies the certificate and hostname, uses TLS 1.3 only and offers a single key exchange group for each fresh session. It tests classical X25519 for compatibility and hybrid X25519MLKEM768 with no fallback or session resumption. Failures are visible, never converted into a passing result. See the [dated runs](https://github.com/darkoj-create/Linaworks/actions/workflows/trust-verification.yml). A failed connection may indicate a network or runner issue, not necessarily absence of PQ support.

This is a point-in-time check from one runner, not continuous or global assurance. It does not test the underlying origin, certificate signature algorithm, application-level encryption, data at rest or any client environment. It does not imply FIPS 140 validation, military certification or quantum-proof security. Cipher suites and key exchange are different properties.

## Client project requirements
Inventory cryptographic use and data longevity; prioritise sensitive long-lived data. Use well-maintained platform implementations, authenticated encryption such as AES-256-GCM when appropriate, managed and rotatable keys, least privilege and MFA. Assess supported hybrid key exchange on each applicable connection; verify real negotiations and interoperability before enabling mandatory PQ modes. Never design proprietary cryptographic algorithms. Document exceptions, migration dependencies and signed evidence in the project Security & Data Passport.

Reference: [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final).

## Public badge
The first-party /api/lina-shield endpoint reads the latest eligible main-branch workflow and its named TLS job from the public GitHub API. It does not forward visitor metadata or use credentials. The badge defaults to unavailable; a successful job expires after 36 hours. Failed, pending, missing and stale evidence are not labelled verified. The endpoint caches for five minutes and uses normal platform function allowances; upstream limits or errors show unavailable. The UI refreshes every five minutes and when a tab becomes visible. This is periodic evidence, not live monitoring or third-party certification.
