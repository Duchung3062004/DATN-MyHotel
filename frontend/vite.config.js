import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const envPort = Number(env.VITE_PORT)
  const port = Number.isFinite(envPort) && envPort > 0 ? envPort : 5173

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port,
      strictPort: true
    },
    preview: {
      port,
      strictPort: true
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@constants': path.resolve(__dirname, './src/constants'),
        '@components': path.resolve(__dirname, './src/components'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@store': path.resolve(__dirname, './src/store'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@styles': path.resolve(__dirname, './src/styles'),
        '@assets': path.resolve(__dirname, './src/assets'),
        '@layouts': path.resolve(__dirname, './src/layouts'),
        '@router': path.resolve(__dirname, './src/router'),
        '@i18n': path.resolve(__dirname, './src/i18n')
      }
    }
  }
})
