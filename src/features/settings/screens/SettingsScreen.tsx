import React, { useState } from 'react'
import { useAuth } from '../../../core/providers/AuthProvider'
import { useTheme } from '../../../core/providers/ThemeProvider'

export const SettingsScreen: React.FC = () => {
  const { state: authState, login, logout } = useAuth()
  const { theme, setTheme, fontSize, setFontSize } = useTheme()
  const [apiKeyInput, setApiKeyInput] = useState('')

  return (
    <div style={{ padding: '20px', height: '100%', overflow: 'auto' }}>
      <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>⚙️ 设置</h2>
      <section style={{ background: 'var(--card)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '12px', boxShadow: 'var(--shadow)' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '10px' }}>🔑 API 配置</h3>
        {authState.status === 'authenticated' ? (
          <div>
            <p style={{ fontSize: '13px', marginBottom: '8px' }}>已认证: <strong>{authState.user?.username}</strong> · {authState.user?.plan_name}</p>
            <button onClick={logout} style={{ padding: '6px 16px', background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>退出登录</button>
          </div>
        ) : (
          <div>
            <input type="text" value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} placeholder="输入 DeepSeek API Key (sk-...)" style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border)', borderRadius: '6px', fontSize: '13px', fontFamily: 'monospace', marginBottom: '8px', outline: 'none' }} />
            <button onClick={() => login(apiKeyInput)} style={{ padding: '8px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit' }}>连接</button>
          </div>
        )}
      </section>
      <section style={{ background: 'var(--card)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '12px', boxShadow: 'var(--shadow)' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '10px' }}>🎨 主题</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['light', 'dark', 'high-contrast'] as const).map(t => (
            <button key={t} onClick={() => setTheme(t)} style={{ padding: '6px 14px', border: '1px solid', borderColor: theme === t ? 'var(--primary)' : 'var(--border)', borderRadius: '14px', background: theme === t ? 'var(--primary-light)' : 'var(--card)', color: theme === t ? 'var(--primary)' : 'var(--muted)', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>{t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '🔲'} {t === 'light' ? '浅色' : t === 'dark' ? '深色' : '高对比'}</button>
          ))}
        </div>
      </section>
      <section style={{ background: 'var(--card)', borderRadius: 'var(--radius)', padding: '16px', marginBottom: '12px', boxShadow: 'var(--shadow)' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '10px' }}>🔤 字体</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['normal', 'large', 'x-large'] as const).map(s => (
            <button key={s} onClick={() => setFontSize(s)} style={{ padding: '6px 14px', border: '1px solid', borderColor: fontSize === s ? 'var(--primary)' : 'var(--border)', borderRadius: '14px', background: fontSize === s ? 'var(--primary-light)' : 'var(--card)', color: fontSize === s ? 'var(--primary)' : 'var(--muted)', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>{s === 'normal' ? '标准' : s === 'large' ? '大' : '特大'}</button>
          ))}
        </div>
      </section>
      <section style={{ background: 'var(--card)', borderRadius: 'var(--radius)', padding: '16px', boxShadow: 'var(--shadow)' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>ℹ️ 关于</h3>
        <p style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.7 }}>
          <strong>肌骨康复智能体 V1.0</strong><br />
          © 2026 MSK Rehab 肌骨康复智能团队<br />
          覆盖脊柱/四肢/盆骶等肌骨疼痛疾病<br />
          50+ 循证知识文件 · 11个临床工具 · 20例病例<br /><br />
          ⚠️ 本应用为AI辅助工具，所有临床决策需经主诊医生核准。
        </p>
      </section>
    </div>
  )
}
