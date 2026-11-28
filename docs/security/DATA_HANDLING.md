# Data Retention, Subprocessors & AI Disclosure — IL-to-US Relocation Hub

> Last updated: 2026-11-28

## 1. Data Classification & Retention
- **Secrets & Tokens**: Stored only in `.env` or gitignored `data/`; never committed to Git.
- **Operational Logs**: Retained locally for debugging and rotated/purged periodically.
- **User/App Data**: Retained only as long as needed for active operation or as requested by the owner.

## 2. AI Routing & Subprocessors
- Local models (e.g., Ollama) process prompts entirely on-host without external egress.
- Cloud LLM providers (when routed via OmniRoute) receive only the compressed/redacted prompt payload required to fulfill the request.

## 3. Pre-Launch Verification
Verify compliance before any public release with:
```powershell
python D:\IMOH\.agents\skills\prelaunch-security-gate\scripts\audit_prelaunch.py . --mode launch
```
