---
name: assess
description: 评估解读 — 读取病例文件，调用MCP工具，输出完整评估解读报告(红旗+黄旗+循证检查+功能+风险)
---

# /assess — MSK疼痛评估解读

## 触发条件
用户输入: `/assess <病例ID>`

## 执行流程

### 1. 读取病例文件
读取 `examples/cases/<病例ID>.md`
如不存在 → 用 `/intake <病例ID>` 先采集

### 2. 读取 SKILL.md
读取 `D:\智能体\msk-pain-rehab-agent\SKILL.md` 获取完整指令 + 决策树

### 3. 按病种决策树执行

根据病例诊断类型，走对应决策树:

**CLBP (慢性下背痛)**:
- 🚩红旗筛查 → SIJ激发簇评估 → McKenzie筛查 → 神经根筛查 → Cyriax鉴别
- 调 `assess_sij_dysfunction` (如LBP需鉴别SIJ)
- 调 `predict_pain_chronification`

**NP (颈痛)**:
- 🚩脊髓压迫筛查 → Spurling/ULTT → NDI评估
- 调 `predict_pain_chronification`

**KOA (膝骨关节炎)**:
- ACR临床标准确认 → KL分级 → WOMAC
- 调 `predict_pain_chronification`

**SP (肩痛)**:
- 四大类鉴别 (肩袖/冻结肩/不稳/其他) → 特殊检查簇
- 调 `predict_pain_chronification`

### 4. 调用 MCP 工具 (按需)
根据决策树自动判断需要哪些工具:
- `predict_pain_chronification` — 急性/亚急性必调
- `assess_sij_dysfunction` — LBP需鉴别SIJ时
- `predict_return_to_work` — 有工作障碍时
- `check_drug_interaction` — 多药并用时

### 5. 🛡 强制: verify_workflow
输出前必调 `verify_workflow(case_id)`
- blockers → 修复后重新 verify
- warnings → 输出中显式处理

### 6. 委托子代理生成详细解读
委托 `assessment-interpreter` 子代理生成结构化评估报告

## 输出格式
评估解读报告 = 红旗状态 + 黄旗摘要 + 循证检查 + 功能 + 矛盾检测 + 风险分层 + 证据来源
