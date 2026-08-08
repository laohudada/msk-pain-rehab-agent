import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.mskrehab.agent',
  appName: '肌骨康复智能体',
  webDir: 'dist',
  server: { cleartext: false },
  android: { backgroundColor: '#0f172a', allowMixedContent: false },
}
export default config
