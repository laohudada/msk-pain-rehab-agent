export interface EmbeddedCase { id: string; diagnosis: string; preview: string; content: string }

export const EMBEDDED_CASES: EmbeddedCase[] = [
  {
    id: 'CLBP-001',
    diagnosis: 'CLBP',
    preview: '32岁男性IT工程师，搬家具后急性下背痛发作2周。低风险首发作，无红旗/黄旗，轻度残疾(ODI 14%)。',
    content: `---
id: CLBP-001
type: acute_lbp_low_risk
age: 32
sex: M
diagnosis: 急性非特异性下背痛
odi: 14
fabq_w: 8
pcs: 12
duration_weeks: 2
pain_vas: 5
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [education, keep_active, core_exercise]
outcome: not_started
---
# CLBP-001 · 急性下背痛-低风险-首发作

## 基本信息
- 性别: 男 | 年龄: 32岁 | BMI: 24.1 | 职业: IT工程师 (久坐办公)
- 发病: 2周前搬家具后急性发作 | 既往发作: 无
- 目前工作状态: 继续工作 (居家办公), 无离岗

## 疼痛特征
- 部位: 下腰段 (L4-S1 中线偏左), 无放射
- VAS: 静息 1/10, 弯腰 5/10, 久坐后 4/10
- 性质: 钝痛 + 僵硬感 | DN4: 0/10 (非神经病理性)
- 加重: 久坐 (> 30min), 弯腰, 晨起
- 缓解: 行走, 热敷, 平躺

## 评估量表
- ODI: 14% (轻度残疾)
- RMDQ: 5/24
- FABQ-W: 8/42 | FABQ-PA: 9/24 (低恐惧回避)
- PCS: 12/52 (低灾难化)
- PHQ-9: 2/27 (无抑郁)
- PSEQ: 46/60 (高自我效能)

## 体格检查
- 腰椎 ROM: 屈曲 50° (保护性轻微受限), 伸展 25°, 侧屈 各18°
- SLR: 双侧 85° (阴性)
- 神经学: 感觉/肌力/反射 双侧正常
- 核心: 俯桥 50s, 侧桥 左25s / 右28s (轻度弱)
- 5TSTS: 8.2s (正常)

## 影像学
未做 (NICE: 无红旗 → 不推荐影像学)

## 红旗筛查
马尾/肿瘤/感染/骨折/炎性/脊髓: ❌ 均阴性

## 黄旗筛查
恐惧回避: 🟢 低 | 灾难化: 🟢 低
情绪: 🟢 无抑郁 | 工作: 🟢 满意

## 风险分层: 🟢 低风险
> 急性首发作 + 无红旗 + 低黄旗 + 轻度残疾`,
  },
  {
    id: 'CLBP-002',
    diagnosis: 'CLBP',
    preview: '42岁男性办公室职员，慢性下背痛26周伴高恐惧回避。ODI 34%，PCS 32，TSK 28，恐惧-回避循环为核心维持因素。',
    content: `---
id: CLBP-002
type: chronic_lbp_high_fear_avoidance
age: 45
sex: F
diagnosis: 慢性非特异性下背痛+高恐惧回避
odi: 34
fabq_w: 28
pcs: 32
duration_weeks: 26
pain_vas: 7
red_flags: none
yellow_flags: [catastrophizing, fear-avoidance, depression]
risk_level: 🔴
interventions: [PNE, CBT, graded_exposure, core_stability]
outcome: not_started
---
# CLBP-002 · 慢性下背痛-高恐惧回避-中度残疾

## 基本信息
- 性别: 男 | 年龄: 42岁 | BMI: 28.2 | 职业: 办公室职员 (久坐)
- 发病: 6月前搬重物后急性发作 → 逐渐慢性化 | 既往发作: 2次 (近5年)
- 目前工作状态: 兼职 (因疼痛减少工作时间), 离岗 2月 (累计)

## 疼痛特征
- 部位: 下腰段 (L4-L5 水平, 中线偏右), 偶向右髋区放散 (非皮节)
- VAS: 静息 2/10, 活动 6/10, 久坐后 7/10
- 性质: 钝痛+僵硬感, 偶有"撕裂感" | DN4: 1/10 (非神经病理性)
- 加重: 久坐 (> 20min), 弯腰, 搬物, 晨起 (30min)
- 缓解: 躺下, 热敷, 短暂的按摩后

## 评估量表
- ODI: 34% (中度残疾)
- RMDQ: 11/24
- FABQ-W: 28/42 (>15 = 高工作恐惧回避 🔴)
- FABQ-PA: 18/24 (>15 = 高活动恐惧回避 🔴)
- PCS: 32/52 (≥30 = 临床灾难化 🔴)
- TSK-11: 28/44 (>26 = 高度运动恐惧 🔴)
- PHQ-9: 7/27 (轻度抑郁 🟡)
- PSEQ: 26/60 (<30 = 低自我效能 🔴)

## 体格检查
- 腰椎 ROM: 屈曲 35° (显著受限), 伸展 20°, 侧屈 各15°
- 患者对屈曲表现出明显恐惧: "我不敢弯 — 医生说我有椎间盘凸出"
- 屈曲时过度保护性脊柱旁肌痉挛
- SLR: 双侧 75° (阴性)
- 神经学: 感觉/肌力/反射 双侧正常
- 核心: 俯桥 18s (极度弱), 侧桥 左右各 10s
- 5TSTS: 12.8s (轻度延迟)

## 影像学
MRI (外院): L4-L5椎间盘退变 Pfirrmann Ⅲ级, 轻度椎间盘膨出 (2mm), 无神经根受压
X线: 腰椎生理曲度变直

## 红旗筛查
马尾/肿瘤/感染/骨折/炎性/脊髓: ❌ 均阴性

## 黄旗筛查
恐惧回避信念 (FABQ-W/PA): 🔴 高风险
疼痛灾难化 (PCS): 🔴 临床灾难化
运动恐惧 (TSK): 🔴 高度
情绪 (PHQ-9): 🟡 轻度抑郁
低自我效能 (PSEQ): 🔴 不利预后
工作满意度: 🟡 低 | 离岗: 🔴 2月

## 归因问题
患者反复提及: "MRI医生说我有椎间盘凸出，我怕再搬东西会加重"
→ 影像学恐吓 + 生物医学归因 → 恐惧-回避核心维持因素

## 风险分层: 🔴 高危 (高恐惧回避 + 灾难化 + 离岗 + 既往发作)
> 核心问题: 疼痛灾难化→恐惧回避→活动减少→功能退化→疼痛持续 (经典恐惧-回避循环)`,
  },
  {
    id: 'CLBP-003',
    diagnosis: 'CLBP',
    preview: '48岁女性超市理货员，L5-S1椎间盘突出伴右侧L5神经根病。腿痛>腰痛，SLR阳性，右踇长伸肌肌力MRC 4/5。',
    content: `---
id: CLBP-003
type: lbp_with_radiculopathy
age: 52
sex: M
diagnosis: 腰椎间盘突出伴L5神经根病
odi: 42
fabq_w: 18
pcs: 20
duration_weeks: 8
pain_vas: 8
red_flags: none
yellow_flags: [moderate_fear]
risk_level: 🟡
interventions: [McKenzie_DP, neural_mobilization, core_stability]
outcome: not_started
---
# CLBP-003 · 下背痛+坐骨神经痛-神经根受累

## 基本信息
- 性别: 女 | 年龄: 48岁 | BMI: 25.8 | 职业: 超市理货员 (重复弯腰+搬运)
- 发病: 3月前逐渐加重 | 既往发作: 1次 (2年前, 自行缓解)
- 目前工作状态: 离岗 1月

## 疼痛特征
- 部位: 下腰段 (L5-S1 水平) + 放射至**右下肢外侧、足背、拇趾** (L5皮节)
- VAS: 腰 4/10, 腿 7/10 (腿痛 > 腰痛)
- 性质: 烧灼样 + 电击感 + 针刺感 (右小腿外侧) | DN4: 6/10 (≥4 = 神经病理性 🔴)
- 加重: 久坐 (> 10min), 咳嗽/喷嚏, 弯腰, 步行 > 100m
- 缓解: 躺平, 右侧卧位

## 评估量表
- ODI: 42% (重度残疾)
- RMDQ: 16/24
- FABQ-W: 22/42 | FABQ-PA: 14/24
- PCS: 25/52 (亚临床灾难化)
- PHQ-9: 5/27 (轻度)
- PSEQ: 34/60

## 体格检查
- 腰椎 ROM: 屈曲 25° (极度受限 — 加重腿痛)
- SLR: 右侧 35° (+), 左侧 75° (−) — 右SLR阳性 🔴
- 交叉SLR: 阳性 (左SLR→右腿痛)
- 神经学:
  - 感觉: 右足背、拇趾触觉↓ (L5皮节)
  - 肌力: 右侧踇长伸肌 MRC 4/5 (L5肌节) 🔴
  - 反射: 双侧跟腱反射对称 (+)
- 5TSTS: 14.5s (显著延迟 — 腿痛限制)

## 影像学
MRI (L4-S1): L5-S1椎间盘右后外侧突出 (6mm), 压迫右侧L5神经根
与临床症状/体征一致 (皮节 L5 + SLR+ + 肌力↓)

## 红旗筛查
马尾: ❌ (无鞍区麻木/尿潴留)
感染/肿瘤/骨折/炎性: ❌
脊髓压迫: ❌

## 黄旗筛查
恐惧回避: 🟡 中 (FABQ-W 22) | 灾难化: 🟡 中 (PCS 25)
情绪: 🟢 轻度 | 工作: 🔴 重体力需求

## 风险分层: 🔴 高危 (神经根受累 + 重度残疾 + 重体力工作)
> 核心: L5-S1 LDH + 右侧L5神经根病, SLR(+) + 肌力↓, DN4确认神经病理性`,
  },
  {
    id: 'CLBP-004',
    diagnosis: 'CLBP',
    preview: '55岁男性建筑工人，腰椎融合术后复发慢性疼痛综合征，病程2年。ODI 62%，严重心理社会因素+工伤诉讼+阿片依赖。',
    content: `---
id: CLBP-004
type: chronic_lbp_post_surgery_very_high_risk
age: 58
sex: M
diagnosis: 腰椎术后复发+慢性疼痛综合征
odi: 62
fabq_w: 35
pcs: 42
duration_weeks: 104
pain_vas: 9
red_flags: none
yellow_flags: [severe_catastrophizing, severe_fear_avoidance, severe_depression, litigation]
risk_level: 🔴🔴
interventions: [MDT, FRP, CBT, PNE, pain_management]
outcome: ongoing
---
# CLBP-004 · 慢性下背痛-术后复发-极高风险

## 基本信息
- 性别: 男 | 年龄: 55岁 | BMI: 31.4 | 职业: 建筑工人 (重体力, 已离岗18月)
- 手术史: L4-L5腰椎融合术 (2年前), 术后初期好转6月, 后逐渐复发
- 目前工作状态: 长期离岗 (18月), 涉及工伤赔偿诉讼 🔴

## 疼痛特征
- 部位: 下腰段弥漫性 (L3-S1) + 双髋牵涉痛, 偶有双侧小腿外侧放射 (非皮节)
- VAS: 静息 4/10, 站立 > 10min → 8/10, 行走 > 200m → 9/10
- 性质: 深部酸痛+僵硬+偶有"电击" | DN4: 3/10 (不确定)
- 加重: 任何身体活动, 久站, 行走, 情绪低落时
- 缓解: 躺平 + 阿片药物 (曲马多), 但仅短期

## 评估量表
- ODI: 62% (极重度/失能)
- RMDQ: 20/24
- FABQ-W: 36/42 (极度工作恐惧 🔴)
- FABQ-PA: 22/24 (极度活动恐惧 🔴)
- PCS: 42/52 (严重灾难化 🔴)
- TSK-17: 48/68 (极度运动恐惧 🔴)
- PHQ-9: 16/27 (中重度抑郁 🔴)
- PSEQ: 14/60 (极低自我效能 🔴)

## 药物
- 当前: 曲马多 100mg qid (已服用 12月) → 阿片依赖风险 🔴
- 既往尝试: 加巴喷丁 (嗜睡不耐受), NSAIDs (GI反应停用)

## 体格检查
- 腰椎 ROM: 各方向均严重受限 (患者因恐惧拒绝完成终末范围)
- Waddell 非器质性体征: 5/5 (+) → 提示显著心理社会因素
- SLR: 双侧 50° (主诉"剧痛", 但无明确神经体征)
- 神经学: 感觉/肌力/反射 双侧正常
- 5TSTS: 22s (严重延迟, 但疼痛主诉 > 肌力不足)

## 影像学
MRI (6月前): L4-L5术后改变, 相邻节段 L3-L4轻度退变, 无显著狭窄/突出
X线: 融合器位置良好, 无松动

## 红旗筛查
感染/肿瘤/急性骨折: ❌
马尾/脊髓: ❌
相邻节段骨折: ❌ (MRI 6月前已排除)

## 黄旗筛查
恐惧回避: 🔴 极度 | 灾难化: 🔴 严重
抑郁: 🔴 中重度 | 自我效能: 🔴 极低
工作: 🔴 离岗18月 + 赔偿诉讼 → 极低RTW概率
阿片依赖风险: 🔴 (曲马多 12月)

## 风险分层: 🔴 极高风险 (极度失能 + 高恐惧 + 高灾难化 + 抑郁 + 长期离岗 + 赔偿诉讼 + 阿片依赖)
> 核心: 已从"背部问题"演变为"慢性疼痛综合征 + 心理社会显著 + 医源性(阿片) + 社会(诉讼)"`,
  },
  {
    id: 'CLBP-005',
    diagnosis: 'CLBP',
    preview: '36岁女性护士，慢性下背痛20周伴右侧SIJ功能障碍。SIJ激发簇3/4阳性，右侧髂骨前旋，排除椎间盘源性。',
    content: `---
id: CLBP-005
type: clbp_with_sij_dysfunction
age: 36
sex: F
diagnosis: 慢性下背痛伴右侧SIJ功能障碍
odi: 32
fabq_w: 22
pcs: 18
duration_weeks: 20
pain_vas: 6
red_flags: none
yellow_flags: [moderate_fear_avoidance]
risk_level: 🟡
interventions: [SIJ_MET, core_stability, PNE, gait_retraining]
sij_tests: {thigh_thrust: true, distraction: true, compression: false, sacral_thrust: true, cluster: 3}
outcome: not_started
---

# CLBP-005 · 慢性下背痛伴右侧SIJ功能障碍

## 基本信息
- 性别: 女 | 年龄: 36岁 | BMI: 23.5 | 职业: 护士 (长时间站立)
- 发病: 5月前无明显诱因逐渐加重 | 既往: 2次下背痛发作
- 加重因素: 单腿站立(右), 翻身, 上下车, 久站

## 疼痛特征
- 部位: 右侧PSIS区域 + 臀部深层, 偶向腹股沟放射
- VAS: 静息2, 活动6 | DN4: 2/10
- SIJ激发簇: Thigh Thrust(+) Distraction(+) Sacral Thrust(+) Compression(−) → 3/4 +

## 评估量表
- ODI: 32% | FABQ-W: 22 | PCS: 18
- 右侧Stork测试: +
- 长坐测试: 右侧长→短 (提示髂骨前旋)
- PSIS: 右侧高 | ASIS: 右侧低

## 功能障碍分型 → 右侧髂骨前旋

## 关键决策
- McKenzie筛查无中心化 → 排除纯椎间盘源性
- SIJ激发3/4阳性 → +LR 4.29 → 高度提示SIJ源性
- 推荐: Gibbons MET 髂骨前旋矫正 + Kisner核心稳定训练`,
  },
  {
    id: 'NP-001',
    diagnosis: 'NP',
    preview: '28岁女性设计师，慢性机械性颈痛4月，姿势相关(久坐电脑前)。NDI 28%，颈深屈肌耐力显著弱(Jull 8s)。',
    content: `---
id: NP-001
type: chronic_mechanical_neck_pain
age: 40
sex: F
diagnosis: 慢性机械性颈痛 (姿势相关)
ndi: 28
pain_vas: 5
duration_weeks: 24
red_flags: none
yellow_flags: [moderate_fear]
risk_level: 🟡
interventions: [CCF_training, cervicothoracic_mobilization, scapular_stability]
outcome: not_started
---
# NP-001 · 慢性机械性颈痛-姿势相关

## 基本信息
- 性别: 女 | 年龄: 28岁 | BMI: 22.5 | 职业: 设计师 (电脑前 8-10h/天)
- 发病: 渐進性加重 4月 | 既往: 偶有颈酸 (1年内), 首次持续
- 工作状态: 继续工作, 但颈痛影响专注力

## 疼痛特征
- 部位: 颈后部 (C4-C7) + 双侧上斜方肌, 偶至上背 (肩胛内侧)
- 放射: 无上肢放射 (非神经根性)
- VAS: 久坐后 6/10, 晨起 3/10, 夜间 1/10
- 性质: 酸痛+僵硬+沉重感 | DN4: 1/10
- 加重: 电脑前 > 1h, 低头看手机, 阅读
- 缓解: 颈部活动、热敷、休息

## 评估量表
- NDI: 28% (中度残疾)
- FABQ-PA: 10/24 | PCS: 15/52
- PHQ-9: 3/27 | PSEQ: 42/60

## 体格检查
- 颈椎 ROM: 屈曲 40°, 伸展 35° (轻微受限)
- 旋转: 右侧 55°, 左侧 50° (轻度不对称)
- 颈深屈肌耐力: Jull 测试 22mmHg × 8s (显著弱 — 正常 ≥ 10s @ 26-30mmHg)
- Spurling: 阴性
- 上胸椎活动度: 旋转 双侧 ↓

## 红旗: ❌ 均阴性 | 黄旗: 🟢 低

## 风险分层: 🟢 低风险
> 姿势相关机械性颈痛 + 颈深屈肌弱 + 上胸椎活动度↓`,
  },
  {
    id: 'NP-002',
    diagnosis: 'NP',
    preview: '52岁男性货车司机，C5-C6椎间盘突出伴C6神经根病。Spurling阳性，上肢放射VAS 8/10，肱二头肌MRC 4/5。',
    content: `---
id: NP-002
type: neck_pain_with_radiculopathy_C7
age: 48
sex: M
diagnosis: 颈椎间盘突出伴C7神经根病
ndi: 38
pain_vas: 7
duration_weeks: 6
red_flags: none
yellow_flags: none
risk_level: 🟡
interventions: [neural_mobilization, cervical_traction, CCF_training]
outcome: not_started
---
# NP-002 · 颈痛+放射痛-神经根受累

## 基本信息
- 性别: 男 | 年龄: 52岁 | BMI: 26.8 | 职业: 货车司机 (长时间驾驶)
- 发病: 晨起后突发颈痛+右上肢放射痛 6周
- 工作状态: 离岗 4周 (无法安全驾驶)

## 疼痛特征
- 部位: 右颈 (C5-C7) + 放射至**右肩外侧、前臂桡侧、拇指食指** (C6皮节)
- VAS: 颈 3/10, 上肢放射 8/10
- 性质: 烧灼感+电击感+麻木 | DN4: 7/10 🔴
- 加重: 颈后伸+右侧屈 (Spurling+), 驾驶, 咳嗽
- 缓解: 右上肢举过头顶 (Bakody征)

## 评估量表
- NDI: 44% (重度)
- PCS: 22/52 | FABQ-PA: 12/24
- PHQ-9: 6/27

## 体格检查
- Spurling: 右侧阳性 (颈后伸+右侧屈→右上肢放射痛) 🔴
- 神经学:
  - 感觉: 右前臂桡侧、拇指触觉↓ (C6)
  - 肌力: 右肱二头肌 MRC 4/5 (C6), 右腕伸肌 4/5
  - 反射: 右肱桡肌反射 ↓
- 颈深屈肌: 测试加重疼痛未完成

## 影像学
MRI (C3-T1): C5-C6右后外侧椎间盘突出 (4mm), 压迫右侧C6神经根

## 红旗: ❌ | 黄旗: 🟡 中

## 风险分层: 🔴 高危 (神经根病 + 重度NDI + 肌力↓ + 离岗)
> C6神经根病 (C5-C6 LDH), DN4+Spurling+MRI 三者一致`,
  },
  {
    id: 'NP-003',
    diagnosis: 'NP',
    preview: '3周前追尾事故后挥鞭伤，WAD II级(疼痛+ROM受限)。早期活动vs颈托，PNE解释疼痛≠组织损伤。',
    content: `---
id: NP-003
type: whiplash_associated_disorder_grade2
age: 28
sex: F
diagnosis: 挥鞭伤相关疾病 WAD II级
ndi: 34
pain_vas: 6
duration_weeks: 3
red_flags: none (颈椎X线/CT已排除骨折)
yellow_flags: [moderate_fear, acute_stress]
risk_level: 🟡
interventions: [CCF_training, cervicothoracic_mobilization, PNE, graded_activity]
outcome: improving
---
# NP-003 · 挥鞭伤后颈痛 (WAD II)
- 机制: 3周前追尾事故
- WAD分级: II级 (疼痛+ROM受限, 无神经体征)
- 关键: 早期活动 vs 颈托 (Kisner: 避免长期颈托)
- PNE重要: 解释疼痛≠组织损伤 (fear-avoidance)
- 预后: 多数6-12周恢复, 10-20%慢性化`,
  },
  {
    id: 'KOA-001',
    diagnosis: 'KOA',
    preview: '58岁女性小学教师，双膝骨关节炎(K-L II级)2年，超重(BMI 29.8)。WOMAC 31%，主要干预因子为减重和股四头肌强化。',
    content: `---
id: KOA-001
type: knee_oa_mild
age: 55
sex: F
diagnosis: 双膝骨关节炎 (K-L II级)
bmi: 29.5
womac: 35
pain_vas: 5
duration_weeks: 52
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [low_impact_aerobic, quad_strengthening, weight_management]
outcome: not_started
---
# KOA-001 · 膝骨关节炎-轻度-超重

## 基本信息
- 性别: 女 | 年龄: 58岁 | BMI: 29.8 | 职业: 小学教师 (站立工作)
- 病程: 双膝疼痛 2年, 右膝重于左膝
- 工作状态: 继续工作, 但站立 > 2h后疼痛明显

## 疼痛特征
- 部位: 双膝内侧关节线, 右侧较重
- VAS: 久站后 5/10, 上楼梯 6/10, 下楼 7/10, 休息 1/10
- 性质: 钝痛+僵硬 (晨僵 15min, < 30min = 机械性)
- 加重: 久站、上下楼、下蹲 (终末范围)
- 缓解: 休息、热敷
- DN4: 0/10

## 评估量表
- WOMAC: 疼痛 35% / 僵硬 25% / 功能 30% | 总分 31%
- PCS: 14/52 (低) | FABQ-PA: 7/24 (低)
- PHQ-9: 2/27 | PSEQ: 44/60

## 体格检查
- 膝关节 ROM: 右膝屈曲 130° (-10°), 伸展 0° (正常)
- 关节线压痛: 内侧双侧 (+)
- 股四头肌力: 右MRC 4/5, 左4+/5 (轻度弱)
- 腘绳肌柔韧: 双侧 ↓ (膕角 60°)
- 无关节积液、无不稳

## 影像学
X线: 双膝内侧间室关节间隙轻度狭窄 (K/L 2级), 骨赘 (+)

## 红旗: ❌ | 黄旗: 🟢 低

## 风险分层: 🟢 轻度KOA, 主要可干预因子: BMI + 股四头肌力弱
> K/L 2 + WOMAC 31% + BMI ↑ + 股四头肌弱`,
  },
  {
    id: 'KOA-002',
    diagnosis: 'KOA',
    preview: '68岁男性退休工人，右膝重度骨关节炎(K-L IV级)预TKA。内翻畸形12°，夜间痛，保守治疗用尽。',
    content: `---
id: KOA-002
type: knee_oa_severe_pre_tka
age: 68
sex: F
diagnosis: 右膝重度骨关节炎 (K-L IV级) 预TKA
womac: 72
pain_vas: 8
duration_weeks: 260
red_flags: none
yellow_flags: [depression]
risk_level: 🔴
interventions: [prehab, aquatic_exercise, quad_strengthening, gait_aid]
outcome: awaiting_surgery
---
# KOA-002 · 膝骨关节炎-重度-预关节置换

## 基本信息
- 性别: 男 | 年龄: 68岁 | BMI: 32.5 | 职业: 退休 (前工厂工人)
- 病程: 右膝疼痛 8年, 进行性加重, 近1年急剧恶化
- 合并: 高血压、2型糖尿病 (HbA1c 7.8%)

## 疼痛特征
- 部位: 右膝内侧间室 + 髌后, 夜间痛 (惊醒) 🔴
- VAS: 日常活动 6/10, 夜间 5/10, 行走 > 100m → 8/10
- 性质: 深部钝痛+偶有急性锐痛
- 加重: 任何负重活动, 久站, 夜间, 天气变化
- 缓解: 坐/躺 (不完全), 对乙酰氨基酚 (仅短期轻度缓解, 效果差)
- DN4: 1/10

## 评估量表
- WOMAC: 疼痛 65% / 僵硬 55% / 功能 60% | 总分 61% (重度)
- PCS: 28/52 (亚临床灾难化) | FABQ-PA: 16/24 (轻度恐惧)
- PHQ-9: 8/27 (轻度抑郁) | PSEQ: 32/60

## 体格检查
- 膝关节 ROM: 屈曲 95° (显著受限 — -40°), 伸展 5° (屈曲挛缩)
- 内翻畸形: 目视可见 (~12°) 🔴
- 关节线压痛: 内侧强阳性 + 髌后
- 股四头肌: MRC 3+/5 (显著弱 → 萎缩可见)
- 步态: 避痛步态 + 躯干左倾 (减少右膝负荷)
- 5TSTS: 19s (极度延迟)
- 6MWT: 285m (显著受限, 正常 ~500m)

## 影像学
X线: 右膝内侧间室关节间隙消失 (骨对骨), 内翻 12°,
     K/L 4级 🔴, 骨赘大量, 软骨下硬化 + 囊肿

## 既往治疗
- 运动: 曾尝试但疼痛→早期放弃 (恐惧回避)
- 口服 NSAIDs: 双氯芬酸 有效, 但因高血压+DM 停用 (GP建议)
- 关节内激素注射: 2次 (最近1次: 3月前有效3周, 效果递减)
- 关节内 HA: 1年前 1疗程, 效果 < 3月
- 体重: 近1年↑ 4kg (因活动减少)

## 红旗: ❌ | 黄旗: 🟡 (恐惧回避轻度 + PCS边缘)

## 关节置换评估指征:
- ✅ K/L 4 + 骨对骨
- ✅ 保守治疗 ≥ 6月无效 (NSAIDs停用/激素效果递减/运动不能)
- ✅ WOMAC ≥ 50%
- ✅ 夜间痛 (重要置换指征)
- ⚠️ BMI 32.5 — 建议术前减重 (但不应因此无限制延迟手术)

## 风险分层: 🔴 重度KOA, 保守治疗已用尽, 达关节置换指征
> 建议: 术前康复 (股四头肌预康复 + 减重) → 关节置换 → 术后康复`,
  },
  {
    id: 'KOA-003',
    diagnosis: 'KOA',
    preview: '72岁女性右膝TKA术后4周。伸膝-8°(目标0°)，屈膝85°(目标110°+)，NMES辅助股四头肌激活。',
    content: `---
id: KOA-003
type: knee_post_tka_rehab
age: 72
sex: F
diagnosis: 右膝TKA术后4周
womac: 50
pain_vas: 4
rom_flexion: 85
rom_extension: -8
duration_weeks: 4
red_flags: none
yellow_flags: [fear_of_movement]
risk_level: 🟡
interventions: [ROM_aggressive, quad_activation, gait_retraining, edema_management]
outcome: in_rehab
---
# KOA-003 · TKA术后康复
- 障碍: 伸膝-8° (目标0°), 屈膝85° (目标110°+)
- 股四头肌激活: NMES辅助 + 等长 → 闭链
- Kisner Ch 21: 术后限制+TKA特异性运动
- 关键目标: 4周内伸膝完全 → 行走无跛行 → 上下楼`,
  },
  {
    id: 'SP-001',
    diagnosis: 'SP',
    preview: '45岁男性油漆工，右肩袖肌腱病+肩峰下撞击5月。疼痛弧60-120°，Neer/Hawkins阳性，肩胛运动节律异常。',
    content: `---
id: SP-001
type: rotator_cuff_tendinopathy_with_impingement
age: 42
sex: M
diagnosis: 右肩袖肌腱病+肩峰下撞击
pain_vas: 6
dash_score: 38
duration_weeks: 16
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [scapular_stability, rotator_cuff_eccentric, postural_correction]
outcome: not_started
---
# SP-001 · 肩袖肌腱病+肩峰下撞击

## 基本信息
- 性别: 男 | 年龄: 45岁 | BMI: 25.2 | 职业: 油漆工 (反复举手过头)
- 发病: 右肩渐进性疼痛 5月, 无明确创伤
- 工作状态: 减少工时 (无法做举高手臂的工作)

## 疼痛特征
- 部位: 右肩前外侧 (三角肌附着区), 肩峰下
- VAS: 举手过头 7/10, 夜间侧卧右侧 6/10 (惊醒), 休息 1/10
- 性质: 钝痛+偶有尖锐 | 疼痛弧: 60-120° 外展
- 加重: 举过头顶、够取高处物品、夜间侧卧
- DN4: 0/10

## 评估量表
- QuickDASH: 42% (中度上肢残疾)
- PCS: 11/52 | FABQ: N/A (上肢) | PHQ-9: 2/27

## 体格检查
- 主动ROM: 外展 120° (疼痛弧 60-120°), 屈曲 130° (终末痛)
- 被动ROM: 外展 170° — 主动 < 被动 (疼痛限制主动, 非僵硬)
- Neer征: + (被动屈曲→痛)
- Hawkins-Kennedy: + (内旋时痛)
- 空罐试验 (Jobe): + (外展90°+内旋, 抗阻→痛+弱)
- 外旋抗阻: 痛但有力 (冈下肌尚可)
- 肩胛骨: 运动节律异常 (上臂外展时过早耸肩)

## 影像学
超声: 冈上肌腱病 (肌腱增厚+低回声, 无全层撕裂), 肩峰下滑囊增厚
X线: 肩峰形态 Ⅱ型 (弯曲), 无钙化

## 红旗: ❌ | 黄旗: 🟢 低

## 风险分层: 🟡 中 (中度功能受限 + 工作需要举手过头)
> 冈上肌腱病 + 肩峰下撞击 (Neer+, Hawkins+, 疼痛弧+, US确认)`,
  },
  {
    id: 'SP-002',
    diagnosis: 'SP',
    preview: '52岁女性会计，冻结肩(粘连性关节囊炎)II期4月，合并2型糖尿病。外旋仅10°，QuickDASH 52%。',
    content: `---
id: SP-002
type: adhesive_capsulitis_phase2
age: 55
sex: F
diagnosis: 冻结肩 (粘连性关节囊炎) II期
dash_score: 52
pain_vas: 7
duration_weeks: 20
rom_er: 15
rom_abd: 60
red_flags: none
yellow_flags: [catastrophizing]
risk_level: 🟡
interventions: [joint_mobilization_III_IV, MET, stretching, PNE]
outcome: improving
---
# SP-002 · 冻结肩 (粘连性关节囊炎) Ⅱ期

## 基本信息
- 性别: 女 | 年龄: 52岁 | BMI: 24.0 | 职业: 会计 (久坐)
- 病史: 糖尿病 (2型, 5年, HbA1c 7.2%)
- 发病: 左肩渐进性僵硬 4月, 最初轻微疼痛→逐渐僵硬加剧
- 工作状态: 继续工作, 但穿衣/够物困难

## 疼痛特征
- 部位: 左肩弥漫性 (三角肌区+上臂), 夜间痛显著
- VAS: 夜间 7/10 (惊醒多次), 活动终末 8/10, 休息 4/10
- 性质: 深部钝痛+终末锐痛
- 加重: 任何方向终末范围, 夜间卧床, 突然牵拉
- DN4: 2/10

## 评估量表
- QuickDASH: 52% (重度上肢残疾)
- PCS: 24/52 (亚临床灾难化) | PHQ-9: 5/27
- PSEQ: 35/60

## 体格检查
- 主动ROM = 被动ROM (关节囊限制, 非疼痛限制)
  - 屈曲: 主动 85° / 被动 90°
  - 外展: 主动 60° / 被动 65°
  - 外旋 (0°位): 主动 5° / 被动 10° 🔴 (标志性 — 最早最重受限)
  - 内旋: 手只能达髋 (无法达腰/背)
- 被动终末感觉: 硬/囊性抵抗 (非疼痛痉挛)
- 肩胛骨: 明显过早运动 (代偿肩胛胸廓运动)
- Neer/Hawkins: 阴性 (非撞击)

## 影像学
X线: 关节间隙正常, 无骨赘/钙化 → 排除了OA和钙化性肌腱炎
超声: 肩袖完整, 无滑囊增厚 → 排除肩袖撕裂

## 诊断: 冻结肩 Ⅱ期 (冻结期) — 基于:
- 主动 = 被动ROM受限 (关节囊模式 — 外旋>外展>内旋)
- 糖尿病共病 (冻结肩风险 ↑ 5-10倍)
- X线+US 排除了OA/肩袖撕裂/钙化
- 渐进性起病 4月 (Ⅰ期疼痛→Ⅱ期冻结)

## 红旗: ❌ | 黄旗: 🟡 中

## 风险分层: 🟡 中 (重度功能受限, 但冻结肩预后良好 — 大多自愈)
> 冻结肩 Ⅱ期 + DM → 预期病程: 12-18月自愈, 但可加速恢复`,
  },
  {
    id: 'SP-003',
    diagnosis: 'SP',
    preview: '22岁男性足球守门员，右肩Bankart修复术后8周(5次脱位史)。术后分阶段康复，外旋末端保护至12周。',
    content: `---
id: SP-003
type: shoulder_anterior_instability
age: 22
sex: M
diagnosis: 右肩前方不稳 (Bankart修复术后8周)
pain_vas: 3
dash_score: 30
duration_weeks: 8
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [scapular_stability, rotator_cuff_strengthening, proprioception, graded_return_to_sport]
outcome: in_rehab
---
# SP-003 · 肩关节不稳术后
- 术前: 5次脱位, 足球守门员
- 手术: 关节镜下Bankart修复
- Netter: Apprehension +LR 20-39
- Kisner Ch 17: 术后分阶段康复
- 关键: 外旋末端保护至12周
- 回归运动目标: 6月 (参照Kisner Ch 17进展标准)`,
  },
  {
    id: 'FM-001',
    diagnosis: 'FM',
    preview: '38岁女性行政人员，纤维肌痛4年，广泛性疼痛+中枢敏化。WPI 12，SSS 8，符合ACR 2016标准。',
    content: `---
id: FM-001
type: fibromyalgia
age: 38
sex: F
diagnosis: 纤维肌痛 (ACR 2016标准)
odi: 28
fabq_w: 22
pcs: 28
duration_weeks: 156
pain_vas: 7
wpi: 14
sss: 8
red_flags: none
yellow_flags: [catastrophizing, moderate_depression]
risk_level: 🟡
interventions: [aquatic_exercise, CBT, PNE, low_intensity_aerobic]
outcome: not_started
---
# FM-001 · 纤维肌痛-广泛性疼痛+中枢敏化

## 基本信息
- 性别: 女 | 年龄: 38岁 | BMI: 26.4 | 职业: 行政人员
- 病程: 广泛性疼痛 4年, 多次就诊 ("全身都疼"), 既往诊断"不明确"
- 工作状态: 兼职 (全职→兼职因疲劳+疼痛)

## 疼痛特征
- 部位: 广泛性 — 颈、双肩、上背、下腰、双髋、双膝 (> 5区域)
- VAS: 一般 5/10, 疲劳后 8/10, 情绪波动后 7/10
- 性质: 弥漫性钝痛+烧灼感+僵硬+触痛
- 伴随: 显著疲劳 (非恢复性睡眠), "脑雾"(注意力/记忆力↓),
        腹痛 (IBS-like), 头痛
- 加重: 压力/情绪波动、天气变化、过度活动 (后一天恶化)
- 缓解: 轻度活动 (后短期缓解), 温水浴

## 评估量表
- 广泛疼痛指数 (WPI): 12/19 (≥ 7 = FM 标准)
- 症状严重度 (SSS): 8/12 (≥ 5 = FM 标准)
- **WPI ≥ 7 + SSS ≥ 5 → 符合 ACR 2016 FM 标准** ✅
- CSI (中枢敏化量表): 52/100 (≥ 40 = 中枢敏化 🔴)
- PCS: 38/52 (严重灾难化 🔴)
- FABQ-PA: 20/24 (高恐惧回避 🔴)
- PHQ-9: 14/27 (中度抑郁 🔴)
- GAD-7: 12/21 (中度焦虑 🔴)
- PSEQ: 18/60 (极低自我效能 🔴)
- SF-36: 躯体 28 / 心理 32 (均显著↓)

## 体格检查
- 18压痛点: 14/18 阳性 (ACR 1990标准 ≥ 11)
- ROM: 各关节无活动受限 (与疼痛主诉不平行)
- 神经学: 感觉/肌力/反射 全部正常
- 无关节肿胀/红热 (排除炎性关节炎)

## 实验室 (全部正常 — 排除其他)
- ESR: 8 / CRP: 3 (正常 — 排除炎性)
- RF/抗CCP: 阴性 (排除RA)
- TSH: 2.1 (正常 — 排除甲减)
- 25(OH)D: 62 nmol/L (轻度偏低, 不解释症状完全)
- ANA: 阴性

## 既往治疗失败经历
- NSAIDs (无效)
- 物理治疗: 2次 (均因运动后加重→放弃 → 恐惧回避强化)
- 针灸/按摩: 短期缓解，无持久效果
- 多种医生就诊 (骨科/神经内科/风湿科 — 均说"没什么大问题",
  导致患者更加无助/愤怒)

## 红旗: ❌ | 黄旗: 🔴 极高 (灾难化+恐惧+抑郁+焦虑+低效能)

## 风险分层: 🔴 极高风险
> FM + 中枢敏化 + 严重心理社会 + 治疗失败循环 + 长期失能
> 核心: 需要用 PNE 重构认知 + CBT/ACT + 分级运动 (极低起点) + MDT`,
  },
  {
    id: 'FM-002',
    diagnosis: 'FM',
    preview: '44岁女性重度纤维肌痛，病程5年。WPI 17，SSS 9，合并慢性疲劳/睡眠障碍/IBS。水中运动首选。',
    content: `---
id: FM-002
type: fibromyalgia_severe
age: 44
sex: F
diagnosis: 重度纤维肌痛 (WPI 17, SSS 9)
odi: 56
fabq_w: 34
pcs: 40
duration_weeks: 260
pain_vas: 9
red_flags: none
yellow_flags: [severe_catastrophizing, severe_depression, severe_fear_avoidance, poor_sleep]
risk_level: 🔴🔴
interventions: [aquatic_exercise, CBT_intensive, PNE, graded_aerobic, sleep_hygiene, MDT]
outcome: ongoing
---
# FM-002 · 重度纤维肌痛
- WPI: 17点, SSS: 9分 → ACR 2016确诊
- 合并: 慢性疲劳, 睡眠障碍, IBS
- 关键: 避免过度 → 低强度开始 → 渐进
- Kisner Ch 9: 水中运动为首选有氧模式
- 药物: 度洛西汀60mg + 普瑞巴林300mg (检查相互作用)`,
  },
  {
    id: 'MPS-001',
    diagnosis: 'MPS',
    preview: '35岁男性程序员，右上背+肩颈区肌筋膜疼痛3月。活跃TrP(上斜方肌+肩胛提肌)+头部前倾姿势+圆肩。',
    content: `---
id: MPS-001
type: myofascial_pain_trapezius
age: 29
sex: F
diagnosis: 肌筋膜疼痛综合征 (斜方肌+肩胛提肌触发点)
pain_vas: 6
duration_weeks: 12
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [trigger_point_release, MET, stretching, posture_correction]
outcome: not_started
---
# MPS-001 · 肌筋膜疼痛综合征-斜方肌+肩胛提肌

## 基本信息
- 性别: 男 | 年龄: 35岁 | BMI: 23.7 | 职业: 程序员 (久坐, 高压力)
- 发病: 右上背+肩颈区疼痛 3月, 近期加重 (项目赶工)
- 工作状态: 继续工作 (但疼痛干扰注意力和睡眠)

## 疼痛特征
- 部位: 右侧上斜方肌 + 肩胛提肌 + 右颞部 (牵涉痛)
- VAS: 久坐后 7/10, 压力大时 8/10, 按摩后 2/10 (暂时)
- 性质: 深部酸痛+紧绷感+"像有结", 触压时尖锐
- 模式: 下午/晚上 > 晨起
- 触发因素: 长时间电脑、压力、疲劳
- 缓解: 按摩/按压(短期)、热水淋浴

## 评估量表
- NDI: 22% (中度)
- PCS: 16/52 | PHQ-9: 4/27
- PSEQ: 41/60

## 体格检查
- **触发点 (TrP) 检查**:
  - 右侧上斜方肌: 2个活跃TrP — 触压→痛(7/10) + 右颞部牵涉痛
  - 右侧肩胛提肌: 1个活跃TrP — 触压→局部痛+右枕部牵涉
  - 右侧菱形肌: 1个潜伏TrP — 触压→局部钝痛
- 颈椎 ROM: 右侧屈轻微受限 (斜方肌紧张), 其他正常
- Spurling: 阴性 (排除神经根)
- 颈深屈肌: 中度弱 (Jull 22mmHg × 6s)
- 姿势: 头部前倾姿势 (FHP) + 圆肩

## 影像学
未做 (无红旗, 临床诊断足够)

## 诊断: 肌筋膜疼痛综合征 (上斜方肌+肩胛提肌)
- 活跃TrP + 典型牵涉痛模式 + 姿势风险因素 + 压力加重
- 排除: 颈神经根病 (Spurling-), 颈椎关节突痛 (ROM 接近正常)

## 红旗: ❌ | 黄旗: 🟢 低

## 风险分层: 🟢 低风险
> 肌筋膜疼痛, 主要可干预因子: 活跃触发点 + 姿势 + 压力管理`,
  },
  {
    id: 'MPS-002',
    diagnosis: 'MPS',
    preview: '34岁男性，梨状肌综合征(右侧)8周。臀部深层痛坐位加重，FAIR试验阳性，SLR 70°无神经根症状。',
    content: `---
id: MPS-002
type: myofascial_pain_piriformis
age: 34
sex: M
diagnosis: 梨状肌综合征 (右侧)
pain_vas: 6
duration_weeks: 8
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [piriformis_STR, MET, neural_mobilization, hip_ROM]
outcome: not_started
---
# MPS-002 · 梨状肌综合征
- 臀部深层痛, 坐位加重, 向大腿后侧放射 (不超过膝)
- FAIR试验(+) → 诱发熟悉臀部疼痛
- SLR: 70°(无神经根症状)
- 鉴别: SIJ激发(−) → 排除SIJ源性
- Micheo #73: Piriformis Syndrome
- 方案: 梨状肌STR + MET PIR + 坐骨神经滑动术`,
  },
  {
    id: 'HIP-001',
    diagnosis: 'HIP',
    preview: '62岁男性，右髋骨关节炎(K-L III级)78周。髋内旋ROM 10°(左侧30°)，Trendelenburg阳性。',
    content: `---
id: HIP-001
type: hip_oa_moderate
age: 62
sex: M
diagnosis: 右髋骨关节炎 (K-L III级)
womac: 45
pain_vas: 7
duration_weeks: 78
hip_ir_rom: 10
red_flags: none
yellow_flags: [depression_moderate]
risk_level: 🟡
interventions: [low_impact_aerobic, hip_abductor_strengthening, gait_aid, weight_management]
outcome: not_started
---

# HIP-001 · 髋关节骨关节炎 — 中度

## 关键发现
- 髋内旋ROM: 右侧10° vs 左侧30° (Sn 100% 髋OA筛查)
- 关节囊模式: IR>EXT>ABD>FLEX受限 → 符合OA
- Scour试验(+), FABER(+)-腹股沟疼痛

## 评估量表
- WOMAC: 45% | NPRS: 7/10
- 6MWT: 320m (受限)
- 臀中肌: Trendelenburg(+)右侧

## 关键决策
- Netter: 髋内旋<15° → +LR 3.4 支持OA
- Kisner: 低冲击有氧 + 臀肌强化 + 闭链
- Micheo #63: 关节内注射(条件推荐)`,
  },
  {
    id: 'ANKLE-001',
    diagnosis: 'ANKLE',
    preview: '26岁女性，右踝慢性不稳，近1年5次扭伤。ATFL松弛，前抽屉(+)。平衡板训练3次/周降低再扭伤率。',
    content: `---
id: ANKLE-001
type: chronic_ankle_instability
age: 26
sex: F
diagnosis: 右踝慢性不稳 (反复扭伤史)
pain_vas: 3
duration_weeks: 52
red_flags: none
yellow_flags: none
risk_level: 🟢
interventions: [peroneal_strengthening, proprioception_training, balance_board, ankle_bracing]
outcome: not_started
---
# ANKLE-001 · 慢性踝不稳
- 近1年5次扭伤, ATFL松弛
- 前抽屉(+), 距骨倾斜(+)
- Netter: 前抽屉 Sn 65-86
- Kisner Ch 22: 弹力带四向抗阻 → 本体感觉(单腿→泡沫垫→闭眼)
- 预防: 平衡板训练 3×/周 → 显著降低再扭伤率`,
  },
];
