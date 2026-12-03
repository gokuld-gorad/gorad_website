import { Globe, Linkedin, Mail, MessageCircle, UserPlus } from 'lucide-react'
import { Logo } from '../components/Layout.jsx'
import { COMPANY, SITE_URL } from '../site.js'
import { findMember, vcardPath } from '../team.js'

// The page behind the QR code on a team member's business card (/c/<slug>/): save the
// contact in one tap, or open WhatsApp, email, LinkedIn or the website. The person's
// details come from src/content/team.json, which also produces the contact file.
export default function ContactCard({ slug }) {
    const m = findMember(slug)
    const digits = m.phone ? m.phone.replace(/\D/g, '') : ''
    const actions = [
        m.whatsapp && digits && { icon: MessageCircle, label: 'WhatsApp', href: `https://wa.me/${digits}`, external: true },
        { icon: Mail, label: 'Email', href: `mailto:${m.email}` },
        m.linkedin && { icon: Linkedin, label: 'LinkedIn', href: m.linkedin, external: true },
        { icon: Globe, label: 'Website', href: `${SITE_URL}/` },
    ].filter(Boolean)

    return (
        <main id="main" className="vcard-page">
            <div className="vcard">
                <a href="/" className="vcard-brand" aria-label="Gorad home">
                    <Logo size={30} /> <span>GORAD<span className="logo-dot">.</span></span>
                </a>

                <div className="vcard-who">
                    <h1>{m.name}</h1>
                    <p className="vcard-title">{m.title}, {COMPANY}</p>
                    {m.line && <p className="vcard-line">{m.line}</p>}
                </div>

                <a className="vcard-save" href={vcardPath(m.slug)} type="text/vcard">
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
                    {m.phone && <div><dt>Mobile</dt><dd><a href={`tel:+${digits}`}>{m.phone}</a></dd></div>}
                    <div><dt>Email</dt><dd><a href={`mailto:${m.email}`}>{m.email}</a></dd></div>
                </dl>

                <p className="vcard-foot">{COMPANY} · Bengaluru, India</p>
            </div>
        </main>
    )
}
