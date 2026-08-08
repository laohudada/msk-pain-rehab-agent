import React, { useState, useEffect } from 'react'
import { ChatScreen } from '../features/chat/screens/ChatScreen'
import { CasesScreen } from '../features/cases/screens/CasesScreen'
import { ToolsScreen } from '../features/tools/screens/ToolsScreen'
import { ReportsScreen } from '../features/reports/screens/ReportsScreen'
import { SettingsScreen } from '../features/settings/screens/SettingsScreen'

const TABS = [
  { key: 'chat', icon: '💬', label: '对话' },
  { key: 'cases', icon: '📋', label: '病例' },
  { key: 'tools', icon: '🔧', label: '工具' },
  { key: 'reports', icon: '📄', label: '报告' },
  { key: 'settings', icon: '⚙️', label: '设置' },
] as const; type TabKey = (typeof TABS)[number]['key']

export const AppNavigator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('chat')

  // 监听其他页面的跳转请求
  useEffect(() => {
    const handler = (e: Event) => {
      const tab = (e as CustomEvent).detail?.tab
      if (tab && TABS.some(t => t.key === tab)) setActiveTab(tab as TabKey)
    }
    window.addEventListener('nav:switch', handler)
    return () => window.removeEventListener('nav:switch', handler)
  }, [])
  const renderScreen = () => {
    switch (activeTab) {
      case 'chat': return <ChatScreen />
      case 'cases': return <CasesScreen />
      case 'tools': return <ToolsScreen />
      case 'reports': return <ReportsScreen />
      case 'settings': return <SettingsScreen />
    }
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'hidden' }}>{renderScreen()}</div>
      <nav style={{ display: 'flex', background: 'var(--card)', borderTop: '1px solid var(--border)', paddingBottom: 'var(--safe-area-bottom)', flexShrink: 0 }}>
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '8px 4px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
            color: activeTab === tab.key ? 'var(--primary)' : 'var(--muted)', fontSize: '11px',
            fontWeight: activeTab === tab.key ? 600 : 400, transition: 'color 0.15s',
          }}>
            <span style={{ fontSize: '22px', marginBottom: '2px' }}>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
