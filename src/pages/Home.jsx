import { ArrowRight, BarChart3, Cable, ChevronDown, CircleCheck, ScanEye } from 'lucide-react'
import HeroScan from '../components/HeroScan.jsx'
import PlatformTour from '../components/PlatformTour.jsx'
import LoopVideo from '../components/LoopVideo.jsx'
import Roadmap from '../components/Roadmap.jsx'
import { CtaBand, SectionHead, TextLink } from '../components/Blocks.jsx'
import { hasImage } from '../components/SiteImage.jsx'
import manifest from '../content/imageManifest.json'
import { FOUNDER } from '../site.js'
import { principles } from '../content/company.js'
import { industries } from '../content/industries.js'

// The homepage speaks for Gorad as a company, in plain words, one idea per screen.
// Product detail lives on the platform, app and industry pages; this page tells the
// story and points the way.

const pillars = [
    {
        icon: ScanEye, word: 'See', product: 'Gorad Vision',
        text: 'Cameras and AI check every part. Doubtful parts are rejected.',
        href: '/factory-platform/vision/',
    },
    {
        icon: Cable, word: 'Connect', product: 'Gorad Connect',
        text: 'Counts, stops and alarms, read straight from your machines.',
        href: '/factory-platform/connect/',
    },
    {
        icon: BarChart3, word: 'Improve', product: 'Quality and production apps',
        text: 'Process control, OEE, maintenance and traceability, on the same data.',
        href: '/factory-platform/',
    },
]

// Each advantage must be backed by something the product actually does.
const advantages = [
    { title: 'Built to reject on a fault', text: 'If a camera, check or program fails, the part is rejected.' },
    { title: 'Every decision has proof', text: 'Image and reason saved for every part, before the machine acts.' },
    { title: 'Change it yourself', text: 'Adjust inspections from a browser. No vendor visit needed.' },
    { title: 'Works without the internet', text: 'Runs inside your plant. Your data stays with you.' },
    { title: 'Start small, grow later', text: 'One station first. Add more later.' },
]

function IndustryTile({ ind }) {
    const image = hasImage('industries', ind.slug)
    const [w, h] = image ? manifest.industries[ind.slug] : [0, 0]
    return (
        <a className="ind-tile" href={`/industries/${ind.slug}/`}>
            {image && <img src={`/images/industries/${ind.slug}-card.webp`} alt="" width={w / 2} height={h / 2} loading="lazy" decoding="async" />}
            <span className="ind-tile-name">{ind.name}</span>
        </a>
    )
}

export default function Home() {
    return (
        <>
            <section className="hero hero-home hero-full">
                <div className="container hero-center">
                    <span className="hero-pill"><CircleCheck size={14} aria-hidden="true" /> AI for manufacturing · <a href="/pilot/">Early access</a></span>
                    <h1>See every part.<br /><span className="accent">Trust every result.</span></h1>
                    <p className="lead">AI software that inspects every part and keeps every result on record, inside your plant.</p>
                    <div className="btn-row hero-actions">
                        <a href="/contact/" className="btn btn-primary btn-lg">Book a demo <ArrowRight size={18} aria-hidden="true" /></a>
                        <TextLink href="/factory-platform/">Explore the Factory Platform</TextLink>
                    </div>
                </div>
                <a className="scroll-cue" href="#proof" aria-label="Scroll to see how Gorad inspects"><ChevronDown size={22} aria-hidden="true" /></a>
            </section>

            <section className="section proof" id="proof" aria-label="How Gorad inspects, in one picture">
                <div className="container">
                    <HeroScan />
                    <p className="proof-caption">Good parts go on. Anything doubtful is rejected, with the image and reason saved.</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <SectionHead eyebrow="What we do" title="See. Connect. Improve." center>
                        One family of software for the factory floor. Use one part, or all of them.
                    </SectionHead>
                    <div className="pillars">
                        {pillars.map(({ icon: Icon, word, product, text, href }) => (
                            <a className="pillar" key={word} href={href}>
                                <span className="icon-ring"><Icon size={20} aria-hidden="true" /></span>
                                <span className="pillar-word">{word}</span>
                                <h3>{product}</h3>
                                <p>{text}</p>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section" id="tour">
                <div className="container">
                    <SectionHead eyebrow="Real screens" title="The software, on demo data" center>
                        Machine data, process control, non-conformances and maintenance, on demo data, in 30 seconds.
                    </SectionHead>
                    <PlatformTour />
                </div>
            </section>

            <section className="section statement has-video">
                <LoopVideo src="/video/inspection-loop.mp4" poster="/video/inspection-loop-poster.webp" />
                <div className="container">
                    <p className="statement-text">
                        If a camera, a check or the software fails, the part is rejected. <span className="accent">Never quietly passed.</span>
                    </p>
                </div>
            </section>

            <section className="section" id="industries">
                <div className="container">
                    <SectionHead eyebrow="Industries" title="Built for the parts you make" center>
                        From engine parts to circuit boards, vials and bricks.
                    </SectionHead>
                    <div className="ind-tiles">
                        {industries.map((ind) => <IndustryTile key={ind.slug} ind={ind} />)}
                        <a className="ind-tile ind-tile-open" href="/industries/#capabilities">
                            <span className="ind-tile-name">Any discrete part</span>
                            <span className="ind-tile-text">Defects, presence, measurement, codes, variants and sorting.</span>
                        </a>
                    </div>
                    <div className="section-foot center-foot">
                        <TextLink href="/industries/">See all industries</TextLink>
                        <p className="tile-note">Images are illustrations.</p>
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="container split reasons-split">
                    <SectionHead eyebrow="Why Gorad" title="Five things you can count on">
                        Each one is how the software is built. The platform is in early access: tested in software, now in trials with <a href="/pilot/">pilot plants</a>.
                    </SectionHead>
                    <ol className="reasons">
                        {advantages.map((a) => (
                            <li key={a.title}>
                                <h3>{a.title}</h3>
                                <p>{a.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="section" id="how-we-work">
                <div className="container">
                    <SectionHead eyebrow="How we work" title="From first call to a running line" center>
                        Seven clear steps. During early access, they run as part of the <a href="/pilot/">pilot programme</a>.
                    </SectionHead>
                    <Roadmap compact />
                    <div className="section-foot center-foot">
                        <TextLink href="/how-we-work/">Every step in detail</TextLink>
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <SectionHead eyebrow="Who we are" title="Founded by an engineer. Run on five principles." center />
                    <div className="who">
                        <a className="who-founder" href="/about/">
                            <img src={FOUNDER.photo} alt={`Portrait of ${FOUNDER.name}`} width="96" height="96" loading="lazy" />
                            <strong>{FOUNDER.name}</strong>
                            <span>Founder. Before Gorad, built and deployed more than 30 production vision systems in aerospace, automotive and heavy engineering.</span>
                        </a>
                        <ul className="principle-list">
                            {principles.map((p) => (
                                <li key={p.name}>
                                    <strong>{p.name}</strong>
                                    <span>{p.text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            <CtaBand title="Let’s look at your line" text="Tell us what you make and what goes wrong. We will tell you honestly what Gorad can do." />
        </>
    )
}
