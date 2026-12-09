# December 2026 external scanner hardening

Scope: public marketing website. ImmuniWeb grade A and Internet.nl 66% as reported by owner on 2026-12-09; not a certification or a post-release result.

- Explicit restrictive CSP; move executable inline JS and inline styles to same-origin files in both languages; allow only the existing user-initiated GitHub evidence API connection. JSON-LD remains non-executable. Remove dynamic inline styles from chat and spatial demo.
- Preserve HSTS and existing navigation/clean URLs, add cross-origin isolation-related response controls (COOP/CORP, not COEP), and declare both canonical security.txt hostnames.
- CI checks verify CSP directives, no executable inline scripts or inline style attributes, and syntax of extracted scripts. Browser and external rescan remain necessary for independent evidence.
- IPv6 and DNSSEC require infrastructure/DNS work; Vercel currently does not support IPv6 hosting. WAF configuration is project-level; verify the target project and use free rules only. No DNS, mail or paid-plan changes in this release. No claim that a WAF scanner will detect a custom rule or that PCI DSS applies.
- CSP report-only without a collector is not an operational reporting system; enforced CSP is used instead. No external report collection or tracking is introduced.
