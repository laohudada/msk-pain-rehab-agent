// 肌骨康复智能体 — 核心类型定义

export interface User {
  username: string; plan: 'trial' | 'basic' | 'pro' | 'hospital'
  plan_name: string; is_active: boolean; daily_remaining: number
}

export interface AuthState {
  status: 'loading' | 'unauthenticated' | 'authenticated'
  apiKey: string | null; token: string | null; user: User | null
}

export type ChatMode = 'chat' | 'screen' | 'intake' | 'assess' | 'plan' | 'report' | 'record' | 'edu'

export interface ChatMessage {
  id: string; role: 'user' | 'assistant' | 'system'
  content: string; timestamp: number; images?: string[]
}

export type DiagnosisType = 'CLBP' | 'NP' | 'KOA' | 'SP' | 'HIP' | 'ANKLE' | 'FM' | 'MPS' | 'CRPS' | 'OSTEO' | 'TENDON' | 'PostOp' | 'Other'

export interface CaseRecord {
  id: number; case_id: string; diagnosis: string
  data: Record<string, unknown>; created_at: string; updated_at: string
}

export interface ReportRecord {
  id: number; case_id: string; type: 'assessment' | 'plan' | 'comprehensive'
  content: string; created_at: string; exported_at: string | null
}
