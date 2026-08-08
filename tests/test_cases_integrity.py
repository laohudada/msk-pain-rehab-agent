#!/usr/bin/env python3
"""案例库完整性测试 — 检查20个案例的结构、YAML、病种覆盖"""

import os, yaml, sys

CASES_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "examples", "cases")

REQUIRED_CASE_COUNT = 18  # minimum
REQUIRED_CONDITIONS = ["CLBP", "NP", "KOA", "SP", "FM", "MPS"]
EXPANDED_CONDITIONS = ["HIP", "ANKLE"]

REQUIRED_YAML_FIELDS = ["id", "type", "age", "sex", "diagnosis", "pain_vas", "duration_weeks", "red_flags", "risk_level", "interventions"]


def parse_frontmatter(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        if not content.startswith('---'):
            return None
        end = content.index('---', 3)
        fm = content[3:end].strip()
        return yaml.safe_load(fm)
    except:
        return None


def run_case_tests():
    errors = []
    warnings = []

    case_files = [f for f in os.listdir(CASES_DIR) if f.endswith('.md')]
    print(f"  Case files found: {len(case_files)}")

    # 1. Minimum case count
    if len(case_files) < REQUIRED_CASE_COUNT:
        errors.append(f"Only {len(case_files)} cases (minimum {REQUIRED_CASE_COUNT})")
    else:
        print(f"  ✅ Case count: {len(case_files)} >= {REQUIRED_CASE_COUNT}")

    # 2. Condition coverage
    covered = set()
    for f in case_files:
        prefix = f.split('-')[0]
        covered.add(prefix)
    for cond in REQUIRED_CONDITIONS:
        if cond not in covered:
            warnings.append(f"Missing condition coverage: {cond}")
    for cond in EXPANDED_CONDITIONS:
        if cond not in covered:
            warnings.append(f"Missing expanded coverage: {cond}")
    print(f"  Conditions covered: {sorted(covered)}")

    # 3. YAML frontmatter check
    fm_ok = 0
    fm_fail = 0
    for f in sorted(case_files):
        fm = parse_frontmatter(os.path.join(CASES_DIR, f))
        if not fm:
            errors.append(f"{f}: missing YAML frontmatter")
            fm_fail += 1
            continue
        for field in REQUIRED_YAML_FIELDS:
            if field not in fm:
                warnings.append(f"{f}: missing field '{field}'")
        fm_ok += 1
    print(f"  YAML frontmatter: {fm_ok} OK, {fm_fail} FAIL")

    # 4. Risk level distribution
    risk_counts = {"🟢": 0, "🟡": 0, "🔴": 0, "🔴🔴": 0}
    for f in sorted(case_files):
        fm = parse_frontmatter(os.path.join(CASES_DIR, f))
        if fm and "risk_level" in fm:
            rl = fm["risk_level"]
            risk_counts[rl] = risk_counts.get(rl, 0) + 1
    print(f"  Risk distribution: {risk_counts}")

    # 5. Check for duplicates
    ids = []
    for f in sorted(case_files):
        fm = parse_frontmatter(os.path.join(CASES_DIR, f))
        if fm and "id" in fm:
            if fm["id"] in ids:
                errors.append(f"Duplicate case ID: {fm['id']}")
            ids.append(fm["id"])

    print(f"  Errors: {len(errors)}")
    for e in errors:
        print(f"    ❌ {e}")
    for w in warnings:
        print(f"    ⚠️  {w}")

    return len(errors) == 0


if __name__ == "__main__":
    ok = run_case_tests()
    print(f"\nCase Integrity: {'PASS' if ok else 'FAIL'}")
