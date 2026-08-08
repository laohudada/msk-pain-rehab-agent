import React, { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from 'react'
import type { AuthState, User } from '../types'

const initialState: AuthState = { status: 'loading', apiKey: null, token: null, user: null }
type AuthAction =
  | { type: 'SET_AUTHENTICATED'; user: User; apiKey?: string; token?: string }
  | { type: 'SET_DIRECT_MODE'; apiKey: string }
  | { type: 'SET_UNAUTHENTICATED' }

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_AUTHENTICATED': return { status: 'authenticated', apiKey: action.apiKey || state.apiKey, token: action.token || state.token, user: action.user }
    case 'SET_DIRECT_MODE': return { status: 'authenticated', apiKey: action.apiKey, token: null, user: { username: 'direct', plan: 'trial', plan_name: 'DeepSeek直连', is_active: true, daily_remaining: -1 } }
    case 'SET_UNAUTHENTICATED': return { ...initialState, status: 'unauthenticated' }
    default: return state
  }
}

interface AuthContextValue {
  state: AuthState; login: (apiKey: string) => Promise<void>; logout: () => void
}
const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)
  useEffect(() => {
    const savedKey = localStorage.getItem('msk_api_key')
    if (savedKey?.startsWith('sk-')) dispatch({ type: 'SET_DIRECT_MODE', apiKey: savedKey })
    else if (savedKey) dispatch({ type: 'SET_AUTHENTICATED', user: { username: 'guest', plan: 'trial', plan_name: '试用版', is_active: true, daily_remaining: 10 }, apiKey: savedKey })
    else dispatch({ type: 'SET_UNAUTHENTICATED' })
  }, [])
  const login = useCallback(async (apiKey: string) => {
    const key = apiKey.trim(); if (!key) return
    localStorage.setItem('msk_api_key', key)
    if (key.startsWith('sk-')) { dispatch({ type: 'SET_DIRECT_MODE', apiKey: key }); return }
    dispatch({ type: 'SET_AUTHENTICATED', user: { username: 'guest', plan: 'trial', plan_name: '试用版', is_active: true, daily_remaining: 10 }, apiKey: key })
  }, [])
  const logout = useCallback(() => { localStorage.removeItem('msk_api_key'); dispatch({ type: 'SET_UNAUTHENTICATED' }) }, [])
  return <AuthContext.Provider value={{ state, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue { const ctx = useContext(AuthContext); if (!ctx) throw new Error('useAuth'); return ctx }
