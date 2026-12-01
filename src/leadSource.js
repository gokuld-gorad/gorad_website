// Where a visitor came from, so a demo request says which page, site or campaign led to
// it. Kept in sessionStorage for this browser tab only: no cookie, no identifier, nothing
// sent anywhere until the visitor submits the contact form (see the privacy policy).
const KEY = 'gorad_source'
const UTM = ['utm_source', 'utm_medium', 'utm_campaign']

// Called once per page load. Only the first page of the visit is recorded.
export function rememberSource() {
    try {
        if (sessionStorage.getItem(KEY)) return
        const params = new URLSearchParams(window.location.search)
        let referrer = ''
        if (document.referrer) {
            const host = new URL(document.referrer).hostname
            if (host !== window.location.hostname) referrer = host
        }
        const source = { landing: window.location.pathname, referrer }
        UTM.forEach((k) => { if (params.get(k)) source[k] = params.get(k).slice(0, 80) })
        sessionStorage.setItem(KEY, JSON.stringify(source))
    } catch { /* storage blocked: nothing to remember */ }
}

// One line for the enquiry, e.g. "landing /guides/fail-closed-inspection/ · from google.com".
export function sourceSummary() {
    try {
        const s = JSON.parse(sessionStorage.getItem(KEY) || '{}')
        const parts = []
        if (s.landing) parts.push(`landing ${s.landing}`)
        parts.push(s.referrer ? `from ${s.referrer}` : 'direct or unknown')
        const utm = UTM.filter((k) => s[k]).map((k) => `${k.slice(4)}=${s[k]}`)
        if (utm.length) parts.push(utm.join(', '))
        return parts.join(' · ')
    } catch {
        return 'unknown'
    }
}
