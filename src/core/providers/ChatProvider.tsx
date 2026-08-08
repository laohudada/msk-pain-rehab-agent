import React, { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react'
import type { ChatMessage, ChatMode } from '../types'
import { api } from '../../services/api/client'

interface ChatState { messages: ChatMessage[]; currentMode: ChatMode; streaming: boolean; pendingImages: string[]; error: string | null }
const initialState: ChatState = { messages: [], currentMode: 'chat', streaming: false, pendingImages: [], error: null }
type ChatAction =
  | { type: 'ADD_MESSAGE'; message: ChatMessage } | { type: 'UPDATE_LAST'; content: string }
  | { type: 'SET_MODE'; mode: ChatMode } | { type: 'SET_STREAMING'; streaming: boolean }
  | { type: 'ADD_IMAGE'; dataUri: string } | { type: 'CLEAR_IMAGES' }
  | { type: 'CLEAR_HISTORY' } | { type: 'LOAD_HISTORY'; messages: ChatMessage[] }

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE': return { ...state, messages: [...state.messages, action.message], error: null }
    case 'UPDATE_LAST': { const msgs = [...state.messages]; if (msgs.length > 0) { msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content: action.content } }; return { ...state, messages: msgs } }
    case 'SET_MODE': return { ...state, currentMode: action.mode }
    case 'SET_STREAMING': return { ...state, streaming: action.streaming }
    case 'ADD_IMAGE': return { ...state, pendingImages: [...state.pendingImages, action.dataUri] }
    case 'CLEAR_IMAGES': return { ...state, pendingImages: [] }
    case 'CLEAR_HISTORY': { localStorage.removeItem('msk_chat_history'); return { ...state, messages: [] } }
    case 'LOAD_HISTORY': return { ...state, messages: action.messages }
    default: return state
  }
}

interface ChatContextValue { state: ChatState; sendMessage: (text: string) => Promise<void>; switchMode: (mode: ChatMode) => void; addImage: (dataUri: string) => void; clearImages: () => void; clearHistory: () => void; loadHistory: () => void }
const ChatContext = createContext<ChatContextValue | null>(null)
const HISTORY_KEY = 'msk_chat_history'; const DISCLAIMER = '\n\n本内容为AI辅助生成，需主诊医生核准后使用'

function saveHistory(messages: ChatMessage[]) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.filter(m => m.role !== 'system').slice(-100))) } catch {} }
function generateId(): string { return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}` }

// 清除 AI 回复中的 markdown 符号
function stripMarkdown(text: string): string {
  return text
    // 去掉代码块
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```/g, '').trim())
    // 去掉行内代码
    .replace(/`([^`]+)`/g, '$1')
    // 去掉加粗 **text**
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    // 去掉斜体 *text* (但不影响列表的 *)
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1')
    // 去掉 ### ## # 标题标记
    .replace(/^#{1,6}\s+/gm, '')
    // 去掉 > 引用标记
    .replace(/^>\s?/gm, '')
    // 去掉 - 无序列表标记（保留缩进）
    .replace(/^(\s*)[-*]\s+/gm, '$1· ')
    // 去掉 1. 有序列表标记
    .replace(/^(\s*)\d+\.\s+/gm, '$1')
    // 去掉水平线
    .replace(/^---+$/gm, '')
    // 压缩多余空行
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
}

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState)
  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || state.streaming) return
    const userMsg: ChatMessage = { id: generateId(), role: 'user', content: text, timestamp: Date.now(), images: state.pendingImages.length > 0 ? [...state.pendingImages] : undefined }
    const assistantMsg: ChatMessage = { id: generateId(), role: 'assistant', content: '⏳ 分析中...', timestamp: Date.now() }
    dispatch({ type: 'ADD_MESSAGE', message: userMsg }); dispatch({ type: 'ADD_MESSAGE', message: assistantMsg })
    dispatch({ type: 'SET_STREAMING', streaming: true }); dispatch({ type: 'CLEAR_IMAGES' })
    const apiHistory = state.messages.filter(m => m.role !== 'system').slice(-20).map(m => ({ role: m.role, content: m.content }))
    try {
      const { data } = await api.chat(text, apiHistory, state.currentMode)
      const reply = stripMarkdown(data.reply || 'AI服务返回为空') + DISCLAIMER
      dispatch({ type: 'UPDATE_LAST', content: reply })
      saveHistory([...state.messages, userMsg, { ...assistantMsg, content: reply }])
    } catch (err: unknown) {
      dispatch({ type: 'UPDATE_LAST', content: `❌ 错误: ${err instanceof Error ? err.message : '未知错误'}\n\n💡 检查API Key配置或网络连接。${DISCLAIMER}` })
    } finally { dispatch({ type: 'SET_STREAMING', streaming: false }) }
  }, [state.messages, state.currentMode, state.pendingImages, state.streaming])
  return (
    <ChatContext.Provider value={{
      state, sendMessage, switchMode: useCallback((m: ChatMode) => dispatch({ type: 'SET_MODE', mode: m }), []),
      addImage: useCallback((d: string) => dispatch({ type: 'ADD_IMAGE', dataUri: d }), []),
      clearImages: useCallback(() => dispatch({ type: 'CLEAR_IMAGES' }), []),
      clearHistory: useCallback(() => dispatch({ type: 'CLEAR_HISTORY' }), []),
      loadHistory: useCallback(() => { try { const raw = localStorage.getItem(HISTORY_KEY); if (raw) dispatch({ type: 'LOAD_HISTORY', messages: JSON.parse(raw) as ChatMessage[] }) } catch {} }, []),
    }}>{children}</ChatContext.Provider>
  )
}
export function useChat(): ChatContextValue { const ctx = useContext(ChatContext); if (!ctx) throw new Error('useChat'); return ctx }
