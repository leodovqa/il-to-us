#!/usr/bin/env python3
"""
scripts/check_version.py — Thin IMOH-delegating wrapper for IL-to-US.
Uses D:\\IMOH\\scripts\\check_version.py as the single source of truth when available locally,
with minimal self-contained validation for GitHub Actions CI runners.
"""
import json, os, re, subprocess, sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
import os
IMOH_CANDIDATES = [Path(p) for p in (os.environ.get("IMOH_ROOT", ""), r"E:\Leo\imoh", r"D:\IMOH", r"D:\imoh") if p]
for _cand in IMOH_CANDIDATES:
    IMOH_VER = _cand / "scripts" / "check_version.py"
    if IMOH_VER.exists():
        raise SystemExit(subprocess.run([sys.executable, str(IMOH_VER), "--repo", str(REPO_ROOT)]).returncode)

v = json.loads((REPO_ROOT / "version.json").read_text(encoding="utf-8"))
pkg = json.loads((REPO_ROOT / "package.json").read_text(encoding="utf-8"))
ver, code = v.get("version", ""), v.get("versionCode", 0)
assert re.match(r"^\d+\.\d+\.\d+$", ver) and ver in v.get("versionHistory", []) and isinstance(code, int) and code >= 1
assert pkg.get("version") == ver, f"package.json ({pkg.get('version')}) != version.json ({ver})"
print(f"[Version Check] PASSED: il-to-us at v{ver} (versionCode {code}).")
