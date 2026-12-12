import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, watch } from 'node:fs'
import { createServer } from 'node:http'
mkdirSync('dist', { recursive: true })
async function compile() {
  const { outputFiles } = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2021',
    write: false,
    legalComments: 'inline',
  })
  let html = readFileSync('src/index.html', 'utf8')
    .replace('/*STYLE*/', () => readFileSync('src/style.css', 'utf8'))
    .replace('/*GAME*/', () => outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
  const license = readFileSync('node_modules/three/LICENSE', 'utf8')
  writeFileSync('dist/index.html', html + '\n<!-- Three.js\n' + license + '-->\n')
  console.log('Built dist/index.html | ' + Math.round(Buffer.byteLength(html) / 1024) + ' KiB')
}
await compile()
if (process.argv.includes('--serve')) {
  let timeout
  watch('src', { recursive: true }, () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => compile().catch(console.error), 150)
  })
  createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(readFileSync('dist/index.html'))
  }).listen(5188, '127.0.0.1', () => console.log('http://127.0.0.1:5188'))
}
