"""SIJ功能障碍分型评估工具
基于Gibbons骨盆专著 (Ch 7-12) + Netter循证激发试验簇 (Ch 5)
数据来源: references/knowledge/gibbons-pelvis-sij/ + netter-orthopaedic-clinical-exam/
"""

def assess_sij_dysfunction(
    thigh_thrust: bool,       # SIJ激发 — 后侧
    distraction: bool,        # SIJ激发 — 前侧
    compression: bool,        # SIJ激发 — 侧方
    sacral_thrust: bool,      # SIJ激发 — 俯卧
    standing_flexion_left: bool = False,
    standing_flexion_right: bool = False,
    stork_positive_left: bool = False,
    stork_positive_right: bool = False,
    long_sitting_change_left: str = "",    # "short_to_long" or "long_to_short"
    long_sitting_change_right: str = "",
    psis_high_left: bool = False,          # 左侧PSIS高
    psis_high_right: bool = False,
    asis_high_left: bool = False,
    asis_high_right: bool = False,
    sacral_sulcus_deep_left: bool = False,
    sacral_sulcus_deep_right: bool = False,
    ila_posterior_left: bool = False,
    ila_posterior_right: bool = False,
    sacrotuberous_tender_left: bool = False,
    sacrotuberous_lax_left: bool = False,
) -> dict:
    """根据检查结果→SIJ功能障碍分型"""

    result = {
        "sij_pain_likely": False,
        "cluster_count": 0,
        "cluster_positive_lr": 0.0,
        "dysfunction_type": "unknown",
        "side": "unknown",
        "dysfunction_description": "",
        "recommended_met_technique": "",
        "recommended_reference": ""
    }

    # 1. SIJ激发试验簇评估
    provocation_tests = [thigh_thrust, distraction, compression, sacral_thrust]
    positive_count = sum(provocation_tests)
    result["cluster_count"] = positive_count

    if positive_count >= 3:
        result["sij_pain_likely"] = True
        result["cluster_positive_lr"] = 4.29
        result["diagnostic_confidence"] = "高 (Sn 94%, Sp 78%, +LR 4.29)"
    elif positive_count >= 2:
        result["sij_pain_likely"] = True
        result["cluster_positive_lr"] = 4.00
        result["diagnostic_confidence"] = "良好 (Sn 88%, Sp 78%, +LR 4.00)"
    elif positive_count == 1:
        result["sij_pain_likely"] = False
        result["diagnostic_confidence"] = "低 — 建议排除SIJ或进一步检查"
    else:
        result["sij_pain_likely"] = False
        result["diagnostic_confidence"] = "可排除SIJ源性疼痛 (−LR≈0.10)"

    # 2. 功能障碍分型
    # 髂骨前旋: PSIS高 + ASIS低 + 长坐长→短 + 骶结节韧带松弛
    # 髂骨后旋: PSIS低 + ASIS高 + 长坐短→长 + 骶结节韧带紧张

    left_anterior = (psis_high_left and asis_high_left is False and
                     long_sitting_change_left == "long_to_short" and sacrotuberous_lax_left)
    left_posterior = (psis_high_left is False and asis_high_left and
                      long_sitting_change_left == "short_to_long" and sacrotuberous_tender_left)

    right_anterior = (psis_high_right and asis_high_right is False and
                      long_sitting_change_right == "long_to_short")
    right_posterior = (psis_high_right is False and asis_high_right and
                       long_sitting_change_right == "short_to_long")

    # 骶骨扭转
    l_on_l = (sacral_sulcus_deep_left and ila_posterior_right and
              standing_flexion_right)
    r_on_r = (sacral_sulcus_deep_right and ila_posterior_left and
              standing_flexion_left)
    l_on_r = (sacral_sulcus_deep_left and ila_posterior_left)
    r_on_l = (sacral_sulcus_deep_right and ila_posterior_right)

    if left_anterior:
        result["dysfunction_type"] = "iliac_anterior_rotation"
        result["side"] = "left"
        result["dysfunction_description"] = "左侧髂骨前旋 — 髋屈肌(髂腰肌/TFL/股直肌)紧张 + 臀大肌/腘绳肌抑制"
        result["recommended_met_technique"] = "仰卧位MET: 屈髋至束缚点→伸髋等长收缩6s→放松→进一步屈髋 (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.4"
    elif left_posterior:
        result["dysfunction_type"] = "iliac_posterior_rotation"
        result["side"] = "left"
        result["dysfunction_description"] = "左侧髂骨后旋 — 腘绳肌紧张 + 髂腰肌抑制"
        result["recommended_met_technique"] = "仰卧位/俯卧位MET: 伸髋至束缚点→屈髋等长收缩6s→放松→进一步伸髋 (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.5"
    elif right_anterior:
        result["dysfunction_type"] = "iliac_anterior_rotation"
        result["side"] = "right"
        result["dysfunction_description"] = "右侧髂骨前旋"
        result["recommended_met_technique"] = "侧卧位MET (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.4"
    elif right_posterior:
        result["dysfunction_type"] = "iliac_posterior_rotation"
        result["side"] = "right"
        result["dysfunction_description"] = "右侧髂骨后旋"
        result["recommended_met_technique"] = "侧卧位MET (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.5"
    elif l_on_l:
        result["dysfunction_type"] = "sacral_torsion_forward"
        result["side"] = "left_on_left"
        result["dysfunction_description"] = "左-左前扭转 (L-on-L) — 左斜轴，生理性前扭转，骶骨基底左侧深，ILA右侧后突，腰椎右侧弯+右旋转"
        result["recommended_met_technique"] = "右侧卧位: 腰椎向右侧弯+左膝抗阻等长收缩→呼气放松 (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.6"
    elif r_on_r:
        result["dysfunction_type"] = "sacral_torsion_forward"
        result["side"] = "right_on_right"
        result["dysfunction_description"] = "右-右前扭转 (R-on-R)"
        result["recommended_met_technique"] = "左侧卧位MET (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.6"
    elif l_on_r:
        result["dysfunction_type"] = "sacral_torsion_backward"
        result["side"] = "left_on_right"
        result["dysfunction_description"] = "左-右后扭转 (L-on-R) — 右斜轴，非生理性后扭转，骶骨反点头位锁定"
        result["recommended_met_technique"] = "俯卧位MET: 腰椎伸展+右侧弯→腹直肌/盆底肌等长收缩→吸气放松 (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.6"
    elif r_on_l:
        result["dysfunction_type"] = "sacral_torsion_backward"
        result["side"] = "right_on_left"
        result["dysfunction_description"] = "右-左后扭转 (R-on-L)"
        result["recommended_met_technique"] = "俯卧位MET (Gibbons Ch 7)"
        result["recommended_reference"] = "gibbons-pelvis-sij/phase3-chapter07-MET-techniques.md §7.6"

    if result["dysfunction_type"] == "unknown":
        result["dysfunction_description"] = "需进一步评估: 双侧PSIS/ASIS高度、长坐测试、骶沟深度、ILA位置"
        result["recommended_met_technique"] = "先完成Gibbons第12章完整评估流程 (phase4-chapter08-12)"

    return result
