import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import adelanto from './vite.adelanto.js'
import { fileURLToPath } from 'url'
import { createHash } from 'node:crypto'
import { platform, tmpdir } from 'node:os'
import { join } from 'node:path'

const projectId = createHash('sha256').update(import.meta.url).digest('hex').slice(0, 12)

export default defineConfig(({ command }) => ({
  // Windows can block Vite's writes inside node_modules in the Documents folder.
  ...(command === 'serve' && platform() === 'win32'
    ? { cacheDir: join(tmpdir(), `ustay-vite-${projectId}`) }
    : {}),
  plugins: [
    react(),
    tailwindcss(),
    adelanto(),
  ],
  build: {
    rolldownOptions: {
      output: {
        // las piezas que usan varias pantallas van juntas: decenas de archivos diminutos tardan mas que uno
        codeSplitting: {
          groups: [{ name: 'comun', test: /[\\/](src|react-icons)[\\/](?!.*(locales|\.css$))/, minShareCount: 3 }],
        },
      },
    },
  },
  server: { 
    host: true,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@/public': fileURLToPath(new URL('./public', import.meta.url))
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    // 5 s no alcanzan cuando los 50 archivos se montan a la vez en una maquina cargada
    testTimeout: 20000,
    hookTimeout: 20000,
  }
}))
