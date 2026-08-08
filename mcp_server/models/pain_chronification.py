"""疼痛慢性化风险预测工具
基于 Örebro Musculoskeletal Pain Screening Questionnaire (ÖMPSQ) 和 STarT Back 工具
数据来源: references/knowledge/pain-chronification-prediction.md
"""

def predict_chronification(
    ompsq_total: int,
    start_back_total: int = None,
    start_back_subscale: int = None,
    pain_duration_weeks: int = None,
    previous_episodes: bool = False,
    sick_leave_past_year: bool = False,
    fear_avoidance_high: bool = False,
    catastrophizing_high: bool = False,
    depression_high: bool = False,
) -> dict:
    """
    Örebro 问卷总分 0-210; 切点 >105 = 高风险
    STarT Back 总分 0-9; 切点 ≥4 = 高风险; 心理分量表≥4 = 高心理风险
    """
    result = {
        "risk_level": "low",
        "risk_color": "🟢",
        "chronification_probability": 0.0,
        "factors": [],
        "recommendations": []
    }

    risk_factors = []
    risk_count = 0

    # Örebro评估
    if ompsq_total is not None:
        if ompsq_total > 105:
            risk_factors.append(f"Örebro总分 {ompsq_total} (>105, 高风险)")
            risk_count += 3
        elif ompsq_total > 90:
            risk_factors.append(f"Örebro总分 {ompsq_total} (90-105, 中风险)")
            risk_count += 2
        else:
            risk_factors.append(f"Örebro总分 {ompsq_total} (<90, 低风险)")

    # STarT Back评估
    if start_back_total is not None:
        if start_back_total >= 4:
            if start_back_subscale is not None and start_back_subscale >= 4:
                risk_factors.append(f"STarT Back 总分{start_back_total} + 心理{start_back_subscale} (高心理风险)")
                risk_count += 3
            else:
                risk_factors.append(f"STarT Back 总分{start_back_total} (≥4, 高风险)")
                risk_count += 2
        else:
            risk_factors.append(f"STarT Back 总分{start_back_total} (<4, 低风险)")

    # 其他危险因素
    if pain_duration_weeks and pain_duration_weeks > 12:
        risk_factors.append(f"疼痛持续 {pain_duration_weeks}周 (>12周慢性化)")
        risk_count += 1
    if previous_episodes:
        risk_factors.append("既往发作史")
        risk_count += 1
    if sick_leave_past_year:
        risk_factors.append("过去1年病假史")
        risk_count += 1
    if fear_avoidance_high:
        risk_factors.append("高恐惧回避 (FABQ-W≥25)")
        risk_count += 2
    if catastrophizing_high:
        risk_factors.append("高灾难化 (PCS≥30)")
        risk_count += 2
    if depression_high:
        risk_factors.append("抑郁 (PHQ-9≥10)")
        risk_count += 2

    # 风险分层
    if risk_count >= 6:
        result["risk_level"] = "high"
        result["risk_color"] = "🔴"
        result["chronification_probability"] = 0.65 + min(risk_count - 6, 8) * 0.04
        result["recommendations"] = [
            "MDT多学科团队评估",
            "CBT认知行为疗法 + PNE疼痛神经科学教育",
            "结构化功能重建计划(Functional Restoration Program)",
            "考虑疼痛科/心理科联合管理",
            "每2-4周随访评估进展"
        ]
    elif risk_count >= 3:
        result["risk_level"] = "medium"
        result["risk_color"] = "🟡"
        result["chronification_probability"] = 0.30 + (risk_count - 3) * 0.10
        result["recommendations"] = [
            "结构化运动治疗 (Kisner Phase II-III)",
            "PNE疼痛神经科学教育",
            "积极随访 (每4-6周)",
            "如6周无改善→升级至MDT"
        ]
    else:
        result["risk_level"] = "low"
        result["risk_color"] = "🟢"
        result["chronification_probability"] = max(0.05, risk_count * 0.08)
        result["recommendations"] = [
            "运动治疗 + 保持活动",
            "避免卧床>2天",
            "常规随访 (每8-12周)",
            "如12周无改善→重新评估黄旗"
        ]

    result["factors"] = risk_factors
    result["risk_count"] = risk_count
    result["chronification_probability"] = round(result["chronification_probability"], 2)

    return result
