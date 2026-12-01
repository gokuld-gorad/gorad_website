// Renders one share image (1200 × 630, shown when a page is posted on LinkedIn,
// WhatsApp and so on) per page into public/og/, with headless Chrome. The homepage keeps
// public/og-image.png. Run after adding a page or changing a title; the images are
// committed so the site build stays simple.  Usage: node scripts/make-og.mjs
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { routes } from '../src/routes.js'
import { findGuide } from '../src/content/guides.js'
import { ogKey } from '../src/ogKey.js'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const chrome = process.env.CHROME || ['google-chrome', 'chromium', 'chromium-browser']
    .map((c) => { try { return execFileSync('which', [c]).toString().trim() } catch { return '' } })
    .find(Boolean)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gorad-og-'))
const outDir = path.join(root, 'public/og')
fs.mkdirSync(outDir, { recursive: true })

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const file = (p) => `file://${path.join(root, p)}`
const exists = (p) => fs.existsSync(path.join(root, p))

const EYEBROW = {
    app: 'Gorad Factory Platform · App', vision: 'Gorad Factory Platform', connect: 'Gorad Factory Platform',
    platform: 'Early access', usecases: 'Gorad Factory Platform', industry: 'Industries', industries: 'Industries',
    guide: 'Guide', guides: 'Guides', glossary: 'Plain language', security: 'Company',
    partners: 'Partners', pilot: 'Pilot programme', contact: 'Contact', about: 'Company', howwework: 'Company',
    privacy: 'Legal',
}

function picture(r) {
    if (r.page === 'industry' && exists(`public/images/industries/${r.slug}-card.webp`)) return { src: `public/images/industries/${r.slug}-card.webp`, label: 'Illustration' }
    if (r.page === 'app' && exists(`public/images/screens/${r.slug}-card.webp`)) return { src: `public/images/screens/${r.slug}-card.webp`, label: 'Real screen · demo data' }
    return null
}

function html(r) {
    const title = r.page === 'guide' ? findGuide(r.slug).title : r.title.split(/ — | \| /)[0]
    // Whole sentences only, up to about 150 characters: a cut sentence can flip its meaning.
    const sentences = r.description.match(/[^.]+\.(\s|$)/g) || [r.description]
    let desc = ''
    for (const x of sentences) { if ((desc + x).trim().length > 150 && desc) break; desc += x }
    desc = desc.trim()
    const pic = picture(r)
    const size = title.length > 60 ? 54 : title.length > 36 ? 64 : 78
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; src: url("${file('public/fonts/inter/Inter-Variable.woff2')}"); font-weight: 100 900; }
@font-face { font-family: Mono; src: url("${file('public/fonts/jetbrains-mono/JetBrainsMono-Medium.woff2')}"); }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #050506; color: #f4f5f7; font-family: Inter, sans-serif; position: relative;
  background-image: linear-gradient(rgb(255 255 255 / 0.035) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.035) 1px, transparent 1px);
  background-size: 40px 40px; }
body::after { content: ""; position: absolute; inset: 0; background: radial-gradient(50% 70% at 90% 0%, rgb(0 229 255 / 0.13), transparent 70%); }
.wrap { position: absolute; inset: 72px 80px; display: flex; gap: 56px; z-index: 1; }
.text { flex: 1; display: flex; flex-direction: column; }
.logo { display: flex; align-items: center; gap: 16px; font-weight: 700; font-size: 34px; letter-spacing: 0.04em; }
.eyebrow { margin-top: auto; font: 500 22px Mono, monospace; letter-spacing: 0.08em; text-transform: uppercase; color: #00e5ff; }
h1 { margin-top: 18px; font-size: ${size}px; line-height: 1.06; letter-spacing: -0.03em; font-weight: 700; }
p { margin-top: 22px; font-size: 26px; line-height: 1.4; color: #a3a8b4; max-width: ${pic ? 640 : 900}px; }
.foot { margin-top: 26px; font: 500 22px Mono, monospace; color: #6b7080; }
.pic { width: 340px; align-self: center; position: relative; }
.pic img { width: 340px; height: 340px; object-fit: cover; border-radius: 20px; border: 1px solid #1d2026; display: block; }
.pic span { position: absolute; left: 14px; bottom: 14px; font: 500 15px Mono, monospace; letter-spacing: 0.06em; text-transform: uppercase; background: rgb(5 5 6 / 0.8); color: #c9cdd6; padding: 5px 10px; border-radius: 6px; }
</style></head><body><div class="wrap"><div class="text">
<div class="logo"><svg width="56" height="56" viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="20.5" stroke="#00e5ff" stroke-width="3"/><path d="M24 11.5A12.5 12.5 0 1 0 36.5 24H30" stroke="#00e5ff" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="4" fill="#00e5ff"/></svg>GORAD</div>
<div class="eyebrow">${esc(EYEBROW[r.page] || 'Gorad')}</div>
<h1>${esc(title)}</h1>
<p>${esc(desc)}</p>
<div class="foot">gorad.in</div>
</div>${pic ? `<div class="pic"><img src="${file(pic.src)}"><span>${esc(pic.label)}</span></div>` : ''}</div></body></html>`
}

let n = 0
for (const r of routes) {
    const key = ogKey(r)
    if (!key) continue
    const page = path.join(tmp, `${key}.html`)
    const png = path.join(tmp, `${key}.png`)
    fs.writeFileSync(page, html(r))
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
        '--force-device-scale-factor=1', '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${png}`, `file://${page}`], { stdio: 'ignore' })
    // JPEG keeps each card small; every platform that reads og:image accepts it.
    execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=86, optimize=True)',
        png, path.join(outDir, `${key}.jpg`)])
    n++
}
fs.rmSync(tmp, { recursive: true, force: true })
console.log(`wrote ${n} share images to public/og/`)
