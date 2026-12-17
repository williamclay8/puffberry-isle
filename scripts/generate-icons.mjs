import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9ee7f6"/>
      <stop offset="0.55" stop-color="#fff6ee"/>
      <stop offset="1" stop-color="#ffc2d8"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="108" fill="url(#g)"/>
  <ellipse cx="150" cy="230" rx="62" ry="78" fill="#fff6ea"/>
  <ellipse cx="362" cy="230" rx="62" ry="78" fill="#f4e2cf"/>
  <ellipse cx="128" cy="250" rx="28" ry="40" fill="#e57a9a" opacity="0.8"/>
  <ellipse cx="384" cy="250" rx="28" ry="40" fill="#e57a9a" opacity="0.8"/>
  <circle cx="256" cy="286" r="132" fill="#fff6ea"/>
  <ellipse cx="210" cy="240" rx="46" ry="26" fill="#fff" opacity="0.8"/>
  <ellipse cx="256" cy="330" rx="74" ry="58" fill="#fff" opacity="0.72"/>
  <circle cx="214" cy="286" r="16" fill="#3c2a36"/>
  <circle cx="298" cy="286" r="16" fill="#3c2a36"/>
  <circle cx="220" cy="278" r="5" fill="#fff"/>
  <circle cx="304" cy="278" r="5" fill="#fff"/>
  <ellipse cx="256" cy="322" rx="18" ry="13" fill="#c45478"/>
  <path d="M232 340 q24 22 48 0" fill="none" stroke="#c45478" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="176" cy="318" rx="18" ry="10" fill="#e57a9a" opacity="0.45"/>
  <ellipse cx="336" cy="318" rx="18" ry="10" fill="#e57a9a" opacity="0.45"/>
  <ellipse cx="200" cy="430" rx="28" ry="16" fill="#fff6ea"/>
  <ellipse cx="312" cy="430" rx="28" ry="16" fill="#fff6ea"/>
</svg>`

await mkdir('public', { recursive: true })
const source = Buffer.from(svg)
await sharp(source).resize(192, 192).png().toFile('public/pwa-192.png')
await sharp(source).resize(512, 512).png().toFile('public/pwa-512.png')
await sharp(source).resize(180, 180).png().toFile('public/apple-touch-icon.png')

const maskable = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#ffe4f0"/>
  <g transform="translate(64 64) scale(0.75)">
    ${svg.replace(/<\?xml[^>]*>/, '').replace(/<\/?svg[^>]*>/g, '')}
  </g>
</svg>`
await sharp(Buffer.from(maskable)).resize(512, 512).png().toFile('public/maskable-512.png')
console.log('icons written')
