#!/usr/bin/env python3
"""
肌骨疼痛康复智能体 MCP Server V1.0
==================================
提供疼痛慢性化预测、SIJ功能障碍分型、药物相互作用检查、RTW预测工具。
Claude Code 通过 stdio 传输自动发现并调用这些工具。

用法:
  python mcp_server/server.py          # stdio 模式 (Claude Code 自动启动)
"""

import sys, os, json

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from mcp.server import Server
from mcp.server.stdio import stdio_server
import mcp.types as types

from mcp_server.models.pain_chronification import predict_chronification
from mcp_server.models.rtw_predictor import predict_return_to_work
from mcp_server.models.sij_assessment import assess_sij_dysfunction
from mcp_server.models.drug_checker import check_interactions
from mcp_server.state_manager import verify_workflow, WorkflowState

server = Server("msk-pain-rehab-agent")


@server.list_tools()
async def handle_list_tools() -> list[types.Tool]:
    return [
        types.Tool(
            name="predict_pain_chronification",
            description="评估急性/亚急性疼痛慢性化风险。基于Örebro问卷和STarT Back工具。返回风险分层(🔴🟡🟢)、慢性化概率、危险因素列表和干预建议。",
            inputSchema={
                "type": "object",
                "properties": {
                    "case_id": {"type": "string", "description": "病例编号"},
                    "ompsq_total": {"type": "integer", "description": "Örebro问卷总分 (0-210)"},
                    "start_back_total": {"type": "integer", "description": "STarT Back总分 (0-9)"},
                    "start_back_subscale": {"type": "integer", "description": "STarT Back心理分量表 (0-5)"},
                    "pain_duration_weeks": {"type": "integer", "description": "疼痛持续时间(周)"},
                    "fear_avoidance_high": {"type": "boolean", "default": False, "description": "FABQ-W是否≥25"},
                    "catastrophizing_high": {"type": "boolean", "default": False, "description": "PCS是否≥30"},
                    "depression_high": {"type": "boolean", "default": False, "description": "PHQ-9是否≥10"},
                },
                "required": ["case_id", "ompsq_total"]
            },
        ),
        types.Tool(
            name="predict_return_to_work",
            description="预测MSK疼痛患者的回归工作(RTW)概率。综合恐惧回避、自我效能、疼痛时长、体力需求、工作满意度等因素。返回3/6/12月RTW概率、风险分层和干预靶点。",
            inputSchema={
                "type": "object",
                "properties": {
                    "case_id": {"type": "string", "description": "病例编号"},
                    "fabq_w_score": {"type": "integer", "description": "FABQ-W评分 (0-42)"},
                    "pseq_score": {"type": "integer", "description": "PSEQ疼痛自我效能 (0-60, 低分=低效能)"},
                    "pain_duration_weeks": {"type": "integer", "description": "疼痛持续时间(周)"},
                    "physical_demand": {"type": "string", "enum": ["low", "medium", "high"], "description": "工作体力需求"},
                    "job_satisfaction": {"type": "string", "enum": ["high", "medium", "low"], "description": "工作满意度"},
                    "has_litigation": {"type": "boolean", "default": False, "description": "是否有诉讼/赔偿"},
                    "has_employer_support": {"type": "boolean", "default": True, "description": "是否有雇主支持"},
                },
                "required": ["case_id", "fabq_w_score", "pseq_score", "pain_duration_weeks", "physical_demand", "job_satisfaction"]
            },
        ),
        types.Tool(
            name="assess_sij_dysfunction",
            description="根据临床检查结果评估骶髂关节(SIJ)功能障碍。基于Gibbons骨盆专著+Netter循证激发试验簇。返回SIJ疼痛可能性(激发簇计数+LR)、功能障碍分型(髂骨前旋/后旋/骶骨扭转)和推荐MET矫正技术。",
            inputSchema={
                "type": "object",
                "properties": {
                    "case_id": {"type": "string", "description": "病例编号"},
                    "thigh_thrust": {"type": "boolean", "description": "Thigh Thrust: 诱发熟悉疼痛?"},
                    "distraction": {"type": "boolean", "description": "Distraction: 诱发熟悉疼痛?"},
                    "compression": {"type": "boolean", "description": "Compression: 诱发熟悉疼痛?"},
                    "sacral_thrust": {"type": "boolean", "description": "Sacral Thrust: 诱发熟悉疼痛?"},
                    "ps_is_high_left": {"type": "boolean", "description": "左侧PSIS高于右侧?"},
                    "ps_is_high_right": {"type": "boolean", "description": "右侧PSIS高于左侧?"},
                    "as_is_high_left": {"type": "boolean", "description": "左侧ASIS高于右侧?"},
                    "as_is_high_right": {"type": "boolean", "description": "右侧ASIS高于左侧?"},
                    "long_sitting_change_left": {"type": "string", "enum": ["short_to_long", "long_to_short", ""], "description": "左侧长坐测试变化"},
                    "sacral_sulcus_deep_left": {"type": "boolean", "description": "左侧骶沟深?"},
                    "sacral_sulcus_deep_right": {"type": "boolean", "description": "右侧骶沟深?"},
                    "ila_posterior_left": {"type": "boolean", "description": "左侧ILA后突?"},
                    "ila_posterior_right": {"type": "boolean", "description": "右侧ILA后突?"},
                },
                "required": ["case_id", "thigh_thrust", "distraction", "compression", "sacral_thrust"]
            },
        ),
        types.Tool(
            name="check_drug_interaction",
            description="检查MSK疼痛常用药物的相互作用和安全性。覆盖NSAIDs、阿片类、抗抑郁药(TCA/SSRI/SNRI)、加巴喷丁类。返回绝对禁忌、严重相互作用、QTc风险警告和临床建议。",
            inputSchema={
                "type": "object",
                "properties": {
                    "case_id": {"type": "string", "description": "病例编号"},
                    "medications": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "药物列表 (如 ['ibuprofen', 'tramadol', 'amitriptyline'])"
                    },
                },
                "required": ["case_id", "medications"]
            },
        ),
        types.Tool(
            name="verify_workflow",
            description="验证当前病例的临床工作流是否完成所有必要步骤。检查红旗是否排查、黄旗是否评估、循证检查是否完成、FITT-VP是否完整。如有未完成的步骤或矛盾，返回blockers和warnings。",
            inputSchema={
                "type": "object",
                "properties": {
                    "case_id": {"type": "string", "description": "病例编号"},
                },
                "required": ["case_id"]
            },
        ),
    ]


@server.call_tool()
async def handle_call_tool(name: str, arguments: dict) -> list[types.TextContent]:
    case_id = arguments.get("case_id", "unknown")
    state = WorkflowState(case_id)

    if name == "predict_pain_chronification":
        result = predict_chronification(
            ompsq_total=arguments["ompsq_total"],
            start_back_total=arguments.get("start_back_total"),
            start_back_subscale=arguments.get("start_back_subscale"),
            pain_duration_weeks=arguments.get("pain_duration_weeks"),
            fear_avoidance_high=arguments.get("fear_avoidance_high", False),
            catastrophizing_high=arguments.get("catastrophizing_high", False),
            depression_high=arguments.get("depression_high", False),
        )
        state.add_tool_result("pain_chronification", result)
        state.advance_phase("ASSESSING")
        return [types.TextContent(type="text", text=json.dumps(result, ensure_ascii=False, indent=2))]

    elif name == "predict_return_to_work":
        result = predict_return_to_work(
            fabq_w_score=arguments["fabq_w_score"],
            pseq_score=arguments["pseq_score"],
            pain_duration_weeks=arguments["pain_duration_weeks"],
            physical_demand=arguments["physical_demand"],
            job_satisfaction=arguments["job_satisfaction"],
            education_level=arguments.get("education_level", "medium"),
            previous_rtw_attempts=arguments.get("previous_rtw_attempts", 0),
            has_litigation=arguments.get("has_litigation", False),
            has_employer_support=arguments.get("has_employer_support", True),
        )
        state.add_tool_result("rtw_prediction", result)
        return [types.TextContent(type="text", text=json.dumps(result, ensure_ascii=False, indent=2))]

    elif name == "assess_sij_dysfunction":
        result = assess_sij_dysfunction(
            thigh_thrust=arguments["thigh_thrust"],
            distraction=arguments["distraction"],
            compression=arguments["compression"],
            sacral_thrust=arguments["sacral_thrust"],
            psis_high_left=arguments.get("ps_is_high_left", False),
            psis_high_right=arguments.get("ps_is_high_right", False),
            asis_high_left=arguments.get("as_is_high_left", False),
            asis_high_right=arguments.get("as_is_high_right", False),
            long_sitting_change_left=arguments.get("long_sitting_change_left", ""),
            long_sitting_change_right=arguments.get("long_sitting_change_right", ""),
            sacral_sulcus_deep_left=arguments.get("sacral_sulcus_deep_left", False),
            sacral_sulcus_deep_right=arguments.get("sacral_sulcus_deep_right", False),
            ila_posterior_left=arguments.get("ila_posterior_left", False),
            ila_posterior_right=arguments.get("ila_posterior_right", False),
        )
        state.add_tool_result("sij_assessment", result)
        state.advance_phase("DIAGNOSING")
        return [types.TextContent(type="text", text=json.dumps(result, ensure_ascii=False, indent=2))]

    elif name == "check_drug_interaction":
        result = check_interactions(arguments["medications"])
        state.add_tool_result("drug_check", result)
        if not result["safe_to_proceed"]:
            state.add_blocker(f"药物绝对禁忌: {result['absolute_contraindications']}")
        if result["severe_interactions"]:
            state.add_warning(f"药物严重相互作用: {result['severe_interactions']}")
        return [types.TextContent(type="text", text=json.dumps(result, ensure_ascii=False, indent=2))]

    elif name == "verify_workflow":
        result = verify_workflow(case_id)
        if result["verified"]:
            state.advance_phase("VERIFIED")
        return [types.TextContent(type="text", text=json.dumps(result, ensure_ascii=False, indent=2))]

    else:
        raise ValueError(f"Unknown tool: {name}")


async def main():
    async with stdio_server() as (read_stream, write_stream):
        await server.run(read_stream, write_stream, server.create_initialization_options())


if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
