// Checks the built site in dist/: every sitemap page exists, has one <h1>, a unique
// title and description within length, a canonical URL, and the 404 page is noindex.
// Run after `npm run build`. Exit code 1 if any error is found; warnings do not fail.
import fs from 'node:fs'
import path from 'node:path'

const root = process.argv[2] || process.cwd()
const dist = path.join(root, 'dist')
const errors = []
const warnings = []

if (!fs.existsSync(path.join(dist, 'sitemap.xml'))) {
    console.error('No dist/sitemap.xml. Run npm run build first.')
    process.exit(1)
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8')
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)

const seenTitles = new Map()
const seenDescriptions = new Map()

function check(file, route, { notFound = false } = {}) {
    const full = path.join(dist, file)
    if (!fs.existsSync(full)) { errors.push(`${route}: missing ${file}`); return }
    const html = fs.readFileSync(full, 'utf8')
    const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '')
    const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '')
    const h1s = (html.match(/<h1[\s>]/g) || []).length

    if (!title) errors.push(`${route}: no <title>`)
    else if (title.length > 60) warnings.push(`${route}: title is ${title.length} characters (60 or fewer): "${title}"`)
    if (!desc) errors.push(`${route}: no meta description`)
    else if (desc.length > 160) warnings.push(`${route}: description is ${desc.length} characters (160 or fewer)`)
    if (h1s !== 1) errors.push(`${route}: ${h1s} <h1> elements (expected 1)`)

    if (notFound) {
        if (!/<meta name="robots" content="[^"]*noindex/.test(html)) errors.push(`${route}: 404 page is not noindex`)
        return
    }
    if (!/<link rel="canonical"/.test(html)) errors.push(`${route}: no canonical link`)
    if (title) { if (seenTitles.has(title)) errors.push(`${route}: same title as ${seenTitles.get(title)}`); else seenTitles.set(title, route) }
    if (desc) { if (seenDescriptions.has(desc)) errors.push(`${route}: same description as ${seenDescriptions.get(desc)}`); else seenDescriptions.set(desc, route) }
}

for (const route of urls) check(route === '/' ? 'index.html' : path.join(route, 'index.html'), route)
check('404.html', '/404', { notFound: true })
if (!fs.existsSync(path.join(dist, 'llms-full.txt'))) errors.push('missing dist/llms-full.txt')

// Pages in dist/ that the sitemap does not list (stale output or a route missing from routes.js).
const listed = new Set(urls.map((u) => (u === '/' ? 'index.html' : path.join(u, 'index.html').replace(/^\//, ''))))
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : e.name === 'index.html' ? [path.relative(dist, p)] : []
})
// Pages that are noindex on purpose (contact cards from src/team.js, such as /c/gokulramesh-dhanasekar/, and their redirects) stay unlisted.
const noindex = (f) => /<meta name="robots" content="[^"]*noindex/.test(fs.readFileSync(path.join(dist, f), 'utf8'))
for (const f of walk(dist)) if (!listed.has(f) && !noindex(f)) warnings.push(`dist/${f} is not in the sitemap`)

console.log(`Checked ${urls.length} pages + 404.`)
for (const e of errors) console.log(`ERROR  ${e}`)
for (const w of warnings) console.log(`WARN   ${w}`)
console.log(errors.length ? `${errors.length} error(s), ${warnings.length} warning(s).` : `No errors, ${warnings.length} warning(s).`)
process.exit(errors.length ? 1 : 0)
