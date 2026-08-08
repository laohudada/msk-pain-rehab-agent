---
name: report
description: 生成完整MSK疼痛康复报告 — 整合评估+方案+患教，支持导出为Markdown/Docx
---

# /report — 完整康复报告

## 触发条件
用户输入: `/report <病例ID>`

## 前置条件
必须先完成 `/assess <病例ID>` + `/plan <病例ID>`

## 执行流程

### 1. 读取所有已有输出
- 病例文件: `examples/cases/<病例ID>.md`
- 评估报告
- 康复方案

### 2. 读取 SKILL.md
读取 `D:\智能体\msk-pain-rehab-agent\SKILL.md`

### 3. 合成完整报告
整合以下章节:
1. 封面 (病例ID + 日期 + 诊断)
2. 基本信息 (年龄/性别/职业/主诉)
3. 🚩 红旗筛查结果
4. 🟡 黄旗评估结果
5. 疼痛评估 (NRS/VAS + 疼痛图谱 + DN4)
6. 体格检查 (ROM + MMT + 神经学 + 特殊检查)
7. 功能评估 (ODI/NDI/WOMAC/DASH + 功能测试)
8. 影像学 (如有)
9. Cyriax鉴别诊断
10. 风险分层 (🔴🟡🟢 + 慢性化概率)
11. FITT-VP运动处方 (完整表格)
12. 手法治疗方案
13. 物理因子方案 (如有)
14. 药物管理建议 (如有)
15. 心理干预 + PNE
16. RTW计划 (如适用)
17. 家庭自我管理
18. 随访计划
19. SMART目标
20. 参考文献

### 4. 导出选项
- 默认: Markdown 格式输出
- 如用户要求导出docx → 运行 `node scripts/generate-report.js`

### 5. 🛡 强制: verify_workflow
生成前最终验证

## 输出格式
完整报告 = 20个章节模块化组合，Markdown可读 + 支持Docx导出
