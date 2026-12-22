# IL to US (`il-to-us`) — Architecture Map (`ARCHITECTURE_MAP.md`)

```text
il-to-us/
├── GEMINI.md                     # Core Operating Contract (IMOH-powered)
├── CLAUDE.md                     # Claude Code entrypoint
├── AGENTS.md                     # Universal agent entrypoint
├── MEMORY.md                     # Persistent project memory & roadmap
├── ARCHITECTURE_MAP.md           # Directory map (this file)
├── version.json                  # Canonical SemVer & versionCode
├── .gitignore                    # Protects .env, data/, DBs, caches
├── .github/workflows/ci.yml      # GitHub Actions CI (Secrets, SemVer, Compile, Tests)
├── .agents/rules/                # IMOH + repo-specific rules
├── client/                       # React 19 + Vite + Tailwind v4 RTL frontend
│   ├── public/data/              # Exported static JSON bundles (7 files)
│   └── src/
│       ├── api/client.js         # API-first client with static JSON fallback
│       ├── components/Layout.jsx # Responsive RTL sidebar & theme toggle
│       ├── pages/                # Overview, Locations, NicheDb, Visas, Diabetes, Stories, Practical
│       └── utils/tax2026.js      # Shared 2026/2027 IRS/state/local tax, USD/ILS & 7-goal fit score
├── server/                       # Express + node:sqlite backend
│   ├── index.js                  # REST API & static SPA server
│   └── db/
│       ├── schema.sql            # SQLite schema
│       ├── init.js               # Verified 2026/2027 seed & scoring
│       └── export-static.js      # Force-reseed & static JSON bundle exporter
├── tests/
│   ├── TEST_PLAN.md              # Relocation Hub verification & QA plan
│   └── test_data_integrity.py    # Data consistency, tax math & static bundle tests
└── scripts/
    ├── check_secrets.py          # Rule 13 hardcoded secret scanner
    ├── check_version.py          # Rule 9 SemVer bump check
    └── run_ci_checks.py          # Unified pre-commit (--fast) & CI runner
```
