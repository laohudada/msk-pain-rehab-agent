import React from 'react'
import { AuthProvider } from './core/providers/AuthProvider'
import { ChatProvider } from './core/providers/ChatProvider'
import { ThemeProvider } from './core/providers/ThemeProvider'
import { AppNavigator } from './navigation/AppNavigator'

const App: React.FC = () => (
  <ThemeProvider>
    <AuthProvider>
      <ChatProvider>
        <AppNavigator />
      </ChatProvider>
    </AuthProvider>
  </ThemeProvider>
)
export default App
