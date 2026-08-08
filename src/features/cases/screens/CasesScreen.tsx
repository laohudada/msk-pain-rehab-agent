import React, { useState, useEffect, useCallback } from 'react'
import type { CaseRecord, DiagnosisType } from '../../../core/types'
import { EMBEDDED_CASES } from '../../../core/data/embeddedCases'

const DIAGNOSES: DiagnosisType[] = ['CLBP', 'NP', 'KOA', 'SP', 'HIP', 'ANKLE', 'FM', 'MPS', 'CRPS', 'OSTEO', 'TENDON', 'PostOp', 'Other']
const DX_LABELS: Record<string, string> = { CLBP: '慢性下背痛', NP: '颈痛', KOA: '膝骨关节炎', SP: '肩痛', HIP: '髋痛', ANKLE: '踝痛', FM: '纤维肌痛', MPS: '肌筋膜疼痛', CRPS: '复杂性区域疼痛', OSTEO: '骨质疏松', TENDON: '肌腱病', PostOp: '术后康复', Other: '其他' }

export const CasesScreen: React.FC = () => {
  const [cases, setCases] = useState<CaseRecord[]>([])
  const [search, setSearch] = useState('')
  const [filterDx, setFilterDx] = useState('')
  const [selectedCase, setSelectedCase] = useState<CaseRecord | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newCase, setNewCase] = useState({ case_id: '', diagnosis: 'CLBP', age: '', gender: '', complaint: '' })
  const [savedMsg, setSavedMsg] = useState('')

  // 合并内嵌病例 + 本地保存的病例
  const loadCases = useCallback(() => {
    // 1. 内嵌病例
    let all = EMBEDDED_CASES.map((ec, i) => ({
      id: i + 10000, case_id: ec.id, diagnosis: ec.diagnosis,
      data: { preview: ec.preview, content: ec.content, source: '内嵌' } as unknown as Record<string, unknown>,
      created_at: '2026-07-01', updated_at: '2026-07-01',
    }))

    // 2. 本地保存的病例
    try {
      const localRaw = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
      const local = localRaw.map((c: any, i: number) => ({
        id: i + 20000,
        case_id: c.case_id,
        diagnosis: c.diagnosis,
        data: c.data || { chief_complaint: c.complaint },
        created_at: c.created_at || '2026-07-08',
        updated_at: c.created_at || '2026-07-08',
      }))
      all = [...local, ...all] // 本地创建的放在前面
    } catch {}

    // 3. 筛选
    if (filterDx) all = all.filter(c => c.diagnosis === filterDx)
    if (search) {
      const q = search.toUpperCase()
      all = all.filter(c => c.case_id.toUpperCase().includes(q) || (DX_LABELS[c.diagnosis] || c.diagnosis).toUpperCase().includes(q))
    }
    setCases(all as CaseRecord[])
  }, [filterDx, search])

  useEffect(() => { loadCases() }, [loadCases])

  // 监听从对话保存的病例事件
  useEffect(() => {
    const handler = () => loadCases()
    window.addEventListener('case:saved', handler)
    return () => window.removeEventListener('case:saved', handler)
  }, [loadCases])

  const handleSave = () => {
    if (!newCase.case_id || !newCase.diagnosis) {
      setSavedMsg('请填写病例编号和诊断类型')
      setTimeout(() => setSavedMsg(''), 2000)
      return
    }
    const localCases = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
    // 检查重复
    if (localCases.some((c: any) => c.case_id === newCase.case_id)) {
      setSavedMsg('病例编号已存在')
      setTimeout(() => setSavedMsg(''), 2000)
      return
    }
    localCases.push({
      case_id: newCase.case_id,
      diagnosis: newCase.diagnosis,
      data: { age: newCase.age, gender: newCase.gender, chief_complaint: newCase.complaint, created_from: 'manual' },
      created_at: new Date().toISOString(),
    })
    localStorage.setItem('msk_local_cases', JSON.stringify(localCases))
    setNewCase({ case_id: '', diagnosis: 'CLBP', age: '', gender: '', complaint: '' })
    setShowNewForm(false)
    setSavedMsg('保存成功')
    setTimeout(() => setSavedMsg(''), 1500)
    loadCases()
    window.dispatchEvent(new CustomEvent('case:saved'))
  }

  const handleDelete = (caseId: string) => {
    if (!confirm('确认删除病例 ' + caseId + '?')) return
    const localCases = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
    const filtered = localCases.filter((c: any) => c.case_id !== caseId)
    localStorage.setItem('msk_local_cases', JSON.stringify(filtered))
    loadCases()
  }

  const autoGenId = () => {
    const prefix = newCase.diagnosis || 'CASE'
    const localCases = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
    const count = localCases.filter((c: any) => c.diagnosis === newCase.diagnosis).length + 1
    setNewCase(p => ({ ...p, case_id: prefix + '-' + String(count).padStart(3, '0') }))
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '14px 16px', background: 'var(--card)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>病例管理 ({cases.length}例)</h2>
          <button onClick={() => { setShowNewForm(!showNewForm); setSavedMsg('') }} style={{ padding: '8px 16px', background: showNewForm ? 'var(--bg)' : 'var(--primary)', color: showNewForm ? 'var(--text)' : '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}>{showNewForm ? '关闭' : '新建病例'}</button>
        </div>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <input type="text" value={search} placeholder="搜索病例编号或诊断..." onChange={e => setSearch(e.target.value)} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit' }} />
        </div>
        <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', paddingBottom: '4px' }}>
          <button onClick={() => setFilterDx('')} style={chipStyle(filterDx === '')}>全部</button>
          {DIAGNOSES.slice(0, 10).map(dx => <button key={dx} onClick={() => setFilterDx(dx)} style={chipStyle(filterDx === dx)}>{dx}</button>)}
        </div>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
        {savedMsg && (
          <div style={{ textAlign: 'center', padding: '8px', marginBottom: '8px', background: savedMsg.includes('成功') ? 'var(--success-light)' : 'var(--danger-light)', borderRadius: '8px', fontSize: '12px', fontWeight: 600, color: savedMsg.includes('成功') ? '#065f46' : '#991b1b' }}>{savedMsg}</div>
        )}

        {showNewForm && (
          <div style={{ marginBottom: '16px', padding: '16px', background: 'var(--card)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px' }}>新建病例</h3>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input style={{ ...inputStyle, flex: 1 }} placeholder="病例编号" value={newCase.case_id} onChange={e => setNewCase(p => ({ ...p, case_id: e.target.value.toUpperCase() }))} />
              <button onClick={autoGenId} style={{ padding: '8px 12px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>自动生成</button>
            </div>
            <select style={inputStyle} value={newCase.diagnosis} onChange={e => setNewCase(p => ({ ...p, diagnosis: e.target.value }))}>
              {DIAGNOSES.map(d => <option key={d} value={d}>{d} — {DX_LABELS[d] || ''}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <input style={inputStyle} placeholder="年龄" value={newCase.age} onChange={e => setNewCase(p => ({ ...p, age: e.target.value }))} />
              <select style={inputStyle} value={newCase.gender} onChange={e => setNewCase(p => ({ ...p, gender: e.target.value }))}>
                <option value="">性别</option><option value="male">男</option><option value="female">女</option>
              </select>
            </div>
            <textarea style={{ ...inputStyle, minHeight: '80px' }} placeholder="主诉/临床描述" value={newCase.complaint} onChange={e => setNewCase(p => ({ ...p, complaint: e.target.value }))} />
            <button onClick={handleSave} style={{ width: '100%', padding: '12px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>保存病例</button>
          </div>
        )}

        {cases.map(c => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', marginBottom: '6px', background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid', borderColor: selectedCase?.id === c.id ? 'var(--primary)' : 'var(--border)', cursor: 'pointer', boxShadow: 'var(--shadow)' }}>
            <div onClick={() => setSelectedCase(c)} style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'monospace' }}>{c.case_id}</div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{DX_LABELS[c.diagnosis] || c.diagnosis}</div>
            </div>
            <span style={{ padding: '3px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 600, background: '#fee2e2', color: '#991b1b' }}>{c.diagnosis}</span>
            <button onClick={(e) => { e.stopPropagation(); handleDelete(c.case_id) }} style={{ marginLeft: '8px', padding: '4px 8px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--muted)' }}>🗑</button>
          </div>
        ))}
      </div>

      {selectedCase && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--card)', borderTop: '2px solid var(--primary)', padding: '20px', maxHeight: '55vh', overflow: 'auto', zIndex: 50, borderTopLeftRadius: '16px', borderTopRightRadius: '16px', boxShadow: '0 -4px 20px rgba(0,0,0,0.15)', paddingBottom: 'calc(20px + var(--safe-area-bottom))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'monospace' }}>{selectedCase.case_id}</h3>
            <button onClick={() => setSelectedCase(null)} style={{ padding: '4px 10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}>关闭</button>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px' }}>诊断：{DX_LABELS[selectedCase.diagnosis] || selectedCase.diagnosis}</div>
          <pre style={{ fontSize: '11px', background: '#f8fafc', padding: '12px', borderRadius: '6px', maxHeight: '250px', overflow: 'auto', whiteSpace: 'pre-wrap', fontFamily: 'var(--font-mono)', lineHeight: 1.6 }}>{typeof selectedCase.data === 'string' ? selectedCase.data : JSON.stringify(selectedCase.data, null, 2)}</pre>
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button onClick={() => { window.dispatchEvent(new CustomEvent('chat:quickstart', { detail: selectedCase.case_id + ', 请对该病例进行肌骨康复评估分析' })); window.dispatchEvent(new CustomEvent('nav:switch', { detail: { tab: 'chat' } })) }} style={{ flex: 1, padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>发送到对话分析</button>
            <button onClick={() => { window.dispatchEvent(new CustomEvent('nav:switch', { detail: { tab: 'reports' } })) }} style={{ flex: 1, padding: '10px', background: 'var(--success)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>为此病例生成报告</button>
          </div>
        </div>
      )}
    </div>
  )
}

const chipStyle = (active: boolean): React.CSSProperties => ({ padding: '4px 10px', border: '1px solid', borderColor: active ? 'var(--primary)' : 'var(--border)', borderRadius: '14px', fontSize: '11px', cursor: 'pointer', background: active ? 'var(--primary-light)' : 'var(--card)', color: active ? 'var(--primary)' : 'var(--muted)', fontFamily: 'inherit', fontWeight: active ? 600 : 400, whiteSpace: 'nowrap', flexShrink: 0 })
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '13px', fontFamily: 'inherit', marginBottom: '8px', background: 'var(--card)', color: 'var(--text)' }
