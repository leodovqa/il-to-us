# Incident Response & Breach Runbook — IL-to-US Relocation Hub

> Last updated: 2026-11-28

## 1. Severity Classification
- **SEV-1 (Critical)**: Exposed production secret/API key, active unauthorized access, or data exfiltration.
- **SEV-2 (High)**: Authentication bypass, unpatched high-severity dependency, or service outage.
- **SEV-3 (Medium/Low)**: Non-exploited vulnerability or configuration warning.

## 2. Immediate Containment (First 15 Minutes)
1. **Revoke & Rotate**: Immediately revoke any exposed API keys, OAuth tokens, webhook secrets, or database credentials.
2. **Isolate**: Stop affected containers/services or restrict ingress via reverse proxy.
3. **Preserve Logs**: Snapshot container and proxy logs before restarting services.

## 3. Eradication, Recovery & Post-Mortem
1. Patch the root cause on a dedicated branch and verify via `python scripts/run_ci_checks.py` and `audit_prelaunch.py --mode launch`.
2. Purge leaked secrets from Git history if committed.
3. Document root cause, blast radius, and preventive controls in `MEMORY.md`.
