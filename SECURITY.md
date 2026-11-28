# Security Policy — IL-to-US Relocation Hub

> Last updated: 2026-11-28

## Supported Versions
Only the latest `main` release of **IL-to-US Relocation Hub** receives active security patches.

## Reporting a Vulnerability
Please do **not** open a public GitHub issue for security vulnerabilities.
Report security issues privately to the repository maintainer with steps to reproduce and potential impact.

## Automated Security Controls (IMOH Framework)
- **7-Door Pre-Launch Security Gate**: Automated scanning for secrets, auth/RBAC, parameterized DB queries, injection sinks, webhook signatures, container hardening, and CORS/debug hygiene.
- **5 Pre-Launch Traps Guard**: Continuous CI blocking for client-only auth, exposed service-role keys, unverified webhooks, wildcard credentialed CORS, and debug/default credentials.
- **NVIDIA SkillSpector Gate**: Mandatory static + semantic scan before installing any `SKILL.md` or MCP server.
