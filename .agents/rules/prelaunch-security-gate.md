# Mandatory Pre-Launch Security & Liability Gate (`prelaunch-security-gate.md`)

**ALWAYS ENFORCED ACROSS ALL REPOSITORIES (`IMOH`, `CartVelo`, `il-to-us`, `InsuMinder`, `CapVelo`, and any future repo).**

## 1. 7-Door Security + 5 Traps + 5 Security Docs
Every repository powered by IMOH is continuously audited by `audit_prelaunch.py` (`--mode ci` on every CI/PR run, and `--mode launch` before any public release or deployment):

```powershell
# Continuous CI check (7 Doors + 5 Traps — blocks on any CRITICAL/HIGH finding)
python D:\IMOH\.agents\skills\prelaunch-security-gate\scripts\audit_prelaunch.py . --mode ci

# Full Pre-Launch Gate (7 Doors + 5 Traps + all 5 Security & Liability Docs required)
python D:\IMOH\.agents\skills\prelaunch-security-gate\scripts\audit_prelaunch.py . --mode launch
```

### The 7 Security Doors
1. **Door 1 — Secrets & Client Bundle Isolation**: Zero secrets in git/client bundles (`VITE_`/`NEXT_PUBLIC_`/`REACT_APP_` secret leaks), `.env` & `data/` in `.gitignore`.
2. **Door 2 — Auth, Sessions & RBAC**: Server-side session/role enforcement, TLS verification enabled (`verify=True`), no `alg: none` JWT bypasses.
3. **Door 3 — Database, RLS & IDOR**: Parameterized SQL only (no string-interpolated queries), Row-Level Security (RLS) on multi-tenant tables.
4. **Door 4 — Input Validation & Injection**: No unsafe `eval`/`exec`/`shell=True`/`yaml.load`/`pickle.loads` or raw `innerHTML` injection sinks.
5. **Door 5 — Billing, Webhooks & Rate Limiting**: Verified webhook signatures (`constructEvent`/HMAC) and rate limits on auth, AI, and payment endpoints.
6. **Door 6 — Supply Chain, Containers & AI/MCP Gate**: `skillspector-gate` enforced for all `SKILL.md`/MCPs; hardened Dockerfiles (no `curl | sh` or `chmod 777`).
7. **Door 7 — Security Headers, CORS & Log Hygiene**: Strict CORS origins (never `*` with credentials), `DEBUG=False` in production, no PII/stack-trace leaks.

### The 5 Pre-Launch Traps (Zero-Tolerance)
1. **Client-Side Only Auth** (UI-only hiding or `localStorage` role checks without server verification).
2. **Exposed Service-Role / Admin Keys** in frontend/browser bundles.
3. **Unthrottled AI / Payment Endpoints** (missing rate limits or spend caps).
4. **Permissive CORS + Unverified Webhooks** (wildcard origins with credentials or unauthenticated webhook handlers).
5. **Production Debug / Default Credentials** (`DEBUG=True`, `admin:admin`, `changeme`, `password123`).

### The 5 Required Security & Liability Docs (`--init-docs`)
Before any public launch (`--mode launch`), every repo must have:
1. `SECURITY.md` — Security Policy & Responsible Disclosure
2. `docs/security/PRIVACY_POLICY.md` (or `PRIVACY_POLICY.md`) — Privacy & Data Collection Policy
3. `docs/security/TERMS_OF_SERVICE.md` (or `TERMS_OF_SERVICE.md`) — Terms of Service & Liability Disclaimer
4. `docs/security/INCIDENT_RESPONSE.md` (or `INCIDENT_RESPONSE.md`) — Incident Response & Breach Runbook
5. `docs/security/DATA_HANDLING.md` (or `DATA_HANDLING.md`) — Data Retention, Subprocessors & AI Disclosure
