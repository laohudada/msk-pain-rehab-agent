"""回归工作(RTW)预测工具
数据来源: references/knowledge/return-to-work-prediction.md
"""

def predict_return_to_work(
    fabq_w_score: int,           # 恐惧回避信念-工作分量表 (0-42)
    pseq_score: int,             # 疼痛自我效能 (0-60, 低分=低自我效能)
    pain_duration_weeks: int,
    physical_demand: str,        # "low", "medium", "high"
    job_satisfaction: str,       # "high", "medium", "low"
    education_level: str = "medium",  # "low", "medium", "high"
    previous_rtw_attempts: int = 0,
    has_litigation: bool = False,
    has_employer_support: bool = True,
) -> dict:
    """预测MSK疼痛患者的回归工作概率"""

    result = {
        "rtw_probability_3mo": 0.0,
        "rtw_probability_6mo": 0.0,
        "rtw_probability_12mo": 0.0,
        "risk_level": "medium",
        "risk_color": "🟡",
        "barriers": [],
        "facilitators": [],
        "intervention_targets": [],
        "expected_rtw_timeline_weeks": 0,
    }

    # 风险评分 (-1=保护, 0=中性, +1=风险, +2=高风险)
    risk_score = 0
    barriers = []
    facilitators = []

    # FABQ-W (恐惧回避 — 最强预测因子)
    if fabq_w_score >= 30:
        risk_score += 2
        barriers.append(f"FABQ-W {fabq_w_score} (≥30, 高恐惧回避)")
    elif fabq_w_score >= 20:
        risk_score += 1
        barriers.append(f"FABQ-W {fabq_w_score} (20-29, 中等恐惧回避)")
    else:
        facilitators.append(f"FABQ-W {fabq_w_score} (<20, 低恐惧回避)")

    # PSEQ (自我效能 — 保护因素)
    if pseq_score < 30:
        risk_score += 2
        barriers.append(f"PSEQ {pseq_score} (<30, 低自我效能)")
    elif pseq_score < 40:
        risk_score += 1
        barriers.append(f"PSEQ {pseq_score} (30-39, 中等自我效能)")
    else:
        risk_score -= 1
        facilitators.append(f"PSEQ {pseq_score} (≥40, 高自我效能)")

    # 疼痛持续时间
    if pain_duration_weeks > 26:
        risk_score += 2
        barriers.append(f"疼痛>6月 ({pain_duration_weeks}周)")
    elif pain_duration_weeks > 12:
        risk_score += 1
        barriers.append(f"疼痛>3月 ({pain_duration_weeks}周)")

    # 体力需求
    if physical_demand == "high":
        risk_score += 2
        barriers.append("高体力需求工作")
    elif physical_demand == "medium":
        risk_score += 1
        barriers.append("中体力需求工作")

    # 工作满意度
    if job_satisfaction == "low":
        risk_score += 2
        barriers.append("低工作满意度")
    elif job_satisfaction == "medium":
        risk_score += 1

    # 诉讼/赔偿
    if has_litigation:
        risk_score += 2
        barriers.append("正在进行诉讼/赔偿")

    # 雇主支持
    if has_employer_support:
        risk_score -= 1
        facilitators.append("雇主支持/可调整工作")

    # 教育水平
    if education_level == "low":
        risk_score += 1

    # 既往RTW尝试
    if previous_rtw_attempts >= 2:
        risk_score += 1
        barriers.append(f"{previous_rtw_attempts}次RTW尝试失败")

    # 概率估算
    if risk_score <= 0:
        result["risk_level"] = "low"
        result["risk_color"] = "🟢"
        result["rtw_probability_3mo"] = 0.75
        result["rtw_probability_6mo"] = 0.90
        result["rtw_probability_12mo"] = 0.95
        result["expected_rtw_timeline_weeks"] = 4
        result["intervention_targets"] = ["维持现有积极因素", "渐进回归工作 (可能先兼职)"]
    elif risk_score <= 3:
        result["risk_level"] = "medium"
        result["risk_color"] = "🟡"
        result["rtw_probability_3mo"] = 0.45
        result["rtw_probability_6mo"] = 0.70
        result["rtw_probability_12mo"] = 0.85
        result["expected_rtw_timeline_weeks"] = 8
        result["intervention_targets"] = [
            "恐惧回避干预 (PNE + 分级暴露)",
            "工作场所评估 + 工效学调整",
            "渐进回归 (逐步增加工时+负荷)",
            "职业康复咨询"
        ]
    elif risk_score <= 6:
        result["risk_level"] = "high"
        result["risk_color"] = "🔴"
        result["rtw_probability_3mo"] = 0.20
        result["rtw_probability_6mo"] = 0.40
        result["rtw_probability_12mo"] = 0.60
        result["expected_rtw_timeline_weeks"] = 16
        result["intervention_targets"] = [
            "MDT多学科职业康复 (FRP功能重建计划)",
            "CBT + PNE 密集干预",
            "工作模拟训练 + 渐进负荷",
            "疼痛科+心理科+职业康复联合管理",
            "考虑岗位重新分配"
        ]
    else:
        result["risk_level"] = "very_high"
        result["risk_color"] = "🔴🔴"
        result["rtw_probability_3mo"] = 0.05
        result["rtw_probability_6mo"] = 0.15
        result["rtw_probability_12mo"] = 0.35
        result["expected_rtw_timeline_weeks"] = 26
        result["intervention_targets"] = [
            "全面MDT (康复+心理+职业+疼痛)",
            "考虑永久性工作调整/职业转换",
            "长期职业康复计划",
            "疼痛自我管理 + 长期随访"
        ]

    result["barriers"] = barriers
    result["facilitators"] = facilitators
    result["risk_score"] = risk_score
    result["rtw_probability_3mo"] = round(result["rtw_probability_3mo"], 2)
    result["rtw_probability_6mo"] = round(result["rtw_probability_6mo"], 2)
    result["rtw_probability_12mo"] = round(result["rtw_probability_12mo"], 2)

    return result
