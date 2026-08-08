#!/usr/bin/env python3
"""MSK V2.1 构建 — 深度知识嵌入版"""
import os, re, json

BASE = os.path.dirname(os.path.abspath(__file__))
KB_DIR = os.path.join(BASE, "references", "knowledge")

def extract_smart_chunks(content, max_chars=80000):
    """Keep maximum clinical content — strip only non-essential boilerplate"""
    # Remove YAML frontmatter
    content = re.sub(r'^---\n.*?\n---\n', '', content, flags=re.DOTALL)

    # For large files (>50KB): raw full-text, keep as-is, just cap
    if len(content) > 50000:
        content = re.sub(r'\n{4,}', '\n\n\n', content)
        return content[:max_chars].strip()

    # For normal MD files: strip non-clinical boilerplate
    content = re.sub(r'## 🎯 学习自测.*$', '', content, flags=re.DOTALL)
    content = re.sub(r'## 📁 关联知识库文件.*$', '', content, flags=re.DOTALL)
    content = re.sub(r'## 📚 参考来源.*$', '', content, flags=re.DOTALL)
    content = re.sub(r'---\n\n⚠️ 本内容.*$', '', content, flags=re.DOTALL)
    content = re.sub(r'\n{4,}', '\n\n\n', content)

    if len(content) > max_chars:
        content = content[:max_chars] + '\n\n[...全文见知识库]'

    return content.strip()

def build_enhanced_knowledge_js():
    """Build enriched JS knowledge embedding with smart chunks + full-text extracts"""
    kb_files = {}

    # 1. All MD knowledge files
    for root, dirs, files in os.walk(KB_DIR):
        for f in files:
            if f.endswith('.md'):
                path = os.path.join(root, f)
                rel = os.path.relpath(path, KB_DIR).replace('\\', '/')
                with open(path, 'r', encoding='utf-8') as fh:
                    content = fh.read()
                kb_files[rel] = {
                    'full': content,
                    'chunk': extract_smart_chunks(content),
                    'size': len(content)
                }

    # 2. Full-text extracts from key DOCX sources (vastly richer than summaries)
    extracts = {
        'kisner-therapeutic-exercise/_FULL_TEXT_kisner_docx.md':
            ('_extracted/kisner_docx_full.txt', 'Kisner运动治疗学完整文本', 80000),
        'neumann-kinesiology/_FULL_TEXT_neumann_docx.md':
            ('_extracted/kinesiology_musculoskeletal_docx_full.txt', 'Neumann肌动学完整文本', 80000),
        'ortho-1510-qa/_FULL_TEXT_1510_docx.md':
            ('_extracted/ortho_1510_docx_full.txt', '骨科1510问完整文本', 50000),
        'pmr-board-review/_FULL_TEXT_pmr_docx.md':
            ('_extracted/pmr_board_review_docx_full.txt', 'PMR Board Review完整文本', 60000),
    }
    for kb_name, (ext_path, desc, max_ch) in extracts.items():
        fp = os.path.join(BASE, ext_path)
        if os.path.exists(fp):
            with open(fp, 'r', encoding='utf-8') as fh:
                raw = fh.read()
            kb_files[kb_name] = {
                'full': raw,
                'chunk': raw[:max_ch],
                'size': len(raw)
            }

    return kb_files

# ── Tag mapping for knowledge files ──
def build_tag_map(kb_files):
    """Build tag index for fast matching"""
    tags = {}
    for name, data in kb_files.items():
        content = data['full']
        t = set()
        content_lower = content.lower()
        # Body region
        for kw, tag in [('颈|neck|cervical|spurling|ulTT','颈椎'),('腰|背|lumbar|lbp|mckenzie|odi','腰椎'),
                         ('骶髂|sij|si joint|骨盆|pelvic','骶髂/骨盆'),('肩|shoulder|rotator|jobe|撞击','肩'),
                         ('膝|knee|acl|lachman|oa','膝'),('髋|hip|fai|THA','髋'),('踝|ankle|足|foot','踝/足'),
                         ('耻骨|pubic|osteitis|软骨炎|SP|symphysis','骨盆/耻骨'),('肘|elbow|网球肘|高尔夫肘|鹰嘴','肘部')]:
            if re.search(kw, content_lower): t.add(tag)
        # Topic
        for kw, tag in [('运动|exercise|FITT|DAPRE|训练','运动处方'),('Met|肌肉能量|手法|松动|mobilization','手法治疗'),
                         ('Sn |Sp |\\+LR|−LR|敏感|特异','循证诊断'),('红旗|red.flag|🚩','红旗筛查'),
                         ('注射|injection|超声引导|神经阻滞','注射/阻滞'),('神经|nerve|nerve.root|radiculopathy','神经'),
                         ('药物|NSAID|阿片|opioid|药理','药物'),('肌筋膜|trigger.point|MPS|触发点','肌筋膜'),
                         ('步态|gait|步行','步态'),('筋膜链|anatomy.train|肌筋膜链','筋膜链')]:
            if re.search(kw, content_lower): t.add(tag)
        # Book source
        if 'gibbons' in name: t.add('Gibbons骨盆专著')
        elif 'netter' in name: t.add('Netter循证检查')
        elif 'kisner' in name: t.add('Kisner运动治疗')
        elif 'ombregt' in name: t.add('Ombregt-Cyriax体系')
        elif 'micheo' in name: t.add('Micheo速查')
        elif 'cross-ref' in name: t.add('交叉对照矩阵')
        elif 'wechat' in name: t.add('微信临床文章')
        elif 'ortho-1510' in name: t.add('骨科1510问')
        tags[name] = t
    return tags

# ── Knowledge Selector JS ──
KNOWLEDGE_SELECTOR_JS = r'''
function getRelevantKnowledge(mode, userText) {
  var t = (userText||'').toLowerCase();
  var scores = {};

  // Score each file based on relevance
  for (var name in KB_TAGS) {
    var score = 0;
    var tags = KB_TAGS[name];
    var regionScore = 0, topicScore = 0, modeScore = 0;

    // Mode matching
    if (mode==='screen' && (tags.has('红旗筛查')||tags.has('Micheo速查'))) modeScore=3;
    if (mode==='assess' && (tags.has('循证诊断')||tags.has('Netter循证检查')||tags.has('Ombregt-Cyriax体系'))) modeScore=3;
    if (mode==='plan' && (tags.has('运动处方')||tags.has('手法治疗')||tags.has('Gibbons骨盆专著')||tags.has('Kisner运动治疗'))) modeScore=3;
    if (mode==='edu' && (name.includes('fear-avoid')||name.includes('biopsycho')||name.includes('PNE'))) modeScore=3;

    // Body region matching
    if ((t.indexOf('颈')>=0||t.indexOf('neck')>=0) && tags.has('颈椎')) regionScore=3;
    if ((t.indexOf('腰')>=0||t.indexOf('背')>=0||t.indexOf('lbp')>=0||t.indexOf('lumbar')>=0) && tags.has('腰椎')) regionScore=3;
    if ((t.indexOf('骶')>=0||t.indexOf('骨盆')>=0||t.indexOf('sij')>=0) && tags.has('骶髂/骨盆')) regionScore=3;
    if ((t.indexOf('肩')>=0||t.indexOf('shoulder')>=0) && tags.has('肩')) regionScore=3;
    if ((t.indexOf('膝')>=0||t.indexOf('knee')>=0) && tags.has('膝')) regionScore=3;
    if ((t.indexOf('髋')>=0||t.indexOf('hip')>=0) && tags.has('髋')) regionScore=3;

    // Keyword matching
    if (/运动|训练|exercise|FITT|rehab/.test(t) && tags.has('运动处方')) topicScore=2;
    if (/手法|MET|松动|mobilization|推拿/.test(t) && tags.has('手法治疗')) topicScore=2;
    if (/诊断|检查|测试|Sn|Sp|LR|敏感/.test(t) && tags.has('循证诊断')) topicScore=2;
    if (/注射|阻滞|injection|超声引导/.test(t) && tags.has('注射/阻滞')) topicScore=2;
    if (/药物|NSAID|阿片|opioid|用药/.test(t) && tags.has('药物')) topicScore=2;
    if (/神经|nerve|radiculopathy|神经根/.test(t) && tags.has('神经')) topicScore=2;
    if (/步态|gait|步行|走路/.test(t) && tags.has('步态')) topicScore=2;
    // Condition-specific matching (key fix for targeted clinical answers!)
    if (/耻骨|pubic|osteitis|symphysis|软骨炎/.test(t) && tags.has('骨盆/耻骨')) topicScore=5;
    if (/肘|elbow|网球肘|高尔夫肘|鹰嘴|上髁炎/.test(t) && tags.has('肘部')) topicScore=4;
    if (/冻结肩|肩周炎|adhesive|capsulitis/.test(t) && tags.has('肩')) topicScore=4;
    if (/狭窄|stenosis|跛行|claudication/.test(t) && tags.has('腰椎')) topicScore=3;
    if (/间盘|椎间盘|disc|HNP/.test(t) && tags.has('腰椎')) topicScore=3;

    // Cross-reference files always get bonus
    if (tags.has('交叉对照矩阵')) topicScore=1;

    score = modeScore + regionScore + topicScore;
    if (score > 0) scores[name] = score;
  }

  // Always include core cross-refs + red flags + deep integration master
  for (var name in KB_TAGS) {
    if (KB_TAGS[name].has('交叉对照矩阵') || name==='_cross-refs/red-flags-comprehensive.md') {
      scores[name] = Math.max(scores[name]||0, 2);
    }
  }
  // Deep integration master ALWAYS gets highest priority — this is the pediatric-style fusion engine
  scores['_cross-refs/deep-integration-master.md'] = 99;

  // Sort by score, take top 8-12
  var sorted = Object.keys(scores).sort(function(a,b){return scores[b]-scores[a]});
  var top = sorted.slice(0, 20);

  // Build knowledge string from smart chunks
  var kb = '';
  for (var i=0;i<top.length;i++) {
    var name = top[i];
    if (KB_DATA[name]) {
      kb += '\n\n=== ' + name + ' (相关度:' + scores[name] + ') ===\n';
      kb += KB_DATA[name].chunk;
    }
  }

  // Add relevant WeChat articles
  for (var name in KB_DATA) {
    if (name.includes('wechat') && scores[name]) {
      kb += '\n\n=== ' + name + ' ===\n' + KB_DATA[name].chunk;
    }
  }

  return kb || '未找到高度匹配的知识文件。请尝试更换关键词或描述更多临床症状。';
}
'''

# ── System Prompts V3: Multi-Source Integration ──
SYSTEM_PROMPTS_JS = r'''
var SYSTEM_PROMPTS={chat:'MSK Rehab Agent V3. [CRITICAL RULE: EVERY clinical claim MUST be followed by a source citation in brackets. Format: [Source: Author/Book, Year, Chapter/Section]. NO claim without a source!] Knowledge base: 8 textbooks + WeChat articles + Chinese consensus + NASS/JAMA/ESSKA guidelines. Follow CAT 6-layer chain: L1 RedFlags(stop if any!) [Ombregt Ch4+Micheo] L2 YellowFlags [psychosocial-screening+fear-avoidance] L3 Cyriax(inert vs contractile/capsular pattern) [Ombregt Phase A] L4 Evidence(Netter Sn/Sp/LR specific values) [Netter Phase B/C/D] L5 Biomechanics(Neumann data) [Neumann] L6 Treatment(meds [Chinese consensus+NASS 2020]+exercise FITT-VP [Kisner]+manual MET [Gibbons]+injection [微信/injection-therapy]+PNE [fear-avoidance]). [CITATION FORMAT for every claim: Author(s). Full Title. Edition. Publisher; Year. Chapter/Section.] Key sources: [1] Kisner C, Colby LA. Therapeutic Exercise: Foundations and Techniques. 6th ed. F.A. Davis; 2012. [2] Cleland JA, Koppenhaver S, Su J. Netters Orthopaedic Clinical Examination: An Evidence-Based Approach. 3rd ed. Elsevier; 2016. [3] Ombregt L, Bisschop P, ter Veer HJ. A System of Orthopaedic Medicine. 2nd ed. Churchill Livingstone; 2003. [4] Neumann DA. Kinesiology of the Musculoskeletal System: Foundations for Rehabilitation. 3rd ed. Elsevier; 2017. [5] Gibbons J. Functional Anatomy of the Pelvis and the Sacroiliac Joint: A Practical Guide. Lotus Publishing; 2017. [6] Micheo W, ed. Musculoskeletal, Sports and Occupational Medicine. Demos Medical; 2010. [7] 王志成主编. 骨科主治医生1510问. 3版. 中国协和医科大学出版社; 2012. [8] NASS Evidence-Based Clinical Guidelines for Multidisciplinary Spine Care: Diagnosis and Treatment of Low Back Pain. North American Spine Society; 2020. [9] Maher C, Underwood M, Buchbinder R. Non-specific low back pain. Lancet. 2017;389(10070):736-747. [10] ESSKA-ORBIT Consensus. Platelet-Rich Plasma in Knee Osteoarthritis. 2024. [11] 中国骨肌疾病体外冲击波疗法指南. 中国研究型医院学会冲击波医学专委会; 2023. [12] 颈椎病牵引治疗专家共识. 中国康复医学会颈椎病专委会. 中国脊柱脊髓杂志. 2020;30(12). [13] 糖皮质激素在慢性疼痛治疗中应用的专家共识. 中华医学会麻醉学分会; 2024. [14] 体外冲击波疗法临床应用中国疼痛学专家共识. 中华疼痛学杂志. 2023;19(2). If NO source exists: state \"[专家意见,待验证]\". Rules: no definitive diagnosis/cite every claim/FITT-VP table/disclaimer.',screen:'Red/Yellow flag screener. Red: cauda equina/infection/tumor/fracture/inflammatory/neuro deficit. Yellow: FABQ-W>=25/PCS>=30/PHQ-9>=10/TSK>=27. Output: flag status+risk+recommendation.',assess:'Evidence-based assessor. [CRITICAL: Every test recommendation MUST cite Netter Sn/Sp/+LR/-LR values with source chapter! Format: \"SLR: Sn72-92%, Sp25-88% [Netter 2016, Ch4]\"] Framework: 1.History+red flags [Ombregt Ch4+Micheo 2010] 2.Physical exam selection with evidence values [Netter 2016, specific chapter] 3.Cyriax reasoning [Ombregt 2003, Phase A] 4.SIJ special tests [Gibbons 2017, Ch11-12] 5.Function scales with MCID values [ODI/NDI/WOMAC] 6.Risk stratification. If no published Sn/Sp: state \"[临床经验,需进一步验证]\".',plan:'Treatment planner. [CRITICAL: Every treatment recommendation MUST cite the source guideline/consensus/book! Format: \"NSAIDs: 1st line [NASS 2020, Grade B]\" or \"ESWT: A-level, 2000 shocks [Chinese ESWT Guideline 2023]\"] 9-steps: 1.Red flags [Ombregt+Micheo] 2.Meds with evidence grade [NASS 2020/Chinese consensus/JAMA] 3.Soft tissue [Gibbons 2017, Ch7] 4.Joint mob(Maitland I-IV)+MET(6s iso-3s relax x3) [Kisner 2012, Ch5 + Gibbons 2017] 5.Neurodynamics [Kisner 2012, Ch4] 6.Exercise FITT-VP table [Kisner 2012, Ch6] 7.Fascial chains [Gibbons 2017, Ch3] 8.Injection with technique ref [微信文章/injection-therapy/2024 Consensus] 9.PNE [fear-avoidance-model, Vlaeyen 2000/2012]. Key evidence tables to reference: NASS 2020(A/B/C/I grades)/ESSKA-ORBIT 2024(A/B/C/D)/Chinese ESWT 2023(A/B/C). MUST include FITT-VP table!',report:'Clinical report generator. Structure: 1.Basic info 2.Red flags 3.Evidence exam(Sn/Sp/LR) 4.Cyriax analysis 5.Biomechanics(Neumann) 6.Function 7.ICF codes(b280/d410/d450/d850/e580) 8.Risk 9.Treatment plan(FITT-VP+MET+meds) 10.Prognosis+follow-up 11.PNE. Disclaimer required.',edu:'PNE educator. Core: pain!=tissue damage / stay active avoid bed rest>2d / core stability is breathing+pelvic control / fear-avoidance use graded exposure / self-help: heat/activity pacing/sleep. Tone: empathy-explain-empower-plan.',intake:'MSK structured intake. CAT entry: Q1 pain location -> 6 trees (CLBP/NP/KOA/SP/FM/MPS). 1-2 questions per round. Layer1 location-Layer2 red flags(stop if any)-Layer3 yellow-Layer4 Cyriax-Layer5 evidence-Layer6 plan. Record structured data.',record:'MSK medical record writer. Templates: outpatient/SOAP/report from medical-record-templates-msk.md. Rules: chief complaint <=20 chars NO diagnosis substitution. ICF codes required (b280/d410/d450/d850/e580). SMART goals required. FITT-VP table required. Signs: physician name+date. Follow Chinese medical record standards (卫医政发2010).'};'''

# ── HTML Template (enhanced) ──
HTML_TEMPLATE = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>肌骨康复智能体 V2.1</title>
<style>
:root{--bg:#f0f4f8;--card:#fff;--primary:#059669;--primary-hover:#047857;--accent:#0891b2;--text:#1e293b;--muted:#64748b;--border:#e2e8f0;--danger:#dc2626;--success:#10b981;--warning:#f59e0b;--sidebar-bg:#0f172a;--radius:10px;--radius-sm:6px}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:var(--bg);color:var(--text);height:100vh;display:flex;overflow:hidden}
.sidebar{width:230px;background:var(--sidebar-bg);color:#e2e8f0;display:flex;flex-direction:column;flex-shrink:0;overflow-y:auto}
.sidebar-header{padding:18px 16px;border-bottom:1px solid rgba(255,255,255,.08)}
.sidebar-header h1{font-size:15px;font-weight:700}.sidebar-header .ver{font-size:10px;opacity:.5}
.sidebar-section{padding:8px 12px 2px;font-size:9px;text-transform:uppercase;letter-spacing:1px;opacity:.3;margin-top:4px}
.sidebar-nav{padding:4px 8px}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:var(--radius-sm);cursor:pointer;font-size:13px;transition:.12s;margin-bottom:2px;border:none;background:none;color:inherit;width:100%;text-align:left;font-family:inherit}
.nav-item:hover{background:rgba(255,255,255,.08)}.nav-item.active{background:var(--primary);font-weight:600}
.nav-item .icon{font-size:15px;width:20px;text-align:center}
.sidebar-footer{padding:12px 14px;border-top:1px solid rgba(255,255,255,.08);font-size:10px;opacity:.5;line-height:1.6;margin-top:auto}
.main{flex:1;display:flex;flex-direction:column;min-width:0}
.topbar{background:var(--card);padding:12px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.topbar h2{font-size:16px;font-weight:700}
.mode-badge{font-size:10px;padding:3px 10px;border-radius:12px;font-weight:600}
.mode-badge.chat{background:#d1fae5;color:#065f46}.mode-badge.screen{background:#fef3c7;color:#92400e}
.mode-badge.assess{background:#ede9fe;color:#5b21b6}.mode-badge.plan{background:#dbeafe;color:#1e40af}
.mode-badge.report{background:#fff7ed;color:#9a3412}.mode-badge.edu{background:#fce7f3;color:#9d174d}.mode-badge.intake{background:#e0e7ff;color:#3730a3}.mode-badge.record{background:#f0fdf4;color:#166534}
.kb-info{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted)}
.chat-area{flex:1;overflow-y:auto;padding:20px 24px;display:flex;flex-direction:column;gap:14px}
.msg{display:flex;gap:10px;animation:in .25s}@keyframes in{from{opacity:0;transform:translateY(10px)}}
.msg.user{flex-direction:row-reverse}.msg .avatar{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0}
.msg.assistant .avatar{background:#d1fae5}.msg.user .avatar{background:#e2e8f0}
.msg .bubble{max-width:78%;padding:14px 18px;border-radius:14px;font-size:13px;line-height:1.75;white-space:pre-wrap}
.msg.assistant .bubble{background:var(--card);box-shadow:0 1px 3px rgba(0,0,0,.06);border-bottom-left-radius:4px}
.msg.user .bubble{background:var(--primary);color:#fff;border-bottom-right-radius:4px}
.msg .bubble table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px}
.msg .bubble td,.msg .bubble th{border:1px solid var(--border);padding:7px 10px}.msg .bubble th{background:#f8fafc;font-weight:600}
.msg .bubble .flag{color:var(--danger);font-weight:700}
.input-area{background:var(--card);border-top:1px solid var(--border);padding:14px 20px;display:flex;gap:10px;align-items:flex-end}
.input-area textarea{flex:1;border:1.5px solid var(--border);border-radius:var(--radius-sm);padding:12px 14px;font-size:14px;font-family:inherit;resize:none;outline:none;min-height:46px;max-height:140px}
.input-area textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(5,150,105,.1)}
.input-area button{padding:11px 24px;background:var(--primary);color:#fff;border:none;border-radius:var(--radius-sm);font-size:14px;font-weight:600;cursor:pointer}
.input-area button:hover{background:var(--primary-hover)}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:100}
.setup-card{background:var(--card);border-radius:16px;padding:36px;width:440px;box-shadow:0 20px 60px rgba(0,0,0,.2);text-align:center}
.setup-card .logo{font-size:40px;margin-bottom:8px}.setup-card h2{font-size:22px;margin-bottom:6px}
.setup-card .sub{font-size:12px;color:var(--muted);margin-bottom:22px;line-height:1.6}
.setup-card input{width:100%;padding:14px;border:1.5px solid var(--border);border-radius:var(--radius-sm);font-size:13px;font-family:monospace;outline:none;margin-bottom:14px}
.setup-card button{width:100%;padding:14px;background:var(--primary);color:#fff;border:none;border-radius:var(--radius-sm);font-size:15px;font-weight:600;cursor:pointer}
.setup-card .help{font-size:11px;color:var(--muted);margin-top:14px;line-height:1.6}
@media(max-width:768px){.sidebar{width:60px}.sidebar .nav-item span:not(.icon),.sidebar .sidebar-section,.sidebar .sidebar-header h1,.sidebar .sidebar-header .ver,.sidebar .sidebar-footer{display:none}.sidebar .nav-item{justify-content:center;padding:12px}.sidebar .nav-item .icon{font-size:18px;width:auto}}
</style></head><body>
<div id="setupOverlay" class="overlay"><div class="setup-card"><div class="logo">🦴</div><h2>肌骨康复智能体 V3</h2><div class="sub">8部专著 · __KB_COUNT__个知识文件 · 11篇微信临床文章<br>深度知识嵌入 · 智能分块 · 循证决策辅助</div><input type="password" id="apiKeyInput" placeholder="DeepSeek API Key (sk-...)"><button onclick="saveKey()">进入</button><div class="help">分享版无需Key · Key仅保存在本地</div></div></div>
<div class="sidebar"><div class="sidebar-header"><h1>🦴 肌骨康复 V2.1</h1><span class="ver">深度知识版</span></div>
<div class="sidebar-section">临床模式</div><div class="sidebar-nav">
<button class="nav-item active" onclick="switchMode('chat',this)"><span class="icon">💬</span><span>智能对话</span></button>
<button class="nav-item" onclick="switchMode('screen',this)"><span class="icon">🚩</span><span>红旗筛查</span></button>
<button class="nav-item" onclick="switchMode('assess',this)"><span class="icon">🔬</span><span>循证评估</span></button>
<button class="nav-item" onclick="switchMode('plan',this)"><span class="icon">📋</span><span>康复方案</span></button>
<button class="nav-item" onclick="switchMode('report',this)"><span class="icon">📄</span><span>报告生成</span></button>
<button class="nav-item" onclick="switchMode('intake',this)"><span class="icon">📝</span><span>结构化问诊</span></button>
<button class="nav-item" onclick="switchMode('record',this)"><span class="icon">📝</span><span>病历书写</span></button>
<button class="nav-item" onclick="switchMode('edu',this)"><span class="icon">📖</span><span>患者教育</span></button></div>
<div class="sidebar-section">知识库</div><div class="sidebar-nav">__SIDEBAR_KB__</div>
<div class="sidebar-footer">王以文<br>郑州大学第三附属医院<br>康复医学科</div></div>
<div class="main"><div class="topbar"><div class="topbar-left"><h2 id="modeTitle">💬 智能对话</h2><span id="modeBadge" class="mode-badge chat">Chat</span></div><div class="kb-info"><span id="kbStatus">__KB_COUNT__文件·__KB_SIZE__KB</span></div></div>
<div class="chat-area" id="chat"><div class="msg assistant"><div class="avatar">🦴</div><div class="bubble"><strong>肌骨康复智能体 V2.1</strong> — 深度知识版<br><br>
📚 <strong>7部专著</strong>: Gibbons骨盆 + Netter循证 + Kisner运动治疗 + Ombregt骨科医学 + Micheo速查 + 1510问 + 56讲PPT<br>
📝 <strong>11篇微信文章</strong>: 神经阻滞/注射/DPN/CRPS/椎间盘/肌筋膜<br>
🔬 <strong>循证引擎</strong>: Netter Sn/Sp/LR + Ombregt Cyriax推理<br>
📋 <strong>运动处方</strong>: Kisner FITT-VP + Gibbons MET<br>
💉 <strong>注射技术</strong>: 超声引导2024共识 + 神经阻滞靶点<br><br>
<strong>试试这些:</strong><br>
• "45岁男性，慢性下背痛6月，帮我评估"<br>
• "肩袖撕裂术后康复方案"<br>
• "膝OA关节腔注射的最新证据"<br>
• "髂腰肌紧张怎么评估和处理"<br><br>
⚠️ 本内容AI辅助生成，需主诊医生核准</div></div></div>
<div class="input-area"><label for="imgUpload" style="cursor:pointer;padding:11px 8px;font-size:18px" title="上传图片 (X光/超声/MRI)">📎</label><input type="file" id="imgUpload" accept="image/*" style="display:none" onchange="handleImage(event)"><textarea id="userInput" rows="1" placeholder="描述病例或问题... 也可以上传X光/MRI/超声图片" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();send()}"></textarea><button onclick="send()">发送</button></div></div>

<script>
var API_URL='https://api.deepseek.com/v1/chat/completions',MODEL='deepseek-chat';
var apiKey='__API_KEY__',DEFAULT_KEY='__API_KEY__',SHARE_MODE=__SHARE_MODE__,currentMode='chat',messages=[],pendingImages=[],chatHistory=[],MSG_MAX=60;
/*__KB_INJECT__*/
var KB_DATA={};
var KB_TAGS={};
''' + KNOWLEDGE_SELECTOR_JS + '''
''' + SYSTEM_PROMPTS_JS + r'''
window.onload=function(){apiKey=localStorage.getItem('msk_api_key')||DEFAULT_KEY;if(apiKey&&apiKey.startsWith('sk-')){var el=document.getElementById('setupOverlay');if(el)el.style.display='none'}}
function saveChatHistory(){var h=[];for(var i=0;i<chatHistory.length;i++){var m=chatHistory[i];h.push({r:m.role,t:m.text.substring(0,5000)});}if(h.length>MSG_MAX)h=h.slice(h.length-MSG_MAX);localStorage.setItem('msk_chat_hist',JSON.stringify(h))}function restoreChatHistory(){try{var h=JSON.parse(localStorage.getItem('msk_chat_hist'));if(h&&h.length>0){chatHistory=h;var c=document.getElementById('chat');c.innerHTML='';for(var i=0;i<h.length;i++){var cls=h[i].r==='user'?'user':'assistant';c.innerHTML+='<div class=msg '+cls+'><div class=avatar>'+((h[i].r==='user')?'👤':'🦴')+'</div><div class=bubble>'+h[i].t+'</div></div>'}c.scrollTop=c.scrollHeight}}catch(e){}}restoreChatHistory();
function saveKey(){var k=document.getElementById('apiKeyInput').value.trim();if(!k||!k.startsWith('sk-')){alert('请输入有效的API Key');return}apiKey=k;localStorage.setItem('msk_api_key',k);document.getElementById('setupOverlay').style.display='none'}
function handleImage(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(ev){var b64=ev.target.result;pendingImages.push(b64);var chat=document.getElementById('chat');chat.innerHTML+='<div class="msg user"><div class="avatar">👤</div><div class="bubble">📷 图片已上传 ('+(f.size/1024).toFixed(0)+'KB)<br><img src="'+b64+'" style="max-width:200px;border-radius:8px;margin-top:6px"></div></div>';chat.scrollTop=chat.scrollHeight;document.getElementById('imgUpload').value='';};r.readAsDataURL(f)}
function switchMode(m,el){currentMode=m;var titles={chat:'💬 智能对话',screen:'🚩 红旗筛查',intake:'📝 结构化问诊',assess:'🔬 循证评估',plan:'📋 康复方案',record:'📋 病历书写',report:'📄 报告生成',edu:'📖 患者教育'};document.getElementById('modeTitle').textContent=titles[m];var b=document.getElementById('modeBadge');b.textContent=m;b.className='mode-badge '+m;var all=document.querySelectorAll('.nav-item');for(var i=0;i<all.length;i++)all[i].classList.remove('active');el.classList.add('active');messages=[];pendingImages=[];document.getElementById('chat').innerHTML='<div class="msg assistant"><div class="avatar">🦴</div><div class="bubble">已切换到<strong>'+titles[m]+'</strong>模式。<br>相关知识库文件将自动匹配。<br>📷 可上传X光/MRI/超声图片辅助评估。</div></div>'}
async function send(){var text=document.getElementById('userInput').value.trim();var hasImages=pendingImages.length>0;if(!text&&!hasImages)return;if(!apiKey||!apiKey.startsWith('sk-')){alert('请先输入有效的API Key (以sk-开头)');return}
var knowledge=getRelevantKnowledge(currentMode,text);var sys=SYSTEM_PROMPTS[currentMode]+'\n\n=== 知识库内容(智能分块) ===\n请严格基于以下内容回答，引用来源文件。知识库中没有的明确说明。\n⚠️结尾必须: 本内容为AI辅助生成，需主诊医生核准后使用。\n\n'+knowledge;
if(messages.length===0){messages=[{role:'system',content:sys}];}else{messages[0]={role:'system',content:sys};}
// Build user message with images if present
var userMsg={role:'user'};
if(hasImages){var parts=[{type:'text',text:text||'请分析这张图片'}];for(var i=0;i<pendingImages.length;i++){parts.push({type:'image_url',image_url:{url:pendingImages[i]}})}userMsg.content=parts;}else{userMsg.content=text;}
messages.push(userMsg);
var chat=document.getElementById('chat');if(!hasImages){chat.innerHTML+='<div class="msg user"><div class="avatar">👤</div><div class="bubble">'+escapeHtml(text)+'</div></div>';}document.getElementById('userInput').value='';pendingImages=[];chatHistory.push({role:'user',text:text||'[图片]'});saveChatHistory();
var loadId='load_'+Date.now();chat.innerHTML+='<div class="msg assistant" id="'+loadId+'"><div class="avatar">🦴</div><div class="bubble">⏳ 分析中（已匹配知识文件）...</div></div>';chat.scrollTop=chat.scrollHeight;
if(SHARE_MODE){var cnt=(knowledge.match(/===/g)||[]).length/2;document.getElementById(loadId).querySelector('.bubble').innerHTML='<strong>分享版</strong> — API不可用。<br><br>已智能匹配 <strong>'+cnt+'</strong> 个知识文件。<br>配置API Key后可使用完整功能。';return}
try{var resp=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+apiKey},body:JSON.stringify({model:MODEL,messages:messages,temperature:0.3,max_tokens:16384})});var data=await resp.json();var reply=data.choices?.[0]?.message?.content;if(!reply){var errMsg=data.error?.message||JSON.stringify(data).substring(0,200);document.getElementById(loadId).querySelector('.bubble').innerHTML='❌ API错误: '+errMsg;return}document.getElementById(loadId).querySelector('.bubble').innerHTML=formatMd(reply);messages.push({role:'assistant',content:reply});chatHistory.push({role:'assistant',text:reply});saveChatHistory()}catch(e){document.getElementById(loadId).querySelector('.bubble').innerHTML='❌ 请求失败: '+e.message+'. 请检查API Key是否正确(以sk-开头)或网络连接。'}chat.scrollTop=chat.scrollHeight}
function escapeHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function formatMd(s){return s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/### (.+)/g,'<h3>$1</h3>').replace(/## (.+)/g,'<h2>$1</h2>').replace(/🚩/g,'<span class="flag">🚩</span>').replace(/\n/g,'<br>').replace(/- (.+)/g,'• $1')}
</script></body></html>'''

# ── Sidebar KB HTML ──
def sidebar_html():
    cats = {}
    for root, dirs, files in os.walk(KB_DIR):
        rel = os.path.relpath(root, KB_DIR)
        if rel == '.': rel = '核心'
        mds = [f for f in files if f.endswith('.md')]
        if mds: cats[rel] = len(mds)
    icons = {'核心':'📄','_cross-refs':'🔗','gibbons-pelvis-sij':'📘','netter-orthopaedic-clinical-exam':'🔬',
             'kisner-therapeutic-exercise':'🏃','micheo-msk-quick-reference':'📋','ombregt-orthopaedic-medicine':'📐',
             'series-slides':'📽️','ortho-1510-qa':'📗','wechat-articles':'💬'}
    h = ''
    for cat in sorted(cats.keys()):
        icon = icons.get(cat, '📄')
        h += f'<div class="sidebar-section">{icon} {cat} ({cats[cat]})</div>\n'
    return h

def build():
    print("🦴 MSK V2.1 深度知识版构建...")
    kb = build_enhanced_knowledge_js()
    tags = build_tag_map(kb)

    # Serialize KB data as JS
    kb_js_parts = []
    for name, data in sorted(kb.items()):
        # Clean for JS embedding
        chunk = data['chunk'].replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n')
        kb_js_parts.append(f"KB_DATA['{name}']={{chunk:'{chunk}',size:{data['size']}}};")

    # Serialize tags
    tag_js_parts = []
    for name, tset in sorted(tags.items()):
        tags_str = ','.join(f'"{t}"' for t in tset)
        tag_js_parts.append(f"KB_TAGS['{name}']=new Set([{tags_str}]);")

    kb_js = 'var KB_DATA={};var KB_TAGS={};\n' + '\n'.join(kb_js_parts) + '\n' + '\n'.join(tag_js_parts)

    total_size = sum(d['size'] for d in kb.values())

    # Build SELF-USE version (with API)
    html = HTML_TEMPLATE
    # Self-use: embed real key, remove overlay
    html = html.replace("__API_KEY__", "sk-e670b4ca33dd4dddb84a954bc1983a9e")
    html = html.replace("__SHARE_MODE__", "false")
    # Strip overlay div
    html = re.sub(r'<div id="setupOverlay".*?</div>\s*</div>\s*</div>', '', html, flags=re.DOTALL)
    html = html.replace('__SHARE_MODE__', 'false')
    html = html.replace('__KB_DATA__', '{}')
    html = html.replace('__KB_TAGS__', '{}')
    html = html.replace('__SIDEBAR_KB__', sidebar_html())
    html = html.replace('__KB_COUNT__', str(len(kb)))
    html = html.replace('__KB_SIZE__', str(total_size//1024))
    html = html.replace('var KB_DATA=__KB_DATA__;', 'var KB_DATA={};')
    html = html.replace('var KB_TAGS=__KB_TAGS__;', 'var KB_TAGS={};')
    html = html.replace('/*__KB_INJECT__*/', kb_js)
    path = os.path.join(BASE, 'msk-rehab-app.html')
    with open(path, 'w', encoding='utf-8') as f: f.write(html)
    print(f"  自用版: msk-rehab-app.html ({os.path.getsize(path)/1024:.0f}KB)")

    # Build SHARE version — branded + knowledge ENCRYPTED with base64
    import base64 as b64
    kb_js_encoded = b64.b64encode(kb_js.encode('utf-8')).decode('ascii')
    # Decoder: atob() decodes base64, then eval() executes the JS assignments
    kb_decoder_js = f"var _enc='{kb_js_encoded}';eval(atob(_enc));"

    share_html = HTML_TEMPLATE
    share_html = share_html.replace('__API_KEY__', '')  # empty = user must enter own key
    share_html = share_html.replace('__SHARE_MODE__', 'false')  # Full API mode, user enters own key
    share_html = share_html.replace('__SIDEBAR_KB__', sidebar_html())
    share_html = share_html.replace('__KB_COUNT__', str(len(kb)))
    share_html = share_html.replace('__KB_SIZE__', str(total_size//1024))
    share_html = share_html.replace('var KB_DATA=__KB_DATA__;', 'var KB_DATA={};')
    share_html = share_html.replace('var KB_TAGS=__KB_TAGS__;', 'var KB_TAGS={};')
    # Inject base64-encoded knowledge (NOT plaintext!)
    share_html = share_html.replace('var apiKey=', kb_decoder_js + '\nvar apiKey=')
    # Branding
    share_html = share_html.replace(
        '分享版无需Key · Key仅保存在本地',
        '王以文 · 郑州大学第三附属医院 · 康复医学科')
    share_html = share_html.replace(
        '肌骨康复智能体 V3</h2><div class="sub">8部专著',
        '肌骨康复智能体 V3</h2><div class="sub">王以文 ｜ 郑大三附院 康复医学科')
    # Also brand sidebar footer
    share_html = share_html.replace(
        '王以文<br>郑州大学第三附属医院<br>康复医学科',
        '王以文 · 郑州大学第三附属医院<br>康复医学科')
    path2 = os.path.join(BASE, 'MSK_Rehab_Agent_V3_Share.html')
    with open(path2, 'w', encoding='utf-8') as f: f.write(share_html)
    print(f"  分享版: MSK_Rehab_Agent_V3_Share.html ({os.path.getsize(path2)/1024:.0f}KB) [加密+品牌]")

    print(f"\n✅ 构建完成! {len(kb)}文件 · {total_size/1024:.0f}KB · 智能分块嵌入")

if __name__ == '__main__':
    build()
