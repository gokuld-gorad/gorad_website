// Captures the app screens added after extend_demo_apps.py, the same way as capture.mjs:
// 1440 × 900 at 2×, dark theme, top bar cropped off afterwards by crop-top.py.
// Usage: GORAD_DEMO_ADMIN_PASSWORD=… PLAYWRIGHT_PATH=… [CHROME=/path/to/chrome] node capture-apps.mjs <outDir>
// For connect, run demo-press.py at the same time so the live values are fresh and good.
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
import fs from 'node:fs'

const [outDir] = process.argv.slice(2)
const BASE = process.env.GORAD_UI || 'http://127.0.0.1:5180'
fs.mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' })
await ctx.addInitScript(() => {
    try {
        localStorage.setItem('gorad_setup_theme', 'setup-dark')
        localStorage.setItem('gorad_rail_pinned', '1')
    } catch {}
})
const page = await ctx.newPage()
await page.goto(`${BASE}/login`)
await page.getByLabel('Username').fill('admin')
await page.getByLabel('Password', { exact: true }).fill(process.env.GORAD_DEMO_ADMIN_PASSWORD)
await page.keyboard.press('Enter')
await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 15000 })

const shots = [
    ['connect', '/connect/live'],
    ['line-performance', '/line/oee'],
    ['tool-life', '/tool-life'],
    ['traceability', '/trace', async () => {
        await page.getByPlaceholder(/serial/i).fill('LOT-STEEL-0417')
        await page.keyboard.press('Enter')
        await page.waitForTimeout(1500)
        await page.getByRole('button', { name: 'Forward' }).click()
    }],
    ['skills', '/skills', async () => {
        // The matrix sits below the shift-gap card; bring it into view.
        await page.getByRole('table').first().scrollIntoViewIfNeeded()
        await page.mouse.wheel(0, 240)
    }],
]
for (const [name, path, act] of shots) {
    try {
        await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 20000 })
    } catch { /* live pages never go idle */ }
    if (act) await act()
    await page.mouse.move(1300, 880) // keep the pointer off menus and tooltips
    await page.waitForTimeout(2000)
    await page.screenshot({ path: `${outDir}/${name}.png` })
    console.log('shot', name)
}
await browser.close()
