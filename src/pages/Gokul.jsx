import { Globe, Linkedin, Mail, MessageCircle, UserPlus } from 'lucide-react'
import { Logo } from '../components/Layout.jsx'
import { COMPANY, FOUNDER } from '../site.js'

// The page behind the QR code on Gokulramesh's business card: save the contact in one
// tap, or open WhatsApp, email, LinkedIn or the website. It shows a personal mobile
// number, so it is kept out of the sitemap, llms.txt and search results (noindex).
// The contact file is public/gokulramesh-dhanasekar.vcf; keep the two in step.
const CARD = {
    title: 'Founder & CEO',
    line: 'Vision inspection & PLC data · AI for manufacturing',
    phone: '+91 90804 95505',
    whatsapp: 'https://wa.me/919080495505',
    email: 'gokul.d@gorad.in',
    website: 'https://www.gorad.in/',
}

const actions = [
    { icon: MessageCircle, label: 'WhatsApp', href: CARD.whatsapp, external: true },
    { icon: Mail, label: 'Email', href: `mailto:${CARD.email}` },
    { icon: Linkedin, label: 'LinkedIn', href: FOUNDER.linkedin, external: true },
    { icon: Globe, label: 'Website', href: CARD.website },
]

export default function Gokul() {
    return (
        <main id="main" className="vcard-page">
            <div className="vcard">
                <a href="/" className="vcard-brand" aria-label="Gorad home">
                    <Logo size={30} /> <span>GORAD<span className="logo-dot">.</span></span>
                </a>

                <div className="vcard-who">
                    <h1>{FOUNDER.name}</h1>
                    <p className="vcard-title">{CARD.title}, {COMPANY}</p>
                    <p className="vcard-line">{CARD.line}</p>
                </div>

                <a className="vcard-save" href="/gokulramesh-dhanasekar.vcf" type="text/vcard">
                    <UserPlus size={20} aria-hidden="true" /> Save contact
                </a>

                <ul className="vcard-actions">
                    {actions.map(({ icon: Icon, label, href, external }) => (
                        <li key={label}>
                            <a href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
                                <Icon size={20} aria-hidden="true" />
                                <span>{label}</span>
                            </a>
                        </li>
                    ))}
                </ul>

                <dl className="vcard-details">
                    <div><dt>Mobile</dt><dd><a href={`tel:${CARD.phone.replace(/\s/g, '')}`}>{CARD.phone}</a></dd></div>
                    <div><dt>Email</dt><dd><a href={`mailto:${CARD.email}`}>{CARD.email}</a></dd></div>
                </dl>

                <p className="vcard-foot">{COMPANY} · Bengaluru, India</p>
            </div>
        </main>
    )
}
