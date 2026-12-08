# LinaWorks release security requirements

## Current website

The public site is static HTML, CSS and JavaScript. Public automated tests cover source syntax, selected security configuration, secret scanning and selected production routes. They are not a penetration test.

## Release gate

Before merging a release, review the pull request and require successful Source integrity and Secret scanning results. Production checks run after deployment, and are not a pre-release control.

To enforce this automatically, configure the GitHub main branch ruleset to require a pull request and the Source integrity / Secret scanning status checks, and restrict bypasses. If supported by the Vercel plan, require appropriate deployment checks before assigning production domains. Until configured and independently verified, this is a documented procedure, not an enforced platform gate.

## Dependencies and inventory

Maintain a versioned inventory of first-party and third-party components, including external scripts, fonts and remote services. Do not equate no npm manifest with no dependencies. If package manifests are introduced, require lockfiles and an applicable vulnerability scan before release. Review third-party integrity, licensing, data processing and version pinning.

## Client systems

Require evidence appropriate to each project's risk. Test authorisation, access revocation, input handling, recovery, logging, external integration failure, and AI tool permissions where applicable. Independent testing and certification require separate scope and evidence.
