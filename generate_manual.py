#!/usr/bin/env python3
"""生成肌骨康复智能体 V1.0 详细使用说明 (DOCX)"""
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from datetime import datetime

doc = Document()
# ── 全局样式 ──
style = doc.styles['Normal']; font = style.font
font.name = '微软雅黑'; font.size = Pt(11)
style.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
for i in range(1, 5):
    hs = doc.styles[f'Heading {i}']
    hs.font.name = '微软雅黑'; hs.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    hs.font.color.rgb = RGBColor(220, 38, 38)

# ── 封面 ──
doc.add_paragraph(); doc.add_paragraph()
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run('肌骨康复智能体 V1.0'); r.font.size = Pt(28); r.font.bold = True; r.font.color.rgb = RGBColor(220, 38, 38)
s = doc.add_paragraph(); s.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = s.add_run('肌肉骨骼疼痛康复 AI 辅助决策系统 · 使用说明'); r.font.size = Pt(16); r.font.color.rgb = RGBColor(71, 85, 105)
doc.add_paragraph()
m = doc.add_paragraph(); m.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = m.add_run(f'版本: V1.0\n脊柱/四肢/盆骶 · 11个临床工具 · 20例病例 · 50+循证知识\n文档生成: {datetime.now().strftime("%Y-%m-%d")}')
r.font.size = Pt(11); r.font.color.rgb = RGBColor(100, 116, 139)
doc.add_page_break()

# ── 目录 ──
doc.add_heading('目录', level=1)
for item in ['1. 产品概述','2. 快速开始','3. 安装指南','4. 五大功能模块详解','  4.1 对话 (8种模式)','  4.2 病例 (20例)','  4.3 工具 (11个)','  4.4 报告','  4.5 设置','5. API 配置说明','6. 离线模式使用','7. 拍照上传功能','8. 11个临床工具详解','9. 覆盖病种与知识库','10. 常见问题','11. 免责声明']:
    p = doc.add_paragraph(item); p.paragraph_format.space_after = Pt(2)
doc.add_page_break()

# ── 1. 产品概述 ──
doc.add_heading('1. 产品概述', level=1)
doc.add_paragraph('肌骨康复智能体 (MSK Rehab Agent) 是一款面向骨科/康复科/疼痛科临床医生的 AI 辅助决策工具。基于 Kisner、Netter、Ombregt、Cyriax 等经典教材和 NICE NG59、WHO 慢性疼痛指南、中国肌骨疼痛共识等权威文献，提供红旗筛查、循证评估、FITT-VP 运动处方、报告生成等全方位临床支持。')
doc.add_heading('核心能力', level=2)
caps = [
    ('AI 对话','8 种专业模式：对话/红旗筛查/问诊/评估/方案/报告/病历/患教'),
    ('病例管理','20 例内嵌结构化病例 (CLBP/NP/KOA/SP/FM/MPS/HIP/ANKLE)，支持搜索/筛选/新建'),
    ('临床工具','11 个 MCP 工具：慢性化预测/返工预测/KOA进展/红旗黄旗筛查/疼痛评估/功能评估/药物检查/运动处方/循证引用/相似病例'),
    ('报告生成','基于病例生成评估/方案/综合报告'),
    ('循证知识','50+ 知识文件，含 Kisner运动治疗学 / Netter骨科检查 / Ombregt骨科医学 等完整教材'),
    ('拍照上传','相机拍照 + 相册选图，图片随消息发送'),
    ('离线可用','无网络时完整使用病例和工具，对话自动入离线队列'),
]
for title, desc in caps:
    p = doc.add_paragraph(); r = p.add_run(f'• {title}：'); r.font.bold = True; p.add_run(desc)
doc.add_paragraph(); doc.add_paragraph('⚠️ 本应用为 AI 辅助决策工具，所有临床决策需经主诊医生核准。')
doc.add_page_break()

# ── 2. 快速开始 ──
doc.add_heading('2. 快速开始', level=1)
doc.add_heading('方式一：无需 API Key（推荐新手）', level=2)
doc.add_paragraph('1. 打开 APP，看到欢迎页\n2. 点击「🦴 直接试用 — 浏览病例+工具 (无需Key)」\n3. 即可浏览 20 例内嵌病例，使用 11 个临床工具\n4. 进入「对话」标签可查看快速开始建议')
doc.add_heading('方式二：配置 API Key（完整功能）', level=2)
doc.add_paragraph('1. 获取 DeepSeek API Key (访问 https://platform.deepseek.com 注册)\n2. 在欢迎页输入 sk- 开头的 Key，点击「🔑 开始使用」\n3. 或进入「设置 → API 配置」输入 Key\n4. 即可使用完整的 AI 对话、报告生成等功能')
doc.add_heading('快捷试用', level=2)
doc.add_paragraph('在对话页点击快速开始按钮：\n🚩 "CLBP患者，做红旗筛查"\n📊 "KOA-002, 评估进展风险"\n💊 "NSAIDs+肌松药，检查相互作用"\n📄 "为NP-001生成综合报告"')
doc.add_page_break()

# ── 3. 安装指南 ──
doc.add_heading('3. 安装指南', level=1)
doc.add_heading('Android 安装', level=2)
doc.add_paragraph('1. 将 app-release.apk 传输到 Android 手机\n2. 打开文件管理器，点击 APK 文件\n3. 如提示「未知来源」，前往 设置 → 安全 → 允许安装未知应用\n4. 点击安装，完成后桌面出现 🦴 肌骨康复智能体 图标\n5. 点击图标启动')
doc.add_heading('系统要求', level=2)
rt = doc.add_table(rows=6, cols=2, style='Light Grid Accent 1'); rt.alignment = WD_TABLE_ALIGNMENT.CENTER
for i,(k,v) in enumerate([('Android 版本','Android 7.0+'),('存储空间','约 15 MB'),('内存','2 GB+'),('网络','可选（离线不需要）'),('权限','存储+相机'),('APK大小','3.6 MB')]):
    rt.rows[i].cells[0].text=k; rt.rows[i].cells[1].text=v
doc.add_page_break()

# ── 4. 功能详解 ──
doc.add_heading('4. 五大功能模块详解', level=1)
doc.add_heading('4.1 对话 (💬)', level=2)
doc.add_paragraph('8 种专业模式，顶部横向滑动切换：')
mt = doc.add_table(rows=9, cols=3, style='Light Grid Accent 1')
for i,(a,b,c) in enumerate([('模式','图标','用途'),('对话','💬','自由提问肌骨康复临床问题'),('筛查','🚩','红旗/黄旗分层排查（马尾/肿瘤/感染/骨折/炎性/血管）'),('问诊','📋','结构化问诊：部位→性质→时间→加重缓解→伴随→量表→红旗'),('评估','📊','Netter骨科检查 Sn/Sp/LR + Cyriax选择性组织张力测试'),('方案','🎯','FITT-VP运动处方+手法+物理因子+药物+注射+心理干预'),('报告','📄','综合报告含循证引用'),('病历','📝','门诊/SOAP病历模板'),('患教','📖','PNE疼痛神经科学教育框架')]):
    mt.rows[i].cells[0].text=a; mt.rows[i].cells[1].text=b; mt.rows[i].cells[2].text=c
doc.add_paragraph()
doc.add_paragraph('💡 每次AI回复末尾标注 ⚠️ 免责声明。可点击快速开始按钮直接体验。')
doc.add_page_break()

doc.add_heading('4.2 病例 (📋)', level=2)
doc.add_paragraph('20 例内嵌结构化病例：')
doc.add_paragraph('• CLBP (慢性下背痛) ×5：急性→慢性，低风险→高风险\n• NP (颈痛) ×3：非特异性→神经根性\n• KOA (膝骨关节炎) ×3：早/中/晚期\n• SP (肩痛) ×3：冻结肩/肩袖/撞击\n• FM (纤维肌痛) ×2：典型/非典型\n• MPS (肌筋膜疼痛) ×2\n• HIP (髋痛) ×1\n• ANKLE (踝不稳) ×1')
doc.add_paragraph('功能：搜索/筛选/新建/详情/删除/发送到对话分析。离线时自动使用内嵌数据。')

doc.add_heading('4.3 工具 (🔧)', level=2)
doc.add_paragraph('11 个 MCP 临床工具，分 4 大类：')
doc.add_paragraph('预测类：⏱慢性化预测 | 💼返工预测 | 🦿KOA进展\n安全类：🚩红旗筛查 | 🟡黄旗筛查 | 💊药物检查\n评估类：📐疼痛评估 | 📏功能评估\n参考类：🏋️运动处方 | 📚循证引用 | 🔍相似病例')

doc.add_heading('4.4 报告 (📄)', level=2)
doc.add_paragraph('3 种报告类型：📊评估报告 | 🎯康复方案 | 📄综合报告\n操作：选择病例 → 选择类型 → 点击生成 → 查看预览')

doc.add_heading('4.5 设置 (⚙️)', level=2)
doc.add_paragraph('🔑 API配置 | 🎨 3种主题 | 🔤 3档字体 | ℹ️ 关于信息')
doc.add_page_break()

# ── 5. API 配置 ──
doc.add_heading('5. API 配置说明', level=1)
doc.add_paragraph('推荐：DeepSeek 直连模式\n1. 访问 https://platform.deepseek.com 注册\n2. 创建 API Key (sk- 开头)\n3. 粘贴到 APP，开始使用\n费用约 ¥1/百万 token。')

# ── 6. 离线模式 ──
doc.add_heading('6. 离线模式使用', level=1)
ot = doc.add_table(rows=7, cols=3, style='Light Grid Accent 1')
for i,(a,b,c) in enumerate([('功能','离线','说明'),('病例浏览','✅','20例内嵌病例'),('病例搜索','✅','自动使用内嵌数据'),('新建病例','✅','保存到本地'),('11个工具','✅','全部离线可用'),('AI对话','❌','需网络+API Key'),('拍照/选图','✅','本地相机/相册')]):
    ot.rows[i].cells[0].text=a; ot.rows[i].cells[1].text=b; ot.rows[i].cells[2].text=c

# ── 7. 拍照 ──
doc.add_heading('7. 拍照上传功能', level=1)
doc.add_paragraph('📷 拍照：点击📷→相机拍照→自动添加→随消息发送\n🖼 相册：点击🖼→选择图片→添加→发送\n管理：图片显示在输入栏上方，点击✕移除')

doc.add_page_break()

# ── 8. 工具详解 ──
doc.add_heading('8. 11个临床工具详解', level=1)
tools = [
    ('⏱ 疼痛慢性化预测','预测','6因子模型: 疼痛>3月(OR 3.2)/FABQ-W>20(OR 2.8)/PCS>30(OR 2.5)/PHQ-9≥10(OR 2.3)/低社会支持(OR 1.8)/多部位疼痛(OR 2.1)。≥3因子→慢性化>80%。来源: pain-chronification-prediction.md'),
    ('💼 重返工作预测','预测','Örebro/START Back模型: 低风险(Örebro<90,PSEQ>40) 4周返工率>85%; 中风险(Örebro 90-130) 需康复干预; 高风险(Örebro>130) 需多学科。来源: return-to-work-prediction.md'),
    ('🦿 KOA进展预测','预测','膝OA结构进展: KL≥3(OR 4.2)/内翻>5°(OR 3.1)/BMI>30(OR 2.8)/半月板撕裂(OR 2.5)/滑膜炎(OR 2.3)。来源: koa-progression-prediction.md'),
    ('🚩 红旗筛查','安全','6类急症: 马尾综合征/肿瘤/感染/骨折/炎性疾病/血管急症。每类列出关键体征+处理建议。来源: red-flags-screening.md'),
    ('🟡 黄旗筛查','安全','ABCDEF框架: Attitudes灾难化/ Beliefs恐惧回避/ Compensation赔偿/ Diagnosis医源/ Emotions抑郁焦虑/ Family家庭。FABQ-W>20需干预。来源: yellow-flags-screening.md + psychosocial-screening.md'),
    ('📐 疼痛评估','评估','6个量表: VAS/NRS 0-10 / DN4神经病理性4问(≥4阳性) / PainDETECT(>18分) / ODI下背痛功能 / NDI颈痛功能 / WOMAC髋膝OA功能。来源: pain-assessment-tools.md + disability-scales.md'),
    ('📏 功能评估','评估','6个测试+正常值: 5TSTS<15s / TUG<10s / 6MWT>400m / 握力男>30kg女>20kg / 俯桥>60s侧桥>30s / 单腿站>30s。来源: functional-assessment.md'),
    ('💊 药物检查','安全','6组重要相互作用: NSAIDs+华法林(出血↑)/NSAIDs+ACEI(肾毒性↑)/曲马多+SSRIs(5-HT综合征)/肌松药+阿片(呼吸抑制)/加巴喷丁+阿片/糖皮质激素+NSAIDs(绝对禁忌)。来源: pharmacological-management.md + drug-interactions'),
    ('🏋️ 运动处方','参考','FITT-VP原则: Frequency 3-5d/w / Intensity Borg 11-15 / Time 15-60min / Type ROM+核心+抗阻+有氧 / Volume 12-15RM×2-3组 / Progression 每2-4周。急慢性差异化。来源: Kisner运动治疗学 + exercise-therapy-evidence.md'),
    ('📚 循证引用','参考','12个知识源快速检索: NICE NG59 LBP/WHO慢性疼痛/中国肌骨共识/Kisner/Netter/Ombregt/冻结肩/神经病理性疼痛/骨质疏松/注射治疗/Gibbons SIJ/心理干预'),
    ('🔍 相似病例','参考','20例结构化病例: CLBP(5)/NP(3)/KOA(3)/SP(3)/FM(2)/MPS(2)/HIP(1)/ANKLE(1)。按诊断+临床特征检索'),
]
for title, cat, desc in tools:
    doc.add_heading(title, level=2)
    doc.add_paragraph(desc)

doc.add_page_break()

# ── 9. 病种 ──
doc.add_heading('9. 覆盖病种与知识库', level=1)
diseases = [
    ('CLBP','慢性下背痛','NICE NG59 / 中国肌骨共识 / Ombregt腰椎 / Netter脊柱检查'),
    ('NP','颈痛','Netter颈椎检查 / 颈椎神经根病评估'),
    ('KOA','膝骨关节炎','OARSI/ESSKA指南 / WOMAC评估 / KOA进展预测模型'),
    ('SP','肩痛','冻结肩指南 / 肩袖/撞击综合征 / Netter肩部检查'),
    ('HIP','髋痛','髋OA / 股骨髋臼撞击 / WOMAC评估'),
    ('ANKLE','踝痛','踝不稳 / 踝OA / 功能性评估'),
    ('FM','纤维肌痛','ACR 2016诊断标准 / 中枢敏化机制 / 多学科管理'),
    ('MPS','肌筋膜疼痛','触发点诊断 / 干针/注射治疗 / 牵伸疗法'),
    ('CRPS','复杂性区域疼痛','Budapest诊断标准 / 镜像疗法 / 分级运动想象'),
    ('OSTEO','骨质疏松','DXA诊断 / FRAX评估 / 运动处方'),
    ('TENDON','肌腱病','腱病病理 / 离心训练 / 冲击波/PRP'),
    ('PostOp','术后康复','ACL重建 / 关节置换 / 分级康复方案'),
]
dt = doc.add_table(rows=len(diseases)+1, cols=3, style='Light Grid Accent 1')
dt.rows[0].cells[0].text='代码'; dt.rows[0].cells[1].text='病种'; dt.rows[0].cells[2].text='知识库支撑'
for i,(code,name,support) in enumerate(diseases):
    dt.rows[i+1].cells[0].text=code; dt.rows[i+1].cells[1].text=name; dt.rows[i+1].cells[2].text=support

doc.add_paragraph()
doc.add_paragraph('教材来源：Kisner运动治疗学第6版 | Netter骨科临床检查第4版 | Ombregt骨科医学 | Neumann肌动学第3版 | Cyriax选择性组织张力测试 | 骨科主治医生1510问')
doc.add_page_break()

# ── 10. FAQ ──
doc.add_heading('10. 常见问题', level=1)
faqs = [
    ('Q: APP需要联网吗？','A: 浏览病例和临床工具不需要。AI对话和报告生成需要网络。'),
    ('Q: 如何获取API Key？','A: 访问 https://platform.deepseek.com 注册获取。'),
    ('Q: 内嵌病例数据来自哪里？','A: 来自公开临床案例和文献（均已去标识化）。'),
    ('Q: 支持哪些格式导出？','A: 报告支持 Markdown (.md) 格式输出。'),
    ('Q: 可以在多台设备上使用吗？','A: 可以，在每台设备上安装APK即可。'),
    ('Q: 数据安全吗？','A: 默认仅保存在您的设备上。'),
    ('Q: APP支持平板吗？','A: 完全支持！界面自适应手机和平板。'),
]
for q,a in faqs:
    p = doc.add_paragraph(); r = p.add_run(q); r.font.bold = True; p.add_run(f'\n{a}\n')

doc.add_page_break()

# ── 11. 免责声明 ──
doc.add_heading('11. 免责声明', level=1)
doc.add_paragraph(
    '1. 本应用（肌骨康复智能体 V1.0）为 AI 辅助决策工具，不替代临床医生的专业判断。\n\n'
    '2. 所有 AI 生成的内容仅供参考，需经主诊医生结合患者具体情况进行核准后方可使用。\n\n'
    '3. 本应用不直接提供医疗服务，不构成医患关系。\n\n'
    '4. 内嵌病例数据来自公开研究和文献（均已去标识化），仅供参考学习使用。\n\n'
    '5. 知识文件内容基于公开发表的指南、共识和研究成果，开发者不对其时效性和地区适用性作任何保证。\n\n'
    '6. 本应用使用的 AI 模型（DeepSeek）由第三方提供，开发者不对 AI 输出的准确性承担责任。\n\n'
    '7. 使用本应用即表示您已阅读并同意本免责声明。\n\n'
    '© 2026 MSK Rehab 肌骨康复智能团队'
)
doc.add_paragraph(); doc.add_paragraph()
p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('— 文档结束 —'); r.font.color.rgb = RGBColor(148,163,184); r.font.size = Pt(10)

output = 'D:/智能体/msk-pain-rehab-agent/肌骨康复智能体_V1.0_使用说明.docx'
doc.save(output)
import os; print(f'✅ 使用说明已生成: {output}\n📄 大小: {os.path.getsize(output)/1024:.0f} KB')
