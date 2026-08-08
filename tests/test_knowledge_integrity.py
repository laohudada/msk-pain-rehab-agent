#!/usr/bin/env python3
"""知识库完整性测试 — 检查44个知识文件的存在性、结构一致性"""

import os, sys, yaml

KNOWLEDGE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "references", "knowledge")

REQUIRED_DIRS = [
    "gibbons-pelvis-sij",
    "netter-orthopaedic-clinical-exam",
    "kisner-therapeutic-exercise",
    "micheo-msk-quick-reference",
    "ombregt-orthopaedic-medicine",
    "series-slides",
    "_cross-refs",
]

REQUIRED_FILES = [
    "README.md",
    "clinical-decision-guide.md",
    "pain-assessment-tools.md",
    "disability-scales.md",
    "psychosocial-screening.md",
    "functional-assessment.md",
    "pain-chronification-prediction.md",
    "return-to-work-prediction.md",
    "red-flags-screening.md",
    "yellow-flags-screening.md",
    "pain-differential-diagnosis.md",
    "exercise-therapy-evidence.md",
    "manual-therapy-evidence.md",
    "pharmacological-management.md",
    "who-chronic-pain-guideline.md",
    "multidisciplinary-rehab.md",
    "injection-therapy.md",
    "biopsychosocial-model.md",
    "fear-avoidance-model.md",
    "icf-framework.md",
    "koa-progression-prediction.md",
    "physical-modalities-evidence.md",
    "psychological-intervention.md",
]

CROSS_REF_FILES = [
    "assessment-master-matrix.md",
    "intervention-evidence-matrix.md",
    "red-flags-comprehensive.md",
    "msk-pain-clinical-pathways.md",
]

CROSS_FILE_CONSISTENCY = [
    ("pain-chronification-prediction.md", ["Örebro", "STarT", "PICKUP"]),
    ("return-to-work-prediction.md", ["RTW", "FABQ", "工作"]),
    ("pharmacological-management.md", ["NSAID", "阿片", "阿米替林"]),
    ("red-flags-screening.md", ["马尾", "感染", "肿瘤"]),
    ("injection-therapy.md", ["超声引导", "注射", "神经阻滞"]),
]


def run_knowledge_tests():
    errors = []
    warnings = []

    # 1. Check required directories exist
    for d in REQUIRED_DIRS:
        path = os.path.join(KNOWLEDGE_DIR, d)
        if not os.path.isdir(path):
            errors.append(f"Missing directory: {d}")

    # 2. Check required files exist
    for f in REQUIRED_FILES:
        path = os.path.join(KNOWLEDGE_DIR, f)
        if not os.path.isfile(path):
            errors.append(f"Missing file: {f}")

    # 3. Check cross-reference files
    for f in CROSS_REF_FILES:
        path = os.path.join(KNOWLEDGE_DIR, "_cross-refs", f)
        if not os.path.isfile(path):
            warnings.append(f"Missing cross-ref file: {f}")

    # 4. Check content consistency
    for filename, required_terms in CROSS_FILE_CONSISTENCY:
        path = os.path.join(KNOWLEDGE_DIR, filename)
        if os.path.isfile(path):
            with open(path, 'r', encoding='utf-8') as fh:
                content = fh.read()
            for term in required_terms:
                if term not in content:
                    warnings.append(f"{filename}: missing expected term '{term}'")

    # 5. Check subdirectory README files
    for d in REQUIRED_DIRS:
        readme = os.path.join(KNOWLEDGE_DIR, d, "README.md")
        if not os.path.isfile(readme):
            warnings.append(f"{d}/: missing README.md")

    # 6. Count total knowledge files
    total_files = 0
    for root, dirs, files in os.walk(KNOWLEDGE_DIR):
        total_files += len([f for f in files if f.endswith('.md')])
    print(f"  Total knowledge files: {total_files}")

    # Report
    print(f"  Errors: {len(errors)}")
    print(f"  Warnings: {len(warnings)}")

    for e in errors:
        print(f"    ❌ {e}")
    for w in warnings:
        print(f"    ⚠️  {w}")

    return len(errors) == 0


if __name__ == "__main__":
    ok = run_knowledge_tests()
    print(f"\nKnowledge Integrity: {'PASS' if ok else 'FAIL'}")
