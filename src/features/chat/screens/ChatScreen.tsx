import React, { useEffect, useState, useCallback, useRef } from 'react'
import { useChat } from '../../../core/providers/ChatProvider'
import { useAuth } from '../../../core/providers/AuthProvider'
import type { ChatMode } from '../../../core/types'

const MODES: { key: ChatMode; icon: string; label: string }[] = [
  { key: 'chat', icon: '💬', label: '对话' }, { key: 'screen', icon: '🚩', label: '筛查' },
  { key: 'intake', icon: '📋', label: '问诊' }, { key: 'assess', icon: '📊', label: '评估' },
  { key: 'plan', icon: '🎯', label: '方案' }, { key: 'report', icon: '📄', label: '报告' },
  { key: 'record', icon: '📝', label: '病历' }, { key: 'edu', icon: '📖', label: '患教' },
]

export const ChatScreen: React.FC = () => {
  const { state, sendMessage, switchMode, loadHistory, addImage, clearImages } = useChat()
  const { state: authState, login } = useAuth()
  const [showSetup, setShowSetup] = useState(false)
  const [apiKeyInput, setApiKeyInput] = useState('')
  const [textInput, setTextInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const handleImageFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => addImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  useEffect(() => { loadHistory() }, [loadHistory])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [state.messages])
  useEffect(() => {
    const handler = (e: Event) => { const text = (e as CustomEvent).detail as string; if (text) sendMessage(text) }
    window.addEventListener('chat:quickstart', handler); return () => window.removeEventListener('chat:quickstart', handler)
  }, [sendMessage])
  useEffect(() => { if (authState.status === 'unauthenticated') setShowSetup(true); else setShowSetup(false) }, [authState.status])

  const doSend = useCallback(() => {
    const text = textInput.trim()
    if (!text || state.streaming) return
    if (authState.status !== 'authenticated') { setShowSetup(true); return }
    sendMessage(text)
    setTextInput('')
    inputRef.current?.focus()
  }, [textInput, state.streaming, authState.status, sendMessage])

  const [copyLabel, setCopyLabel] = useState('')

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      setCopyLabel('已复制')
      setTimeout(() => setCopyLabel(''), 1500)
    }).catch(() => {})
  }

  const handleSaveAs = (content: string) => {
    // 提取诊断和摘要信息
    const lines = content.split('\n').filter(l => l.trim())
    const firstLines = lines.slice(0, 10).join('\n')

    // 尝试从AI回复中提取诊断类型
    let diagnosis = 'Other'
    if (/下背痛|腰痛|CLBP|腰椎/i.test(firstLines)) diagnosis = 'CLBP'
    else if (/颈痛|颈椎|NP|神经根/i.test(firstLines)) diagnosis = 'NP'
    else if (/膝|KOA|骨关节炎|OA/i.test(firstLines)) diagnosis = 'KOA'
    else if (/肩|冻结肩|肩袖|SP/i.test(firstLines)) diagnosis = 'SP'
    else if (/纤维肌痛|FM/i.test(firstLines)) diagnosis = 'FM'
    else if (/肌筋膜|MPS|触发点/i.test(firstLines)) diagnosis = 'MPS'
    else if (/髋|HIP/i.test(firstLines)) diagnosis = 'HIP'
    else if (/踝|ANKLE/i.test(firstLines)) diagnosis = 'ANKLE'

    // 生成病例编号
    const existingCases = JSON.parse(localStorage.getItem('msk_local_cases') || '[]')
    const count = existingCases.filter((c: any) => c.diagnosis === diagnosis).length + 1
    const caseId = `${diagnosis}-${String(count).padStart(3, '0')}`

    // 直接保存到 localStorage
    const newCase = {
      case_id: caseId,
      diagnosis,
      data: { chief_complaint: firstLines, full_content: content, saved_from: 'chat' },
      created_at: new Date().toISOString(),
    }
    existingCases.push(newCase)
    localStorage.setItem('msk_local_cases', JSON.stringify(existingCases))

    // 通知病例页刷新并跳转
    window.dispatchEvent(new CustomEvent('case:saved', { detail: { caseId, diagnosis, data: firstLines } }))
    window.dispatchEvent(new CustomEvent('nav:switch', { detail: { tab: 'cases' } }))

    setCopyLabel('已保存到病例')
    setTimeout(() => setCopyLabel(''), 2000)
  }

  if (showSetup && authState.status !== 'authenticated') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '20px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '420px', width: '100%', textAlign: 'center', padding: '32px 28px', background: 'var(--card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🦴</div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>肌骨康复智能体</h2>
          <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '20px' }}>脊柱/四肢/盆骶 · 11个临床工具 · 50+循证知识 · 20例病例</p>
          <button onClick={() => { setShowSetup(false); (window as any).__demoMode = true }} style={{ width: '100%', padding: '12px', background: 'var(--success)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', marginBottom: '10px' }}>
            🦴 直接试用 — 浏览病例+工具 (无需Key)
          </button>
          <input type="text" value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} placeholder="输入 DeepSeek API Key (sk-...)" onKeyDown={e => e.key === 'Enter' && (login(apiKeyInput), setShowSetup(false))} style={{ width: '100%', padding: '14px', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '14px', fontFamily: 'monospace', textAlign: 'center', marginBottom: '12px', outline: 'none' }} autoFocus />
          <button onClick={() => { login(apiKeyInput); setShowSetup(false) }} disabled={!apiKeyInput.trim()} style={{ width: '100%', padding: '14px', background: apiKeyInput.trim() ? 'var(--primary)' : 'var(--border)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 600, cursor: apiKeyInput.trim() ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}>🔑 开始使用</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: 'var(--card)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>肌骨康复智能体</h2>
        {authState.user && <span style={{ fontSize: '10px', color: 'var(--muted)' }}>{authState.user.plan_name}</span>}
      </header>
      <div style={{ display: 'flex', gap: '4px', padding: '8px 12px', overflowX: 'auto', flexShrink: 0, background: 'var(--bg)' }}>
        {MODES.map(m => (
          <button key={m.key} onClick={() => switchMode(m.key)} style={{
            padding: '6px 12px', border: '1px solid', borderRadius: '16px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '11px', whiteSpace: 'nowrap', flexShrink: 0,
            borderColor: state.currentMode === m.key ? 'var(--primary)' : 'var(--border)',
            background: state.currentMode === m.key ? 'var(--primary-light)' : 'var(--card)',
            color: state.currentMode === m.key ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: state.currentMode === m.key ? 600 : 400,
          }}>{m.icon} {m.label}</button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {state.messages.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <div style={{ fontSize: '52px', marginBottom: '16px' }}>🦴</div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>肌骨康复智能体</h2>
            <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '20px' }}>脊柱/四肢/盆骶 肌骨疼痛 AI辅助决策</p>
            {['🚩 "CLBP患者，做红旗筛查"', '📊 "KOA-002, 评估进展风险"', '💊 "NSAIDs+肌松药，检查相互作用"', '📄 "为NP-001生成综合报告"'].map((s, i) => (
              <button key={i} onClick={() => { const txt = s.slice(s.indexOf('"')+1).replace(/"$/, ''); sendMessage(txt) }} style={{ display: 'block', width: '100%', maxWidth: '400px', margin: '0 auto 8px', padding: '12px 16px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', textAlign: 'left' }}>{s}</button>
            ))}
          </div>
        ) : (
          state.messages.map(msg => (
            <div key={msg.id} className="animate-in" style={{ display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', gap: '10px', alignItems: 'flex-start' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0, background: msg.role === 'user' ? '#e2e8f0' : '#fee2e2' }}>{msg.role === 'user' ? '👤' : '🦴'}</div>
              <div style={{ maxWidth: '85%' }}>
                <div style={{ padding: '12px 16px', borderRadius: '12px', fontSize: '13px', lineHeight: 1.85, background: msg.role === 'user' ? 'var(--primary)' : 'var(--card)', color: msg.role === 'user' ? '#fff' : 'var(--text)', whiteSpace: 'pre-wrap', wordBreak: 'break-word', boxShadow: msg.role === 'assistant' ? 'var(--shadow)' : 'none' }}>
                  {msg.images && msg.images.length > 0 && <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>{msg.images.map((img, i) => <img key={i} src={img} style={{ maxWidth: '120px', maxHeight: '120px', borderRadius: '8px', objectFit: 'cover' }} />)}</div>}
                  {msg.content}
                </div>
                {msg.role === 'assistant' && msg.content.length > 50 && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '6px', paddingLeft: '4px' }}>
                    <button onClick={() => handleCopy(msg.content)} style={{ padding: '3px 10px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--card)', cursor: 'pointer', fontSize: '10px', fontFamily: 'inherit', color: 'var(--muted)' }}>📋 复制</button>
                    <button onClick={() => handleSaveAs(msg.content)} style={{ padding: '3px 10px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--card)', cursor: 'pointer', fontSize: '10px', fontFamily: 'inherit', color: 'var(--muted)' }}>💾 保存为病例</button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <div style={{ padding: '10px 16px', background: 'var(--card)', borderTop: '1px solid var(--border)', flexShrink: 0, paddingBottom: 'calc(10px + var(--safe-area-bottom))' }}>
        {state.pendingImages.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
            {state.pendingImages.map((img, i) => (
              <div key={i} style={{ position: 'relative' }}>
                <img src={img} style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover', border: '2px solid var(--primary)' }} />
                <button onClick={() => clearImages()} style={{ position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', background: 'var(--danger)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, lineHeight: 1 }}>✕</button>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleImageFile(f); e.target.value = '' }}
              style={{ display: 'none' }} />
            <button onClick={() => cameraRef.current?.click()}
              style={{ width: '42px', height: '42px', fontSize: '18px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--bg)', cursor: 'pointer' }}>📷</button>
            <input ref={galleryRef} type="file" accept="image/*"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleImageFile(f); e.target.value = '' }}
              style={{ display: 'none' }} />
            <button onClick={() => galleryRef.current?.click()}
              style={{ width: '42px', height: '42px', fontSize: '18px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--bg)', cursor: 'pointer' }}>🖼</button>
          </div>
          <input ref={inputRef} type="text" value={textInput} onChange={e => setTextInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doSend() } }}
            placeholder="描述病例或提问..." disabled={state.streaming}
            style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '15px', fontFamily: 'inherit', outline: 'none', background: 'var(--bg)', color: 'var(--text)' }} />
          <button onClick={doSend} disabled={state.streaming || !textInput.trim()}
            style={{ padding: '10px 22px', background: state.streaming || !textInput.trim() ? 'var(--border)' : 'var(--primary)', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: state.streaming || !textInput.trim() ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
            {state.streaming ? '⏳' : '发送'}
          </button>
        </div>
      </div>
    </div>
  )
}
