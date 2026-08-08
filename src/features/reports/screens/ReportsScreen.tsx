import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ReportRecord } from '../../../core/types'
import { EMBEDDED_CASES } from '../../../core/data/embeddedCases'
import { api } from '../../../services/api/client'

const REPORT_TYPES = [
  { key: 'assessment', icon: '📊', label: '评估报告', desc: '基于ICF/VAS/ODI的量化功能评估' },
  { key: 'plan', icon: '🎯', label: '康复方案', desc: 'FITT-VP + 手法 + 物理因子 + 药物' },
  { key: 'comprehensive', icon: '📄', label: '综合报告', desc: '完整临床报告含循证引用' },
]

export const ReportsScreen: React.FC = () => {
  const [reports, setReports] = useState<ReportRecord[]>(() => {
    try { return JSON.parse(localStorage.getItem('msk_reports') || '[]') } catch { return [] }
  })
  const [selectedCase, setSelectedCase] = useState('')
  const [selectedType, setSelectedType] = useState('comprehensive')
  const [generating, setGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState('')
  const [viewing, setViewing] = useState<{ content: string; title: string } | null>(null)
  const [hasApiKey, setHasApiKey] = useState(false)
  const [showNewCase, setShowNewCase] = useState(false)
  const [newCase, setNewCase] = useState({ case_id: '', diagnosis: 'CLBP', complaint: '' })
  const [caseList, setCaseList] = useState<{ id: string; diagnosis: string }[]>([])

  const refreshCases = () => {
    const embedded = EMBEDDED_CASES.map(c => ({ id: c.id, diagnosis: c.diagnosis }))
    let local: { id: string; diagnosis: string }[] = []
    try {
      local = JSON.parse(localStorage.getItem('msk_local_cases') || '[]').map((c: any) => ({ id: c.case_id, diagnosis: c.diagnosis }))
    } catch {}
    setCaseList([...local, ...embedded])
  }

  useEffect(() => {
    const key = localStorage.getItem('msk_api_key') || ''
    setHasApiKey(key.startsWith('sk-'))
    refreshCases()
  }, [])

  const handleSaveNewCase = () => {
    if (!newCase.case_id || !newCase.diagnosis) return
    const localCases = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
    if (localCases.some((c: any) => c.case_id === newCase.case_id)) return
    localCases.push({
      case_id: newCase.case_id,
      diagnosis: newCase.diagnosis,
      data: { chief_complaint: newCase.complaint, created_from: 'report_page' },
      created_at: new Date().toISOString(),
    })
    localStorage.setItem('msk_local_cases', JSON.stringify(localCases))
    setSelectedCase(newCase.case_id)
    setShowNewCase(false)
    setNewCase({ case_id: '', diagnosis: 'CLBP', complaint: '' })
    refreshCases()
    window.dispatchEvent(new CustomEvent('case:saved'))
  }


  const handleGenerate = async () => {
    if (!selectedCase) return
    setGenerating(true)
    setGeneratedContent('')

    const reportType = REPORT_TYPES.find(t => t.key === selectedType)?.label || '综合报告'
    const caseData = EMBEDDED_CASES.find(c => c.id === selectedCase)
    const localData = (() => {
      try {
        const local = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
        return local.find((c: any) => c.case_id === selectedCase)
      } catch { return null }
    })()

    const caseContent = localData?.data?.chief_complaint || localData?.data?.full_content || caseData?.content || caseData?.preview || ''

    // 如果有API Key，用AI生成完整报告
    if (hasApiKey) {
      try {
        const prompt = `请为病例 ${selectedCase} 生成${reportType}。
病例数据：
${caseContent.slice(0, 3000)}

请按标准临床报告格式输出，包含：基本信息、主诉、病史、体格检查、评估量表、诊断、鉴别诊断、ICF功能分析、康复方案、SMART目标、预后、随访计划。
末尾必须输出推理摘要。`

        const { data } = await api.chat(prompt, [], 'report')
        const aiContent = (data.reply || 'AI生成失败') + '\n\n---\n本报告为AI辅助生成，需主诊医生核准后使用'
        setGeneratedContent(aiContent)

        // 保存到本地
        const saved = JSON.parse(localStorage.getItem('msk_reports') || '[]')
        saved.unshift({ id: Date.now(), case_id: selectedCase, type: selectedType, content: aiContent, created_at: new Date().toISOString() })
        localStorage.setItem('msk_reports', JSON.stringify(saved.slice(0, 20)))
        setReports(saved.slice(0, 20))
      } catch (err: any) {
        setGeneratedContent(`AI报告生成失败：${err.message || '未知错误'}\n\n请检查API Key和网络连接。`)
      }
    } else {
      // 离线预览
      const content = `# ${reportType} —— ${selectedCase}

【基本信息】
· 病例编号：${selectedCase}
· 生成时间：${new Date().toLocaleString('zh-CN')}
· 模式：离线预览（配置API Key后可生成完整AI报告）

【病例摘要】
${caseContent.slice(0, 1000)}

【提示】
当前为离线预览模式。输入DeepSeek API Key后，系统将自动生成包含以下章节的完整报告：
第1章基本信息→第2章主诉→第3章现病史→第4章既往史→第5章体格检查→第6章辅助检查→第7章评估量表→第8章诊断→第9章鉴别诊断→第10章ICF功能分析→第11章康复方案→第12章SMART目标→第13章预后→第14章随访计划→第15章参考文献

---
本报告为AI辅助生成，需主诊医生核准后使用`
      setGeneratedContent(content)
    }
    setGenerating(false)
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {viewing ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px 16px', background: 'var(--card)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', flexShrink: 0 }}>
            <strong>{viewing.title}</strong>
            <button onClick={() => setViewing(null)} style={{ padding: '4px 12px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>✕</button>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '20px', fontSize: '14px', lineHeight: 1.9 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{viewing.content}</ReactMarkdown>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>📄 报告中心</h2>
          <section style={{ background: 'var(--card)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '16px', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 700, margin: 0 }}>生成报告</h3>
              <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '8px', background: hasApiKey ? 'var(--success-light)' : 'var(--warning-light)', color: hasApiKey ? '#065f46' : '#92400e' }}>
                {hasApiKey ? 'AI已连接' : '离线预览'}
              </span>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted)' }}>选择病例</label>
                <button onClick={() => setShowNewCase(!showNewCase)} style={{ padding: '3px 10px', background: 'var(--primary-light)', color: 'var(--primary)', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '11px', fontFamily: 'inherit', fontWeight: 600 }}>
                  {showNewCase ? '取消' : '+ 新建病例'}
                </button>
              </div>
              {showNewCase ? (
                <div style={{ marginBottom: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <input placeholder="病例编号 (如 CLBP-042)" value={newCase.case_id} onChange={e => setNewCase(p => ({ ...p, case_id: e.target.value.toUpperCase() }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '12px', fontFamily: 'inherit', marginBottom: '6px' }} />
                  <select value={newCase.diagnosis} onChange={e => setNewCase(p => ({ ...p, diagnosis: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '12px', fontFamily: 'inherit', marginBottom: '6px' }}>
                    <option value="CLBP">CLBP - 慢性下背痛</option><option value="NP">NP - 颈痛</option><option value="KOA">KOA - 膝骨关节炎</option><option value="SP">SP - 肩痛</option><option value="FM">FM - 纤维肌痛</option><option value="MPS">MPS - 肌筋膜疼痛</option><option value="HIP">HIP - 髋痛</option><option value="ANKLE">ANKLE - 踝痛</option><option value="Other">Other - 其他</option>
                  </select>
                  <textarea placeholder="主诉/临床描述" value={newCase.complaint} onChange={e => setNewCase(p => ({ ...p, complaint: e.target.value }))} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '12px', fontFamily: 'inherit', marginBottom: '6px', minHeight: '50px', resize: 'vertical' }} />
                  <button onClick={handleSaveNewCase} style={{ width: '100%', padding: '8px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, fontFamily: 'inherit' }}>保存并选择此病例</button>
                </div>
              ) : (
                <select value={selectedCase} onChange={e => setSelectedCase(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '13px', fontFamily: 'inherit', marginBottom: '10px' }}>
                  <option value="">-- 选择病例 --</option>
                  {caseList.map(c => <option key={c.id} value={c.id}>{c.id} ({c.diagnosis})</option>)}
                </select>
              )}
            </div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
              {REPORT_TYPES.map(t => (
                <button key={t.key} onClick={() => setSelectedType(t.key)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', border: '1px solid', borderRadius: '8px', cursor: 'pointer', borderColor: selectedType === t.key ? 'var(--primary)' : 'var(--border)', background: selectedType === t.key ? 'var(--primary-light)' : 'var(--card)', fontFamily: 'inherit', fontSize: '12px' }}>
                  <span>{t.icon}</span><div><div style={{ fontWeight: 600 }}>{t.label}</div><div style={{ fontSize: '10px', color: 'var(--muted)' }}>{t.desc}</div></div>
                </button>
              ))}
            </div>
            <button onClick={handleGenerate} disabled={!selectedCase || generating} style={{ width: '100%', padding: '12px', background: selectedCase ? 'var(--primary)' : 'var(--border)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: selectedCase ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}>{generating ? '⏳ 生成中...' : '🤖 生成报告'}</button>
            {generatedContent && <div style={{ marginTop: '12px', padding: '16px', background: '#f8fafc', borderRadius: '8px', maxHeight: '300px', overflow: 'auto', fontSize: '13px', lineHeight: 1.8, border: '1px solid var(--border)' }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{generatedContent}</ReactMarkdown></div>}
          </section>
          <section>
            <h3 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px' }}>📋 已生成报告 ({reports.length})</h3>
            {reports.length === 0 && <div style={{ textAlign: 'center', padding: '30px', color: 'var(--muted)' }}>📭 选择病例生成报告</div>}
            {reports.map(r => (
              <div key={r.id} style={{ padding: '12px 16px', marginBottom: '6px', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => setViewing({ content: r.content, title: `${r.case_id} · ${r.type}` })}>
                <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'monospace' }}>{r.case_id}</div>
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{REPORT_TYPES.find(t => t.key === r.type)?.label} · {new Date(r.created_at).toLocaleDateString('zh-CN')}</div>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  )
}
