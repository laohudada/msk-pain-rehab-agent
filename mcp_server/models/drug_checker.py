"""MSK疼痛药物相互作用检查工具
数据来源: references/knowledge/pharmacological-management.md + 中国MSK疼痛药物治疗共识
"""

# 已注册药物的相互作用数据库
ABSOLUTE_CONTRAINDICATIONS = {
    ("nsaid", "nsaid"): "绝对禁忌: 两种NSAIDs联用显著增加消化道出血和肾损伤风险，无额外镇痛获益",
    ("nsaid", "warfarin"): "绝对禁忌: NSAIDs + 华法林 → 严重出血风险 (INR不可控)",
    ("nsaid", "methotrexate_high"): "绝对禁忌: NSAIDs + 大剂量MTX (>15mg/周) → MTX毒性风险",
    ("opioid", "benzo"): "绝对禁忌: 阿片 + 苯二氮卓 → 呼吸抑制+死亡风险 (CDC黑框警告)",
    ("opioid", "maoi"): "绝对禁忌: 曲马多 + MAOI → 5-HT综合征风险",
    ("tca", "maoi"): "绝对禁忌: TCA + MAOI → 高血压危象+5-HT综合征",
}

SEVERE_INTERACTIONS = {
    ("nsaid", "acei"): "严重: NSAIDs降低ACEI降压效果 + 增加肾损伤风险 (监测BP+Cr)",
    ("nsaid", "diuretic"): "严重: NSAIDs减弱利尿剂效果 + 肾灌注↓",
    ("nsaid", "ssri"): "严重: NSAIDs + SSRI → 消化道出血风险显著↑ (考虑加PPI)",
    ("nsaid", "steroid"): "严重: NSAIDs + 糖皮质激素 → 消化道溃疡风险 ×4",
    ("opioid", "gabapentinoid"): "严重: 阿片 + 加巴喷丁 → CNS抑制叠加 (OD风险 ↑)",
    ("tca", "ssri"): "严重: TCA + SSRI → TCA血药浓度↑ (CYP2D6抑制)",
    ("tca", "opioid"): "严重: TCA + 阿片 → CNS抑制+便秘+尿潴留叠加",
    ("snri", "maoi"): "严重: SNRIs + MAOI → 5-HT综合征",
}

QTc_RISK = {
    "methadone": "QTc延长高风险 — 避免与其他QTc延长药物联用",
    "tca": "TCA (尤其是阿米替林) → QTc延长 — EKG监测",
    "citalopram": "西酞普兰>40mg/天 → QTc延长",
    "ondansetron": "昂丹司琼 → QTc延长 (特别是IV推注)",
}

def check_interactions(medications: list) -> dict:
    """
    检查药物相互作用
    medications: list of str, 如 ["ibuprofen", "warfarin", "tramadol"]
    """
    result = {
        "checked_medications": medications,
        "absolute_contraindications": [],
        "severe_interactions": [],
        "qtc_warnings": [],
        "clinical_notes": [],
        "safe_to_proceed": True,
    }

    meds_lower = [m.lower().strip() for m in medications]

    # 标准化药物名称
    NSADS = {"ibuprofen", "naproxen", "diclofenac", "celecoxib", "etoricoxib",
             "nsaid", "布洛芬", "萘普生", "双氯芬酸", "塞来昔布"}
    OPIOIDS = {"tramadol", "codeine", "oxycodone", "morphine", "tapentadol",
               "opioid", "曲马多", "可待因", "羟考酮", "吗啡"}
    TCAS = {"amitriptyline", "nortriptyline", "tca", "阿米替林", "去甲替林"}
    GABAPENTINOIDS = {"gabapentin", "pregabalin", "加巴喷丁", "普瑞巴林"}
    SSRIS = {"fluoxetine", "sertraline", "paroxetine", "citalopram",
             "氟西汀", "舍曲林", "帕罗西汀", "西酞普兰"}
    SNRIS = {"duloxetine", "venlafaxine", "度洛西汀", "文拉法辛"}

    # 检测绝对禁忌
    for (drug1, drug2), warning in ABSOLUTE_CONTRAINDICATIONS.items():
        found1 = any(d in m for d in [drug1] for m in meds_lower)
        found2 = any(d in m for d in [drug2] for m in meds_lower)
        if found1 and found2:
            result["absolute_contraindications"].append(warning)
            result["safe_to_proceed"] = False

    # 检测严重相互作用
    for (drug1, drug2), warning in SEVERE_INTERACTIONS.items():
        found1 = any(d in m for d in [drug1] for m in meds_lower)
        found2 = any(d in m for d in [drug2] for m in meds_lower)
        if found1 and found2:
            result["severe_interactions"].append(warning)

    # QTc风险评估
    for drug, warning in QTc_RISK.items():
        if any(drug in m for m in meds_lower):
            result["qtc_warnings"].append(f"{drug}: {warning}")

    # 临床建议
    has_nsaid = any(d in meds_lower for d in NSADS)
    has_opioid = any(d in meds_lower for d in OPIOIDS)
    has_tca = any(d in meds_lower for d in TCAS)

    if has_nsaid:
        result["clinical_notes"].append("NSAIDs: 建议餐后服用，使用最低有效剂量，监测消化道症状+肾功能+血压")
    if has_opioid:
        result["clinical_notes"].append("阿片类药物: 仅短期使用(<2周)，签署阿片协议，监测便秘+呼吸+认知功能")
    if has_tca:
        result["clinical_notes"].append("TCA: 起始小剂量，睡前服用，监测口干+便秘+尿潴留+老年人跌倒风险")
    if result["severe_interactions"] and not result["absolute_contraindications"]:
        result["clinical_notes"].append("⚠️ 存在严重相互作用 — 建议药学部会诊，权衡利弊后使用")

    return result
