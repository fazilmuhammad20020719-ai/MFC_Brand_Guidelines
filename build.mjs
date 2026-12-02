// Writes a static site in Vercel's Build Output API v3 layout.
import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs'
mkdirSync('.vercel/output/static', { recursive: true })
copyFileSync('index.html', '.vercel/output/static/index.html')
writeFileSync('.vercel/output/config.json', JSON.stringify({ version: 3 }))
console.log('Build Output API static site written to .vercel/output')
