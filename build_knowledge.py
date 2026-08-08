#!/usr/bin/env python3
"""肌骨康复智能体 — 知识嵌入构建脚本
读取 references/knowledge/ 下所有 MD 文件 + 精选全文提取，
生成 TypeScript 模块嵌入到 React APP 中。
"""
import os, re, json, sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
KB_DIR = BASE / 'references' / 'knowledge'
EXTRACTED = BASE / '_extracted'
OUT_TS = BASE / 'src' / 'core' / 'data' / 'embeddedKnowledge.ts'

# ── 关键文件优先级 ──
PRIORITY_KEYS = {
    # 核心临床指南 — 全量
    'red-flags-screening.md': 999,
    'yellow-flags-screening.md': 999,
    'pain-assessment-tools.md': 999,
    'functional-assessment.md': 999,
    'clinical-decision-guide.md': 999,
    'pain-chronification-prediction.md': 998,
    'return-to-work-prediction.md': 998,
    'koa-progression-prediction.md': 998,
    'msk-consultation-protocol.md': 998,
    'msk-adaptive-diagnostic-framework.md': 998,
    'exercise-therapy-evidence.md': 998,
    'pain-differential-diagnosis.md': 997,
    'pharmacological-management.md': 997,
    'manual-therapy-evidence.md': 997,
    'psychological-intervention.md': 997,
    'multidisciplinary-rehab.md': 997,
    'fear-avoidance-model.md': 997,
    'biopsychosocial-model.md': 997,
    'icf-framework.md': 997,
    # 指南
    'nice-ng59-low-back-pain.md': 996,
    'who-chronic-pain-guideline.md': 996,
    'china-msk-pain-consensus.md': 996,
    'osteoarthritis-management.md': 996,
    'frozen-shoulder-guide.md': 996,
    'neuropathic-pain-guide.md': 996,
    'osteoporosis-management.md': 996,
    'injection-therapy.md': 996,
    # 教材
    'kisner-therapeutic-exercise': 995,
    'netter-orthopaedic-clinical-exam': 995,
    'ombregt-orthopaedic-medicine': 995,
    'kinesiology-musculoskeletal': 995,
    'gibbons-pelvis-sij': 995,
    'micheo-msk-quick-reference': 995,
    'ortho-1510-qa': 995,
    # Cross-refs
    '_cross-refs': 995,
    # 微信文章
    'wechat-articles': 990,
    # 其他
    'series-slides': 985,
    'adaptive-trees': 990,
    'disability-scales.md': 996,
    'psychosocial-screening.md': 996,
    'physical-modalities-evidence.md': 996,
    'medical-record-templates-msk.md': 996,
    'neuroanatomy-reference-charts.md': 995,
}

def clean_md(content: str) -> str:
    """Clean MD content — remove YAML frontmatter, excessive blank lines"""
    content = re.sub(r'^---\n.*?\n---\n', '', content, flags=re.DOTALL)
    content = re.sub(r'\n{4,}', '\n\n\n', content)
    return content.strip()

def get_priority(rel_path: str) -> int:
    """Get priority for a knowledge file"""
    for key, pri in PRIORITY_KEYS.items():
        if key in rel_path:
            return pri
    return 900  # default

def build_knowledge():
    """Build embedded knowledge TypeScript module"""
    entries = []

    # 1. Collect all MD files
    for root, dirs, files in os.walk(KB_DIR):
        for f in files:
            if not f.endswith('.md'):
                continue
            path = Path(root) / f
            rel = path.relative_to(KB_DIR).as_posix()
            try:
                with open(path, 'r', encoding='utf-8') as fh:
                    raw = fh.read()
            except:
                continue

            priority = get_priority(rel)
            content = clean_md(raw)

            # For high-priority files: keep full content
            # For medium: trim to 15KB
            # For low: trim to 8KB
            max_chars = 30000 if priority >= 995 else 15000 if priority >= 990 else 8000
            if len(content) > max_chars:
                content = content[:max_chars] + '\n\n[... 完整内容见知识库 ...]'

            # Extract a short summary (first 200 chars of cleaned content)
            summary = content[:200].replace('\n', ' ').strip()

            entries.append({
                'path': rel,
                'content': content,
                'summary': summary,
                'priority': priority,
                'size': len(raw),
            })

    # 2. Add key extracted text summaries (not full text — too large)
    textbook_extracts = []
    extract_sources = {
        'kisner_docx_full.txt': ('Kisner运动治疗学', 'Kisner & Colby, 第6版 (2017)', 50000),
        'kinesiology_musculoskeletal_docx_full.txt': ('Neumann肌动学', 'Neumann, 第3版', 30000),
        'ortho_1510_docx_full.txt': ('骨科主治医生1510问', '骨科临床问答', 25000),
        'netter_full_ocr.txt': ('Netter骨科临床检查', 'Netter, 第4版', 30000),
        'gibbons_pelvis_full_ocr.txt': ('Gibbons盆骶关节', 'Gibbons SIJ', 25000),
    }
    for fname, (title, author, max_ch) in extract_sources.items():
        fp = EXTRACTED / fname
        if fp.exists():
            with open(fp, 'r', encoding='utf-8') as fh:
                raw = fh.read()
            content = raw[:max_ch] + '\n\n[... 完整教材内容见知识库 ...]'
            entries.append({
                'path': f'_FULLTEXT/{fname}',
                'content': content,
                'summary': f'{title} — {author} (精选临床相关内容)',
                'priority': 994,
                'size': len(raw),
            })

    # 3. Sort by priority descending
    entries.sort(key=lambda x: (-x['priority'], x['path']))

    # 4. Generate TypeScript output
    lines = []
    lines.append('// 肌骨康复智能体 — 嵌入式知识库')
    lines.append(f'// 自动生成于: {__import__("datetime").datetime.now().isoformat()}')
    lines.append(f'// 知识条目数: {len(entries)}')
    total_chars = sum(e['size'] for e in entries)
    lines.append(f'// 原始总字符数: {total_chars:,}')
    lines.append('')
    lines.append('export interface KnowledgeEntry {')
    lines.append('  path: string')
    lines.append('  content: string')
    lines.append('  summary: string')
    lines.append('  priority: number')
    lines.append('}')
    lines.append('')
    lines.append(f'export const EMBEDDED_KNOWLEDGE: KnowledgeEntry[] = [')

    for e in entries:
        # Escape for JS string
        content_escaped = e['content'].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
        summary_escaped = e['summary'].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
        path_escaped = e['path'].replace('\\', '\\\\').replace('`', '\\`')
        lines.append('  {')
        lines.append(f"    path: `{path_escaped}`,")
        lines.append(f"    summary: `{summary_escaped}`,")
        lines.append(f"    priority: {e['priority']},")
        lines.append(f"    content: `{content_escaped}`")
        lines.append('  },')
    lines.append(']')
    lines.append('')
    lines.append('/** 按路径查找知识条目 */')
    lines.append('export function findKnowledge(path: string): KnowledgeEntry | undefined {')
    lines.append('  return EMBEDDED_KNOWLEDGE.find(k => k.path.includes(path))')
    lines.append('}')
    lines.append('')
    lines.append('/** 按关键词搜索知识 */')
    lines.append('export function searchKnowledge(query: string, limit = 10): KnowledgeEntry[] {')
    lines.append('  const q = query.toLowerCase()')
    lines.append('  return EMBEDDED_KNOWLEDGE')
    lines.append('    .filter(k => k.summary.toLowerCase().includes(q) || k.path.toLowerCase().includes(q))')
    lines.append('    .slice(0, limit)')
    lines.append('}')

    with open(OUT_TS, 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(lines))

    file_size = os.path.getsize(OUT_TS)
    print(f'✅ 知识嵌入模块已生成: {OUT_TS}')
    print(f'📊 条目数: {len(entries)}')
    print(f'📦 原始大小: {total_chars:,} 字符')
    print(f'📄 输出大小: {file_size:,} 字节 ({file_size/1024:.1f} KB)')

    return len(entries), file_size

if __name__ == '__main__':
    build_knowledge()
