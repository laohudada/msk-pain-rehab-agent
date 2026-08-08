#!/usr/bin/env python3
"""
肌骨疼痛康复智能体 V2 — 知识库构建脚本
遍历 references/knowledge/ 生成知识清单和统计报告
"""

import os, json, hashlib
from datetime import datetime

KNOWLEDGE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "references", "knowledge")

def build_manifest():
    manifest = {
        "build_time": datetime.now().isoformat(),
        "total_files": 0,
        "total_size_bytes": 0,
        "files": [],
        "directories": [],
        "sha256": "",
    }

    file_list = []
    for root, dirs, files in os.walk(KNOWLEDGE_DIR):
        rel_root = os.path.relpath(root, KNOWLEDGE_DIR)
        if rel_root != ".":
            manifest["directories"].append(rel_root)
        for f in sorted(files):
            if f.endswith('.md'):
                fp = os.path.join(root, f)
                size = os.path.getsize(fp)
                rel_path = os.path.relpath(fp, KNOWLEDGE_DIR).replace('\\', '/')
                with open(fp, 'r', encoding='utf-8') as fh:
                    # Check for frontmatter
                    first_line = fh.readline()
                    has_frontmatter = first_line.strip() == '---'
                manifest["files"].append({
                    "path": rel_path,
                    "size": size,
                    "has_frontmatter": has_frontmatter,
                })
                manifest["total_files"] += 1
                manifest["total_size_bytes"] += size
                file_list.append(rel_path)

    # Generate overall hash
    combined = json.dumps(manifest["files"], sort_keys=True)
    manifest["sha256"] = hashlib.sha256(combined.encode()).hexdigest()[:16]

    return manifest


if __name__ == "__main__":
    manifest = build_manifest()

    # Count by category
    categories = {}
    for f in manifest["files"]:
        cat = f["path"].split("/")[0] if "/" in f["path"] else "root"
        categories[cat] = categories.get(cat, 0) + 1

    print(f"MSK Pain Rehab Agent V2 — Build Manifest")
    print(f"Build time: {manifest['build_time']}")
    print(f"Total files: {manifest['total_files']}")
    print(f"Total size: {manifest['total_size_bytes']/1024:.0f} KB")
    print(f"Hash: {manifest['sha256']}")
    print(f"\nBy category:")
    for cat, count in sorted(categories.items()):
        print(f"  {cat}: {count} files")

    # Save manifest
    output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "build-manifest.json")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\nManifest saved to: {output_path}")
