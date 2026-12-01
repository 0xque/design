import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
const p = s => fileURLToPath(new URL(s, import.meta.url))
const localAliases = [
  ['@radix-ui/react-dialog',process.env.Q_STACK_DIALOG],
  ['class-variance-authority',process.env.Q_STACK_CVA],
  ['lucide-react',process.env.Q_STACK_LUCIDE],
].flatMap(([find,replacement]) => replacement ? [{find,replacement}] : [])
export default defineConfig({base:'./',esbuild:{jsx:'automatic'},resolve:{dedupe:['react','react-dom'],alias:[
  {find:'cmdk',replacement:p('./src/upstream/cmdk/index.tsx')},
  ...localAliases,
]},build:{target:'es2022',emptyOutDir:true,rollupOptions:{input:{main:p('./index.html'),baseline:p('./baseline.html'),experiment:p('./experiment.html')}}}})
