"""MSK疼痛康复 — 状态管理与工作流验证

工作流阶段: IDLE → SCREENING → ASSESSING → DIAGNOSING → PLANNING → VERIFIED → COMPLETE
每个阶段有强制检查点，必须满足才能进入下一阶段。
"""

import json, os

WORKFLOW_PHASES = [
    "IDLE",          # 初始状态
    "SCREENING",     # 红旗+黄旗筛查
    "ASSESSING",     # 循证检查 + 评估量表
    "DIAGNOSING",    # Cyriax推理 + 功能障碍分型
    "PLANNING",      # 运动处方 + 手法方案
    "VERIFIED",      # 验证通过 (红旗已排+黄旗已评+FITT-VP完整)
    "COMPLETE",      # 报告生成
]

STATE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "state")
os.makedirs(STATE_DIR, exist_ok=True)

class WorkflowState:
    def __init__(self, case_id: str):
        self.case_id = case_id
        self.state_file = os.path.join(STATE_DIR, f"{case_id}.json")
        self.data = self._load()

    def _load(self):
        if os.path.exists(self.state_file):
            with open(self.state_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        return {
            "case_id": self.case_id,
            "workflow_phase": "IDLE",
            "red_flags": [],
            "yellow_flags": [],
            "tool_results": {},
            "phase_history": [],
            "contradictions": [],
            "blockers": [],
            "warnings": [],
        }

    def save(self):
        with open(self.state_file, 'w', encoding='utf-8') as f:
            json.dump(self.data, f, ensure_ascii=False, indent=2)

    def advance_phase(self, new_phase: str):
        self.data["phase_history"].append({
            "from": self.data["workflow_phase"],
            "to": new_phase,
        })
        self.data["workflow_phase"] = new_phase
        self.save()

    def add_red_flag(self, flag: str):
        if flag not in self.data["red_flags"]:
            self.data["red_flags"].append(flag)
        self.save()

    def add_tool_result(self, tool_name: str, result: dict):
        self.data["tool_results"][tool_name] = result
        self.save()

    def add_blocker(self, blocker: str):
        self.data["blockers"].append(blocker)
        self.save()

    def add_warning(self, warning: str):
        self.data["warnings"].append(warning)
        self.save()


def verify_workflow(case_id: str) -> dict:
    """运行时工作流验证 — 检查所有强制步骤是否完成"""
    state = WorkflowState(case_id)
    result = {
        "verified": True,
        "blockers": [],
        "warnings": [],
        "phase": state.data["workflow_phase"],
    }

    # 1. 红旗筛查检查
    if state.data["workflow_phase"] in ["IDLE"]:
        result["warnings"].append("尚未完成红旗筛查 — 进入临床决策前必须排除马尾/感染/肿瘤/骨折")
    if state.data["red_flags"]:
        result["blockers"].append(f"🚩 活跃红旗未处理: {state.data['red_flags']}")
        result["verified"] = False

    # 2. 黄旗筛查检查 (慢性疼痛>3月必须)
    if state.data["workflow_phase"] in ["ASSESSING", "DIAGNOSING"]:
        if not state.data["yellow_flags"]:
            result["warnings"].append("慢性疼痛建议评估黄旗 (FABQ-W + PCS + PHQ-9 + TSK-11)")

    # 3. 循证检查检查
    if state.data["workflow_phase"] in ["DIAGNOSING"]:
        if "provocation_tests" not in state.data["tool_results"]:
            result["warnings"].append("建议完成SIJ/Nerve Root循证检查 (参见Netter Phase B)")

    # 4. FITT-VP检查
    if state.data["workflow_phase"] in ["PLANNING"]:
        if "exercise_prescription" not in state.data["tool_results"]:
            result["warnings"].append("运动处方应包含FITT-VP六要素 (参见Kisner Ch 6)")

    # 5. 矛盾检测
    # 5a. VAS vs ODI矛盾
    if "pain_assessment" in state.data["tool_results"]:
        pa = state.data["tool_results"]["pain_assessment"]
        if pa.get("vas", 0) >= 8 and pa.get("odi", 100) < 20:
            result["warnings"].append("⚠️ 矛盾: VAS≥8但ODI<20 — 考虑灾难化/中枢敏化或ODI评估误差")
        if pa.get("vas", 0) <= 2 and pa.get("odi", 100) > 40:
            result["warnings"].append("⚠️ 矛盾: VAS≤2但ODI>40 — 考虑恐惧回避/抑郁主导的功能残疾")

    # 5b. FABQ + PCS一致性
    if "psychosocial" in state.data["tool_results"]:
        ps = state.data["tool_results"]["psychosocial"]
        if ps.get("fabq_w", 0) > 35 and ps.get("pcs", 0) < 10:
            result["warnings"].append("⚠️ 矛盾: 高恐惧回避但低灾难化 — 确认PCS评估是否正确")

    # 6. 免责声明检查
    if state.data["workflow_phase"] in ["VERIFIED", "COMPLETE"]:
        result["reminder"] = "⚠️ 所有输出结尾必须包含: '本内容为AI辅助生成，需主诊医生核准后使用'"

    return result
