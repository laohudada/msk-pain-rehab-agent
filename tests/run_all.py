#!/usr/bin/env python3
"""MSK疼痛康复智能体 V2 — 测试入口"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from test_knowledge_integrity import run_knowledge_tests
from test_cases_integrity import run_case_tests

if __name__ == "__main__":
    print("=" * 60)
    print("MSK Pain Rehab Agent V2 — Test Suite")
    print("=" * 60)
    kb_pass = run_knowledge_tests()
    case_pass = run_case_tests()
    print(f"\nResults: Knowledge={kb_pass}, Cases={case_pass}")
    if kb_pass and case_pass:
        print("✅ All tests passed")
        sys.exit(0)
    else:
        print("❌ Some tests failed — review above")
        sys.exit(1)
