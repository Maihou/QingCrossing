import { defineConfig } from 'vite'
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'bundle',
    lib: { entry: 'src/main.js', formats: ['es'], fileName: () => 'city.js' },
    minify: 'oxc',
  },
})
