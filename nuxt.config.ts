import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

export default defineNuxtConfig({
  srcDir: 'src/',
  dir: { plugins: 'renderer-plugins', public: 'public' },
  components: false,
  pages: false,
  ssr: false,
  devtools: { enabled: false },
  telemetry: false,
  compatibilityDate: '2025-07-15',
  app: { head: { title: 'Screenshot Generator' } },
  css: [400, 600, 900].map(weight => `@fontsource/source-sans-pro/latin-${weight}.css`),
  vite: {
    css: {
      preprocessorOptions: {
        scss: { silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'] }
      }
    }
  },
  hooks: {
    listen(server) {
      const address = server.address()
      if (!address || typeof address === 'string') return
      const desktop = spawn(require('electron'), ['.'], {
        stdio: 'inherit',
        env: { ...process.env, NUXT_DESKTOP_URL: `http://127.0.0.1:${address.port}` }
      })
      desktop.on('exit', code => process.exit(code ?? 0))
      process.once('exit', () => desktop.kill())
    }
  }
})
