---
name: plan
description: 制定分阶段康复方案 — 基于评估结果，输出FITT-VP运动处方+手法+心理+RTW的完整方案
---

# /plan — 分阶段康复方案

## 触发条件
用户输入: `/plan <病例ID>`

## 前置条件
必须先完成 `/assess <病例ID>` 评估解读

## 执行流程

### 1. 读取评估结果
读取 `examples/cases/<病例ID>.md` + 评估报告

### 2. 读取 SKILL.md
读取 `D:\智能体\msk-pain-rehab-agent\SKILL.md` 获取完整指令

### 3. 确定阶段
- 组织愈合时间线 (Kisner Ch 1-2)
- 炎症期 / 增殖期 / 重塑期 / 成熟期

### 4. FITT-VP运动处方 (强制完整)
按部位读取Kisner对应章节:
- 每个运动处方必须包含: F频率 + I强度 + T时间 + T类型 + V总量 + P进展
- DAPRE方案 (如适用)

### 5. 手法治疗方案
按部位读取Gibbons/Ombregt对应章节
- SIJ: MET矫正 (Gibbons Ch 7)
- 脊柱: 松动 I-IV + 牵引
- 关节: Maitland I-IV + 终末端牵伸

### 6. 黄旗干预
- PNE疼痛神经科学教育 (所有患者)
- CBT/ACT (黄旗阳性)
- 分级暴露 (恐惧回避)

### 7. 药物 + 物理因子
- 调 `check_drug_interaction` (多药时)
- ESWT/激光等 (有指征时)

### 8. RTW计划
- 调 `predict_return_to_work` (工作障碍时)
- 返回工作阶梯

### 9. 🛡 强制: verify_workflow
输出前必调 → 检查FITT-VP是否完整

### 10. 委托子代理
委托 `rehab-planner` 子代理生成详细方案

## 输出格式
康复方案 = SMART目标 + FITT-VP表格 + 手法方案 + 心理干预 + 药物建议 + 家庭管理 + RTW + 随访
