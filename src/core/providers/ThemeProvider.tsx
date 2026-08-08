import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
type Theme = 'light' | 'dark' | 'high-contrast'
interface ThemeContextValue { theme: Theme; setTheme: (t: Theme) => void; fontSize: 'normal' | 'large' | 'x-large'; setFontSize: (s: 'normal' | 'large' | 'x-large') => void }
const ThemeContext = createContext<ThemeContextValue>({ theme: 'light', setTheme: () => {}, fontSize: 'normal', setFontSize: () => {} })
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem('msk_theme') as Theme) || 'light')
  const [fontSize, setFontSizeState] = useState<'normal' | 'large' | 'x-large'>(() => (localStorage.getItem('msk_font_size') as 'normal' | 'large' | 'x-large') || 'normal')
  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); localStorage.setItem('msk_theme', theme) }, [theme])
  useEffect(() => {
    // 使用 zoom 全局缩放 (Android WebView 兼容)
    const zoomMap = { normal: '1.0', large: '1.15', 'x-large': '1.3' }
    document.body.style.zoom = zoomMap[fontSize];
    (document.body.style as any).MozTransform = `scale(${zoomMap[fontSize]})`;
    (document.body.style as any).MozTransformOrigin = 'top left';
    localStorage.setItem('msk_font_size', fontSize)
  }, [fontSize])
  return <ThemeContext.Provider value={{ theme, setTheme: useCallback((t: Theme) => setThemeState(t), []), fontSize, setFontSize: useCallback((s) => setFontSizeState(s), []) }}>{children}</ThemeContext.Provider>
}
export function useTheme(): ThemeContextValue { return useContext(ThemeContext) }
