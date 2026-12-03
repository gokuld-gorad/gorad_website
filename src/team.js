// Business-card contact pages, one per person in src/content/team.json. Each person gets
// /c/<slug>/ (the page behind the QR code on their card) and /c/<slug>.vcf (the contact
// file), both written by scripts/prerender.mjs. The card studio reads the same JSON and
// encodes exactly cardUrl(slug) in the QR code; never change that format once cards are
// printed. These pages show mobile numbers: add someone only with their consent. They are
// kept out of the sitemap, llms files and search (noindex).
import team from './content/team.json'
import { COMPANY, SITE_URL } from './site.js'

export { team }

export const cardPath = (slug) => `/c/${slug}/`
export const cardUrl = (slug) => `${SITE_URL}${cardPath(slug)}`
export const vcardPath = (slug) => `/c/${slug}.vcf`
export const findMember = (slug) => team.find((m) => m.slug === slug)

// Hidden routes: served and prerendered, never listed. "bare" skips the site menu and footer.
export const teamRoutes = team.map((m) => {
    const long = `${m.name} · ${m.title} · Gorad`
    const ways = [m.whatsapp && 'WhatsApp', 'email', m.linkedin && 'LinkedIn'].filter(Boolean)
    return {
        path: cardPath(m.slug),
        page: 'contactcard',
        slug: m.slug,
        title: long.length <= 60 ? long : `${m.name} · Gorad`,
        description: `Contact card of ${m.name}, ${m.title} at ${COMPANY}, Bengaluru. Save the contact, or get in touch by ${ways.slice(0, -1).join(', ')}${ways.length > 1 ? ' or ' : ''}${ways.at(-1)}.`,
        noindex: true,
        bare: true,
    }
})

// Earlier addresses of a card, each redirected to the current one.
export const teamRedirects = team.flatMap((m) => (m.oldPaths || []).map((from) => ({ from, to: cardPath(m.slug) })))

// vCard 3.0 text: CRLF line ends, lines folded at 75 characters, text values escaped.
// photo is the base64 of a small JPEG, or empty.
export function vcard(m, photo) {
    const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
    const fold = (line) => line.match(/.{1,74}/g).join('\r\n ')
    const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${esc(m.familyName || '')};${esc(m.givenName || m.name)};;;`,
        `FN:${esc(m.name)}`,
        `ORG:${esc(COMPANY)}`,
        `TITLE:${esc(m.title)}`,
        m.phone && `TEL;TYPE=CELL,VOICE:${m.phone.replace(/\s/g, '')}`,
        `EMAIL;TYPE=INTERNET,WORK:${m.email}`,
        `URL;TYPE=WORK:${SITE_URL}/`,
        m.linkedin && `item1.URL:${m.linkedin}`,
        m.linkedin && 'item1.X-ABLabel:LinkedIn',
        m.linkedin && `X-SOCIALPROFILE;TYPE=linkedin:${m.linkedin}`,
        'ADR;TYPE=WORK:;;;Bengaluru;Karnataka;;India',
        // Plain ASCII: some phones misread other characters in a vCard 3.0 note.
        m.line && `NOTE:${esc(m.line.replace(/ · /g, ' - '))}`,
        photo && `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
        'END:VCARD',
    ]
    return lines.filter(Boolean).map(fold).join('\r\n') + '\r\n'
}
