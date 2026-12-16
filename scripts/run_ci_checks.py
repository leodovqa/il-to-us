#!/usr/bin/env python3
"""
scripts/run_ci_checks.py

Unified Pre-Commit (`--fast`) & Full PR/CI Verification Runner for il-to-us (IMOH-powered).
"""

from __future__ import annotations

import argparse
import py_compile
import subprocess
import sys
import time
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(REPO_ROOT / "scripts"))


def compile_python_files(fast_staged_only: bool = False) -> bool:
    label = "Staged Python AST Compile" if fast_staged_only else "Full Python AST Compile"
    print(f"\n=== [il-to-us CI] {label} ===")
    if fast_staged_only:
        try:
            out = subprocess.check_output(
                ["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR"],
                cwd=REPO_ROOT,
                text=True,
                stderr=subprocess.DEVNULL,
            ).splitlines()
            py_files = [
                REPO_ROOT / f.strip()
                for f in out
                if f.strip().endswith(".py") and (REPO_ROOT / f.strip()).exists()
            ]
        except Exception:
            py_files = []
    else:
        py_files = [
            p for p in REPO_ROOT.rglob("*.py")
            if "venv" not in p.parts
            and ".venv" not in p.parts
            and "__pycache__" not in p.parts
            and ".git" not in p.parts
            and "data" not in p.parts
        ]

    for p in py_files:
        try:
            py_compile.compile(str(p), doraise=True)
        except Exception as exc:
            print(f"ERROR: [Compile Check] Syntax error in {p}: {exc}", file=sys.stderr)
            return False
    print(f"[Compile Check] PASSED: Compiled {len(py_files)} Python file(s) cleanly.")
    return True


def run_unit_tests() -> bool:
    tests_dir = REPO_ROOT / "tests"
    if not tests_dir.exists():
        print(f"\n=== [il-to-us CI] No tests/ directory yet (skipped) ===")
        return True
    test_files = list(tests_dir.glob("test_*.py"))
    if not test_files:
        print(f"\n=== [il-to-us CI] No tests/test_*.py files yet (skipped) ===")
        return True
    print(f"\n=== [il-to-us CI] Running Unit Tests ({len(test_files)} file(s)) ===")
    suite = unittest.defaultTestLoader.discover(str(tests_dir), pattern="test_*.py")
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    return result.wasSuccessful()


def main() -> int:
    parser = argparse.ArgumentParser(description=f"il-to-us Pre-Commit & CI Runner")
    parser.add_argument("--fast", action="store_true", help="Fast local pre-commit mode")
    args = parser.parse_args()

    t0 = time.perf_counter()
    import check_secrets
    import check_version

    print(f"=== [il-to-us CI] Rule 13: Hardcoded Secrets Scan ===")
    if check_secrets.main() != 0:
        return 1

    print(f"\n=== [il-to-us CI] Rule 9: Version & SemVer Bump Check ===")
    if check_version.main() != 0:
        return 1

    if not compile_python_files(fast_staged_only=args.fast):
        return 1

    if not args.fast:
        audit_script = REPO_ROOT / "scripts" / "audit_prelaunch.py"
        if audit_script.exists():
            print(f"\n=== [il-to-us CI] Pre-Launch Security & Liability Gate (7 Doors + 5 Traps) ===")
            res_sec = subprocess.run([sys.executable, str(audit_script), str(REPO_ROOT), "--mode", "ci"], cwd=REPO_ROOT)
            if res_sec.returncode != 0:
                return 1
        if not run_unit_tests():
            return 1

    elapsed = time.perf_counter() - t0
    print(f"\n[il-to-us CI] ALL CHECKS PASSED ({elapsed:.2f}s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
