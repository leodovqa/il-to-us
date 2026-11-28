# Mandatory Pre-Install Skill & MCP Security Gate (`skillspector-gate.md`)

**ALWAYS ENFORCED ACROSS ALL REPOSITORIES (`IMOH`, `CartVelo`, `il-to-us`, `InsuMinder`, `CapVelo`, and any future repo).**

## 1. Hard Gate Before Adding Any Skill or MCP Server
Whenever the user or an agent proposes adding, installing, importing, or enabling **any** new `SKILL.md` package (e.g. via `find-skills`, GitHub URL, ClawHub, local copy, or manual creation from external sources) or **any** new MCP server / MCP registry entry in **any** repository or global agent config:

1. **MUST Scan First**: Run NVIDIA `skillspector` **before** installing, copying into `.agents/skills/` or `.claude/skills/`, or registering in `mcp_config.json` / `.mcp.json`:
   ```powershell
   python D:\IMOH\.agents\skills\skillspector-gate\scripts\scan_skill.py "<path-or-github-url>"
   ```
   - For MCP registries/payloads, pass `--mcp-registry`.
   - For deep semantic verification via IMOH OmniRoute (`:20128`) or Ollama (`:11434`), pass `--llm`.
2. **Block on Critical / High / Fail Verdict**:
   - **DO NOT INSTALL** if `skillspector` reports `Do Not Install`, `CRITICAL`, `HIGH` risk findings, prompt-injection payloads, credential exfiltration, or `curl | bash` / unvetted shell execution.
   - If `Caution` / `MEDIUM` or `LOW` findings appear, show the exact findings and risk score to the user and **ask for explicit approval** before installing.
3. **Zero-Bypass Rule**: Never skip `skillspector` for "trusted" or "popular" community skills; every new external skill or MCP server must pass the scan first.
