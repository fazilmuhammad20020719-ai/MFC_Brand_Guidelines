import { mkdirSync, copyFileSync } from 'node:fs'
mkdirSync('dist', { recursive: true })
copyFileSync('index.html', 'dist/index.html')
console.log('static site written to dist/')
