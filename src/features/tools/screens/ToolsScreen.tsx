import React, { useState } from 'react'
import { searchKnowledge } from '../../../core/data/embeddedKnowledge'

const sendToChat = (tool: string, summary: string) => {
  window.dispatchEvent(new CustomEvent('chat:quickstart', { detail: `[工具: ${tool}]\n${summary}\n\n请基于以上结果进行临床分析。` }))
  window.dispatchEvent(new CustomEvent('nav:switch', { detail: { tab: 'chat' } }))
}

// ═══════════════════════════════════════════════════════════
// 1. 红旗筛查 — 勾选+自动结论
// ═══════════════════════════════════════════════════════════
const FLAGS = [
  { id: 'ce', label: '马尾综合征', signs: '鞍区麻木 / 尿潴留 / 双侧坐骨神经痛 / 进行性下肢无力', action: '立即转诊急诊，行急诊MRI' },
  { id: 'tumor', label: '肿瘤', signs: '夜间痛 / 不明原因体重下降 / 癌症史 / >50岁新发疼痛', action: '行影像学检查，转诊肿瘤科' },
  { id: 'infection', label: '感染', signs: '发热寒战 / 近期感染史 / 免疫抑制 / 静脉用药史', action: '查血常规+CRP+血培养，考虑抗生素' },
  { id: 'fracture', label: '骨折', signs: '重大创伤 / 骨质疏松+轻微创伤 / 长期使用类固醇', action: '行X线检查，必要时CT/MRI' },
  { id: 'inflamm', label: '炎性疾病', signs: '晨僵>1小时 / 多关节对称性 / 休息后加重', action: '查ESR+CRP+RF+anti-CCP，转诊风湿科' },
  { id: 'vascular', label: '血管急症', signs: '撕裂样剧痛 / 搏动性肿块 / 脉搏不对称', action: '立即行血管超声或CTA，考虑血管外科急会诊' },
]

const RedFlagsScreen: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const positives = FLAGS.filter(f => checked[f.id])
  const hasAny = positives.length > 0

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>红旗筛查</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '14px' }}>逐项勾选阳性发现，自动生成筛查结论和处理建议【来源：red-flags-screening.md；NICE NG59, 2020】</p>
      {FLAGS.map(f => (
        <label key={f.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 14px', marginBottom: '6px', background: checked[f.id] ? '#fee2e2' : 'var(--card)', borderRadius: '8px', border: '1px solid', borderColor: checked[f.id] ? '#dc2626' : 'var(--border)', cursor: 'pointer', boxShadow: 'var(--shadow)' }}>
          <input type="checkbox" checked={!!checked[f.id]} onChange={e => setChecked(p => ({ ...p, [f.id]: e.target.checked }))} style={{ marginTop: '3px', width: '18px', height: '18px', accentColor: '#dc2626' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: checked[f.id] ? '#dc2626' : 'var(--text)' }}>{checked[f.id] ? '🚩 ' : ''}{f.label}</div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '3px' }}>{f.signs}</div>
            {checked[f.id] && <div style={{ fontSize: '11px', color: '#dc2626', marginTop: '4px', fontWeight: 600 }}>处理：{f.action}</div>}
          </div>
        </label>
      ))}
      {hasAny ? (
        <div style={{ marginTop: '14px', padding: '14px', background: '#fef2f2', borderRadius: '8px', border: '2px solid #dc2626' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#dc2626', marginBottom: '8px' }}>筛查结论</div>
          <div style={{ fontSize: '12px', lineHeight: 1.8 }}>{positives.length}项红旗阳性：{positives.map(f => f.label).join('、')}</div>
          <div style={{ fontSize: '12px', marginTop: '8px', lineHeight: 1.8 }}>{positives.map(f => <div key={f.id}>· {f.label}：{f.action}</div>)}</div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', marginTop: '10px' }}>建议：{positives.length >= 2 ? '多项红旗阳性，需紧急处理，建议立即转诊或会诊' : '单项红旗阳性，请按上述建议处理并密切随访'}</div>
          <button onClick={() => sendToChat('红旗筛查', positives.map(f => `${f.label}阳性: ${f.action}`).join('; '))} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>将此筛查结论发送到对话分析</button>
        </div>
      ) : <div style={{ marginTop: '12px', padding: '12px', background: '#d1fae5', borderRadius: '8px', fontSize: '13px', fontWeight: 600, color: '#065f46', textAlign: 'center' }}>未发现红旗征象，可继续常规评估流程</div>}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// 2. 黄旗筛查 — 勾选+自动分层
// ═══════════════════════════════════════════════════════════
const YELLOW_FLAGS = [
  { id: 'a', cat: 'A-态度', label: '疼痛灾难化信念', check: 'PCS > 30分', guide: '推荐CBT认知行为治疗，疼痛神经科学教育' },
  { id: 'b', cat: 'B-信念', label: '恐惧回避信念', check: 'FABQ-W > 20 或 FABQ-PA > 14', guide: '分级暴露+行为实验，逐步恢复活动' },
  { id: 'c', cat: 'C-赔偿', label: '赔偿/诉讼问题', check: '涉及工伤赔偿或人身损害诉讼', guide: '客观功能评估，多学科协作，尽早返工计划' },
  { id: 'd', cat: 'D-诊断', label: '诊断不明确/医源性标签', check: '诊断含糊或被贴负面标签', guide: '明确诊断，使用中性语言，避免医源性恐惧' },
  { id: 'e', cat: 'E-情绪', label: '抑郁/焦虑', check: 'PHQ-9 >= 10 或 GAD-7 >= 10', guide: '心理科会诊，考虑SSRI类药物，正念减压' },
  { id: 'f', cat: 'F-家庭', label: '家庭/工作因素', check: '家庭过度保护或工作不满意', guide: '家庭宣教，职业康复咨询，工作场所评估' },
]

const YellowFlagsScreen: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const count = Object.values(checked).filter(v => v).length
  const level = count >= 4 ? { text: '高风险', color: '#dc2626', bg: '#fee2e2', guide: '需要多学科团队介入（心理+康复+社工），建议转诊至综合疼痛康复中心' }
    : count >= 2 ? { text: '中风险', color: '#f59e0b', bg: '#fef3c7', guide: '建议增加心理社会干预模块，康复方案中包含认知行为策略' }
    : count >= 1 ? { text: '低风险', color: '#10b981', bg: '#d1fae5', guide: '常规康复管理，注意随访监测心理状态变化' }
    : { text: '未检出', color: '#10b981', bg: '#d1fae5', guide: '心理社会风险因素未检出，按标准肌骨康复流程管理' }

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>黄旗心理社会筛查</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '14px' }}>ABCDEF六维框架，逐项勾选后自动评估风险等级【来源：yellow-flags-screening.md；psychosocial-screening.md】</p>
      {YELLOW_FLAGS.map(f => (
        <label key={f.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 14px', marginBottom: '6px', background: checked[f.id] ? '#fef3c7' : 'var(--card)', borderRadius: '8px', border: '1px solid', borderColor: checked[f.id] ? '#f59e0b' : 'var(--border)', cursor: 'pointer', boxShadow: 'var(--shadow)' }}>
          <input type="checkbox" checked={!!checked[f.id]} onChange={e => setChecked(p => ({ ...p, [f.id]: e.target.checked }))} style={{ marginTop: '3px', width: '18px', height: '18px', accentColor: '#f59e0b' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '12px', fontWeight: 700 }}><span style={{ color: '#92400e' }}>{f.cat}</span> — {f.label}</div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>筛查标准：{f.check}</div>
            {checked[f.id] && <div style={{ fontSize: '11px', color: '#92400e', marginTop: '3px', fontWeight: 600 }}>干预方向：{f.guide}</div>}
          </div>
        </label>
      ))}
      <div style={{ marginTop: '14px', padding: '14px', background: level.bg, borderRadius: '8px', borderLeft: '4px solid', borderLeftColor: level.color }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: level.color }}>分层结果：{level.text}（{count}/6项阳性）</div>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.6 }}>{level.guide}</div>
        <button onClick={() => sendToChat('黄旗筛查', `${count}项阳性，风险等级：${level.text}。${level.guide}`)} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>将此结论发送到对话分析</button>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// 3. 药物检查 — 多选→自动检查相互作用
// ═══════════════════════════════════════════════════════════
const DRUGS = [
  { id: 'nsaids', name: 'NSAIDs (布洛芬/双氯芬酸/塞来昔布)' },
  { id: 'warfarin', name: '华法林' },
  { id: 'acei', name: 'ACEI/ARB (降压药)' },
  { id: 'tramadol', name: '曲马多' },
  { id: 'ssri', name: 'SSRIs (舍曲林/氟西汀)' },
  { id: 'muscle', name: '肌松药 (乙哌立松/巴氯芬)' },
  { id: 'opioid', name: '阿片类 (吗啡/羟考酮)' },
  { id: 'gabapentin', name: '加巴喷丁/普瑞巴林' },
  { id: 'steroid', name: '糖皮质激素 (泼尼松)' },
]

const INTERACTIONS: Record<string, { with: string; effect: string; severity: string }[]> = {
  nsaids: [
    { with: 'warfarin', effect: '出血风险显著增加（胃肠道+中枢神经系统）', severity: 'severe' },
    { with: 'acei', effect: '降压效果减弱，肾毒性增加', severity: 'moderate' },
    { with: 'steroid', effect: '消化道出血风险叠加，绝对禁止联用', severity: 'severe' },
  ],
  tramadol: [
    { with: 'ssri', effect: '5-HT综合征风险，QTc延长', severity: 'severe' },
    { with: 'opioid', effect: '呼吸抑制和镇静作用协同增强', severity: 'moderate' },
  ],
  muscle: [
    { with: 'opioid', effect: '呼吸抑制和镇静作用叠加', severity: 'moderate' },
  ],
  gabapentin: [
    { with: 'opioid', effect: '呼吸抑制风险增加', severity: 'moderate' },
  ],
  ssri: [
    { with: 'tramadol', effect: '5-HT综合征风险，QTc延长', severity: 'severe' },
  ],
}

const DrugChecker: React.FC = () => {
  const [selected, setSelected] = useState<string[]>([])
  const toggle = (id: string) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  const results: { drug1: string; drug2: string; effect: string; severity: string }[] = []
  for (let i = 0; i < selected.length; i++) {
    for (let j = i + 1; j < selected.length; j++) {
      const ix1 = INTERACTIONS[selected[i]]?.filter(x => x.with === selected[j]) || []
      const ix2 = INTERACTIONS[selected[j]]?.filter(x => x.with === selected[i]) || []
      for (const ix of [...ix1, ...ix2]) {
        const d1 = DRUGS.find(d => d.id === selected[i])!.name.split('(')[0].trim()
        const d2 = DRUGS.find(d => d.id === selected[j])!.name.split('(')[0].trim()
        results.push({ drug1: d1, drug2: d2, effect: ix.effect, severity: ix.severity })
      }
    }
  }

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>药物相互作用检查</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '14px' }}>勾选患者正在使用的药物，系统自动检查相互作用【来源：drug-interactions.md；pharmacological-management.md】</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
        {DRUGS.map(d => (
          <label key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', background: selected.includes(d.id) ? 'var(--primary-light)' : 'var(--card)', borderRadius: '8px', border: '1px solid', borderColor: selected.includes(d.id) ? 'var(--primary)' : 'var(--border)', cursor: 'pointer', fontSize: '13px' }}>
            <input type="checkbox" checked={selected.includes(d.id)} onChange={() => toggle(d.id)} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />{d.name}
          </label>
        ))}
      </div>
      {selected.length >= 2 && (
        <div style={{ padding: '14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px' }}>检查结果 ({results.length}项相互作用)</div>
          {results.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 600 }}>未发现已知的严重相互作用</div>
          ) : results.map((r, i) => (
            <div key={i} style={{ padding: '10px 14px', marginBottom: '6px', background: r.severity === 'severe' ? '#fee2e2' : '#fef3c7', borderRadius: '8px', borderLeft: `3px solid ${r.severity === 'severe' ? '#dc2626' : '#f59e0b'}` }}>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>{r.drug1} + {r.drug2} <span style={{ color: r.severity === 'severe' ? '#dc2626' : '#92400e', fontSize: '11px' }}>[{r.severity === 'severe' ? '严重' : '中等'}]</span></div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '3px' }}>{r.effect}</div>
            </div>
          ))}
          <button onClick={() => sendToChat('药物检查', `选定药物: ${selected.map(s => DRUGS.find(d => d.id === s)?.name.split('(')[0]).join(', ')}。${results.length}项相互作用。` + results.map(r => `${r.drug1}+${r.drug2}: ${r.effect}`).join('; '))} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>将此检查结果发送到对话分析</button>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// 4. 疼痛慢性化风险计数 — 勾选+自动概率
// ═══════════════════════════════════════════════════════════
const RISK_FACTORS = [
  { id: 'r1', label: '疼痛持续超过3个月' },
  { id: 'r2', label: 'FABQ-W 超过20分（恐惧回避）' },
  { id: 'r3', label: 'PCS 超过30分（高灾难化）' },
  { id: 'r4', label: 'PHQ-9 达到或超过10分（抑郁）' },
  { id: 'r5', label: '低社会支持（独居/缺少照护）' },
  { id: 'r6', label: '多部位疼痛（3个及以上部位）' },
]

const PainChronification: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const count = Object.values(checked).filter(v => v).length
  const risk = count >= 4 ? { level: '极高风险', prob: '>90%', color: '#dc2626', guide: '建议立即启动多学科疼痛康复计划，包括心理干预和职业康复' }
    : count >= 3 ? { level: '高风险', prob: '>80%', color: '#ef4444', guide: '慢性化概率超过80%，应在急性期就引入心理社会干预' }
    : count >= 2 ? { level: '中风险', prob: '40-60%', color: '#f59e0b', guide: '需关注心理社会因素，强化患者教育，定期随访' }
    : { level: '低风险', prob: '<20%', color: '#10b981', guide: '常规管理，关注疼痛持续时间变化' }

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>疼痛慢性化风险计数</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '14px' }}>6因子风险模型：勾选阳性因子，自动计算慢性化概率【来源：pain-chronification-prediction.md】</p>
      {RISK_FACTORS.map(f => (
        <label key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', marginBottom: '6px', background: checked[f.id] ? 'var(--primary-light)' : 'var(--card)', borderRadius: '8px', border: '1px solid', borderColor: checked[f.id] ? 'var(--primary)' : 'var(--border)', cursor: 'pointer', fontSize: '13px', boxShadow: 'var(--shadow)' }}>
          <input type="checkbox" checked={!!checked[f.id]} onChange={e => setChecked(p => ({ ...p, [f.id]: e.target.checked }))} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />{f.label}
        </label>
      ))}
      <div style={{ marginTop: '14px', padding: '16px', background: risk.color === '#10b981' ? '#d1fae5' : risk.color === '#f59e0b' ? '#fef3c7' : '#fee2e2', borderRadius: '8px', borderLeft: '4px solid', borderLeftColor: risk.color }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '15px', fontWeight: 700, color: risk.color }}>{risk.level}</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: risk.color }}>{count}/6</div>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>慢性化概率：{risk.prob}。{risk.guide}</div>
        <button onClick={() => sendToChat('慢性化风险', `${count}/6项阳性，风险等级：${risk.level}，慢性化概率${risk.prob}。${risk.guide}`)} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>将此结果发送到对话分析</button>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// 5. 疼痛评估 — 输入分数→自动解读
// ═══════════════════════════════════════════════════════════
const PainAssessment: React.FC = () => {
  const [vas, setVas] = useState(''); const [dn4, setDn4] = useState(''); const [odi, setOdi] = useState('')
  const vasR = vas ? (Number(vas) <= 3 ? '轻度' : Number(vas) <= 6 ? '中度' : '重度') : ''
  const dn4R = dn4 ? (Number(dn4) >= 4 ? '阳性（神经病理性疼痛可能性大）' : '阴性（伤害性疼痛可能性大）') : ''
  const odiR = odi ? (Number(odi) <= 20 ? '轻度残疾' : Number(odi) <= 40 ? '中度残疾' : Number(odi) <= 60 ? '重度残疾' : '极重度残疾') : ''

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>疼痛评估计算器</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '14px' }}>输入评分数值，自动解读【来源：pain-assessment-tools.md；disability-scales.md】</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[{ k: 'vas', v: vas, sv: setVas, label: 'VAS/NRS 疼痛强度 (0-10)', r: vasR, colors: { '轻度': '#10b981', '中度': '#f59e0b', '重度': '#dc2626' } },
          { k: 'dn4', v: dn4, sv: setDn4, label: 'DN4 神经病理性疼痛筛查 (0-10)', r: dn4R, colors: {} },
          { k: 'odi', v: odi, sv: setOdi, label: 'ODI 下背痛功能指数 (0-100%)', r: odiR, colors: {} }].map(t => (
          <div key={t.k} style={{ padding: '12px', background: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>{t.label}</div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input type="number" value={t.v} onChange={e => t.sv(e.target.value)} placeholder="输入" style={{ width: '80px', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '14px', fontFamily: 'inherit', textAlign: 'center' }} />
              {t.r && <span style={{ fontSize: '13px', fontWeight: 600, color: t.r.includes('阳性') || t.r.includes('重度') || t.r.includes('极重') ? '#dc2626' : t.r.includes('中度') ? '#f59e0b' : '#10b981' }}>{t.r}</span>}
            </div>
          </div>
        ))}
        {(vas || dn4 || odi) && (
          <div style={{ padding: '14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>评估结果摘要</div>
            <div style={{ fontSize: '12px', lineHeight: 1.8 }}>{vasR && <div>VAS {vas}分 — {vasR}疼痛</div>}{dn4R && <div>DN4 {dn4}分 — {dn4R}</div>}{odiR && <div>ODI {odi}% — {odiR}</div>}</div>
            <button onClick={() => sendToChat('疼痛评估', `VAS ${vas}分(${vasR}) / DN4 ${dn4}分(${dn4R}) / ODI ${odi}%(${odiR})。请进行临床解读。`)} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>发送结果到对话分析</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// 6. 功能评估 — 输入数值→对比正常值
// ═══════════════════════════════════════════════════════════
const FUNCTIONAL_TESTS = [
  { key: 'tsts', label: '5次坐站测试 (5TSTS)', unit: '秒', norm: '< 15', normVal: 15, lowerBetter: true },
  { key: 'tug', label: '计时起走测试 (TUG)', unit: '秒', norm: '< 10', normVal: 10, lowerBetter: true },
  { key: 'mwt', label: '6分钟步行测试 (6MWT)', unit: '米', norm: '> 400', normVal: 400, lowerBetter: false },
  { key: 'grip', label: '握力测试', unit: 'kg', norm: '男>30/女>20', normVal: 25, lowerBetter: false },
  { key: 'plank', label: '俯桥/平板支撑', unit: '秒', norm: '> 60', normVal: 60, lowerBetter: false },
  { key: 'balance', label: '单腿站立 (闭眼)', unit: '秒', norm: '> 30', normVal: 30, lowerBetter: false },
]

const FunctionalAssess: React.FC = () => {
  const [values, setValues] = useState<Record<string, string>>({})
  const results = FUNCTIONAL_TESTS.filter(t => values[t.key]).map(t => {
    const val = Number(values[t.key])
    return { ...t, value: val, pass: t.lowerBetter ? val <= t.normVal : val >= t.normVal }
  })

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>功能测试评估</h3>
      <p style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '14px' }}>输入测试数值，自动对比正常值【来源：functional-assessment.md】</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {FUNCTIONAL_TESTS.map(t => (
          <div key={t.key} style={{ padding: '12px', background: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>{t.label}</div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input type="number" value={values[t.key] || ''} onChange={e => setValues(p => ({ ...p, [t.key]: e.target.value }))} placeholder={t.unit} style={{ width: '80px', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '14px', fontFamily: 'inherit', textAlign: 'center' }} />
              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>正常值: {t.norm}{t.unit}</span>
              {values[t.key] && <span style={{ fontSize: '13px', fontWeight: 600, color: (t.lowerBetter ? Number(values[t.key]) <= t.normVal : Number(values[t.key]) >= t.normVal) ? '#10b981' : '#dc2626' }}>{(t.lowerBetter ? Number(values[t.key]) <= t.normVal : Number(values[t.key]) >= t.normVal) ? '正常' : '异常'}</span>}
            </div>
          </div>
        ))}
      </div>
      {results.length > 0 && (
        <div style={{ marginTop: '14px', padding: '14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>评估结果</div>
          <div style={{ fontSize: '12px', lineHeight: 1.8 }}>{results.map(t => <div key={t.key}>{t.label}: {t.value}{t.unit} — <span style={{ color: t.pass ? '#10b981' : '#dc2626', fontWeight: 600 }}>{t.pass ? '达标' : '未达标'}</span>（正常值: {t.norm}{t.unit}）</div>)}</div>
          <button onClick={() => sendToChat('功能评估', results.map(t => `${t.label}: ${t.value}${t.unit}(${t.pass ? '达标' : '未达标'})`).join('; ') + '。请进行功能分析并制定康复目标。')} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>发送结果到对话分析</button>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
// 简单展示工具
// ═══════════════════════════════════════════════════════════
const RTWPredictor: React.FC = () => (
  <div style={{ padding: '16px' }}>
    <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>重返工作预测</h3>
    <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px' }}>Örebro/START Back模型【来源：return-to-work-prediction.md】</p>
    <div style={{ padding: '14px', background: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
      <table style={{ width: '100%', fontSize: '12px' }}><tbody>
        <tr><td style={{ fontWeight: 700, padding: '6px' }}>低风险</td><td style={{ padding: '6px' }}>Örebro &lt; 90 / PSEQ &gt; 40</td><td style={{ padding: '6px', color: '#10b981' }}>4周内返工率 &gt; 85%</td></tr>
        <tr><td style={{ fontWeight: 700, padding: '6px' }}>中风险</td><td style={{ padding: '6px' }}>Örebro 90-130 / PSEQ 20-40</td><td style={{ padding: '6px', color: '#f59e0b' }}>需康复干预</td></tr>
        <tr><td style={{ fontWeight: 700, padding: '6px' }}>高风险</td><td style={{ padding: '6px' }}>Örebro &gt; 130 / PSEQ &lt; 20</td><td style={{ padding: '6px', color: '#ef4444' }}>需多学科康复</td></tr>
      </tbody></table>
      <button onClick={() => sendToChat('返工预测', 'Örebro/START Back返工预测模型')} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>发送到对话分析</button>
    </div>
  </div>
)

const KOAProgression: React.FC = () => (
  <div style={{ padding: '16px' }}>
    <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>KOA进展预测</h3>
    <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px' }}>膝骨关节炎结构进展风险因子【来源：koa-progression-prediction.md】</p>
    <div style={{ padding: '14px', background: '#fef2f2', borderRadius: '8px', borderLeft: '4px solid #dc2626' }}>
      <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>高风险因子</div>
      <div style={{ fontSize: '12px', lineHeight: 2.2 }}>
        <div>KL分级≥3级 — OR 4.2</div><div>内翻力线 &gt; 5° — OR 3.1</div>
        <div>BMI &gt; 30 — OR 2.8</div><div>半月板撕裂(不稳型) — OR 2.5</div>
        <div>持续性滑膜炎(MRI) — OR 2.3</div><div>膝痛VAS &gt; 5持续&gt; 6月 — OR 1.9</div>
      </div>
      <button onClick={() => sendToChat('KOA进展', '膝骨关节炎进展预测风险因子')} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>发送到对话分析</button>
    </div>
  </div>
)

const ExercisePrescription: React.FC = () => (
  <div style={{ padding: '16px' }}>
    <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>FITT-VP运动处方</h3>
    <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px' }}>基于Kisner运动治疗学+ACSM指南【来源：exercise-therapy-evidence.md】</p>
    <table style={{ width: '100%', fontSize: '12px' }}><tbody>
      <tr><td style={{ fontWeight: 700, padding: '6px' }}>F 频率</td><td style={{ padding: '6px' }}>急性: 3-5天/周</td><td style={{ padding: '6px' }}>慢性: 3-5天/周</td></tr>
      <tr><td style={{ fontWeight: 700, padding: '6px' }}>I 强度</td><td style={{ padding: '6px' }}>Borg 11-13 (轻-中)</td><td style={{ padding: '6px' }}>Borg 13-15 (中-较大)</td></tr>
      <tr><td style={{ fontWeight: 700, padding: '6px' }}>T 时间</td><td style={{ padding: '6px' }}>15-30min</td><td style={{ padding: '6px' }}>30-60min</td></tr>
      <tr><td style={{ fontWeight: 700, padding: '6px' }}>T 类型</td><td style={{ padding: '6px' }}>ROM/核心/低负荷</td><td style={{ padding: '6px' }}>抗阻/有氧/灵活性组合</td></tr>
      <tr><td style={{ fontWeight: 700, padding: '6px' }}>V 量</td><td style={{ padding: '6px' }}>低量, 避免加重</td><td style={{ padding: '6px' }}>12-15RMx2-3组</td></tr>
      <tr><td style={{ fontWeight: 700, padding: '6px' }}>P 进阶</td><td style={{ padding: '6px' }}>疼痛≤2/10后进阶</td><td style={{ padding: '6px' }}>每2-4周评估进阶</td></tr>
    </tbody></table>
    <button onClick={() => sendToChat('FITT-VP运动处方', '基于Kisner运动治疗学的运动处方原则')} style={{ width: '100%', marginTop: '10px', padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>发送到对话分析</button>
  </div>
)

const EvidenceLookup: React.FC = () => {
  const [s, setS] = useState(''); const [r, setR] = useState<ReturnType<typeof searchKnowledge>>([])
  const handleSearch = () => { if (s.trim()) setR(searchKnowledge(s, 10)); else setR([]) }
  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '8px' }}>循证知识检索 (168个条目)</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input type="text" value={s} onChange={e => setS(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="搜索：腰痛/膝OA/冻结肩/神经阻滞..." style={{ flex: 1, padding: '10px', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit' }} />
        <button onClick={handleSearch} style={{ padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit' }}>搜索</button>
      </div>
      {r.map((d, i) => (
        <button key={i} onClick={() => sendToChat('知识引用 - ' + d.path, d.content.slice(0, 500))} style={{ width: '100%', textAlign: 'left', padding: '10px 14px', marginBottom: '6px', background: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'inherit', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text)' }}>{d.path}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', maxHeight: '60px', overflow: 'hidden' }}>{d.content.slice(0, 200)}</div>
          <div style={{ fontSize: '10px', color: 'var(--primary)', marginTop: '4px' }}>点击引用此来源到对话</div>
        </button>
      ))}
    </div>
  )
}

const SimilarCases: React.FC = () => (
  <div style={{ padding: '16px' }}>
    <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>相似病例查询</h3>
    <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px' }}>20例结构化病例 (CLBP/NP/KOA/SP/FM/MPS/HIP/ANKLE)</p>
    <button onClick={() => { window.dispatchEvent(new CustomEvent('nav:switch', { detail: { tab: 'cases' } })) }} style={{ width: '100%', padding: '12px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 600, fontFamily: 'inherit' }}>跳转到病例管理页浏览全部病例</button>
  </div>
)

// ═══════════════════════════════════════════════════════════
// Main
// ═══════════════════════════════════════════════════════════
type ToolKey = 'pain_chronic' | 'rtw' | 'koa_prog' | 'red_flags' | 'yellow_flags' | 'pain_assess' | 'func_assess' | 'drug' | 'exercise' | 'evidence' | 'similar'
const TOOLS: { key: ToolKey; icon: string; title: string; desc: string; category: string }[] = [
  { key: 'pain_chronic', icon: '⏱', title: '慢性化预测', desc: '6因子勾选→自动计算概率', category: '预测' },
  { key: 'rtw', icon: '💼', title: '返工预测', desc: 'Örebro/START Back分层', category: '预测' },
  { key: 'koa_prog', icon: '🦿', title: 'KOA进展', desc: '膝OA结构进展风险因子', category: '预测' },
  { key: 'red_flags', icon: '🚩', title: '红旗筛查', desc: '逐项勾选→自动生成结论', category: '安全' },
  { key: 'yellow_flags', icon: '🟡', title: '黄旗筛查', desc: 'ABCDEF勾选→风险分层', category: '安全' },
  { key: 'drug', icon: '💊', title: '药物检查', desc: '多选药物→自动查相互作用', category: '安全' },
  { key: 'pain_assess', icon: '📐', title: '疼痛评估', desc: '输入VAS/DN4/ODI→自动解读', category: '评估' },
  { key: 'func_assess', icon: '📏', title: '功能评估', desc: '输入测试值→对比正常值', category: '评估' },
  { key: 'exercise', icon: '🏋️', title: '运动处方', desc: 'FITT-VP原则,急慢性差异', category: '参考' },
  { key: 'evidence', icon: '📚', title: '循证引用', desc: '168个知识条目检索引用', category: '参考' },
  { key: 'similar', icon: '🔍', title: '相似病例', desc: '20例结构化病例库', category: '参考' },
]

export const ToolsScreen: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolKey | null>(null)
  const renderTool = () => {
    switch (activeTool) {
      case 'pain_chronic': return <PainChronification />
      case 'rtw': return <RTWPredictor />
      case 'koa_prog': return <KOAProgression />
      case 'red_flags': return <RedFlagsScreen />
      case 'yellow_flags': return <YellowFlagsScreen />
      case 'pain_assess': return <PainAssessment />
      case 'func_assess': return <FunctionalAssess />
      case 'drug': return <DrugChecker />
      case 'exercise': return <ExercisePrescription />
      case 'evidence': return <EvidenceLookup />
      case 'similar': return <SimilarCases />
      default: return null
    }
  }
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '14px 16px', background: 'var(--card)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>临床工具</h2>
        <p style={{ fontSize: '11px', color: 'var(--muted)', margin: '4px 0 0' }}>11个交互式工具——勾选或输入→自动生成结论</p>
      </header>
      {activeTool ? (
        <div style={{ flex: 1, overflow: 'auto' }}>
          <div style={{ padding: '8px 16px' }}><button onClick={() => setActiveTool(null)} style={{ padding: '6px 14px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '14px', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>← 返回</button></div>
          {renderTool()}
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
          {['预测', '安全', '评估', '参考'].map(cat => (
            <div key={cat} style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', marginBottom: '8px' }}>{cat}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {TOOLS.filter(t => t.category === cat).map(t => (
                  <button key={t.key} onClick={() => setActiveTool(t.key)} style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '16px', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left', boxShadow: 'var(--shadow)', fontFamily: 'inherit' }}>
                    <div style={{ fontSize: '28px' }}>{t.icon}</div><div style={{ fontSize: '13px', fontWeight: 700 }}>{t.title}</div><div style={{ fontSize: '11px', color: 'var(--muted)' }}>{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
