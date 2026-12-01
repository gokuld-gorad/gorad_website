# gorad.in

The website of Gorad Pvt Ltd and the Gorad Factory Platform. React 18 + Vite, plain CSS, every page pre-rendered to static HTML, deployed to GitHub Pages at www.gorad.in. Stack, structure and commands: [README.md](README.md).

## Sources of truth

- **Design and claim rules:** [docs/website-design-brief.md](docs/website-design-brief.md). Read it before changing copy or layout.
- **Product facts:** `../../../Products/GORAD_FACTORY_PLATFORM/docs/business/PLATFORM_OVERVIEW.md` (the Gorad Factory Platform). The older `whole_platform` material is legacy; do not take claims from it.
- If the site and the product docs disagree, the product docs win. Ask before inventing a feature, number or status.

## Claims (most important)

The product is in early access. Copy must never say more than the software does today.

- Never: "proven", "guaranteed", "zero defect", "ROI", customer counts, invented metrics, testimonials, fake urgency.
- No absolute promises ("never", "every", "always") without the condition that makes them true, e.g. "if a camera or check fails, the part is rejected".
- Status labels come from `STATUS` in `src/content/apps.js`: *Early access* and *Planned*. Nothing is called "ready" until bench evidence exists (decision D-052). The brief's older *Pilot-ready / In pilot / Coming next* labels are not used. The home page must not imply more readiness than the product pages.
- Absolute words ("never", "always", "every") only with the condition that makes them true, and design rules phrased as "designed to" or "built to" until tested on a plant line.
- Protocols: only Modbus TCP, Siemens S7 and OPC UA (clients). Not Profinet, Profibus, EtherNet/IP, SCADA/ERP, line-scan.
- Security: "designed with IEC 62443 principles", never "certified" or "compliant".
- Sample figures, part numbers and images are labelled as examples or illustrations.

## Writing and design

- Plain, short sentences; section intros about 15 words or fewer; homepage item text about 10 words.
- One idea per screen on the homepage; detail lives on deeper pages.
- Cyan is rare (buttons, hero accent, small labels, active states). Green/red only for OK/NG inside product visuals.
- Motion explains something or gives feedback; content is visible without animation; `prefers-reduced-motion` stops all loops.
- Titles 60 characters or fewer, meta descriptions 160 or fewer, one `<h1>` per page.

## Working rules

- Work on the `redesign` branch. **Do not commit or push unless the user asks.** A push to `main` deploys the live site.
- The repository is public. Never commit `confidential-out/`, `print/*.confidential.html` or anything from `docs/gemini_images/`.
- Do not submit the contact form; the user tests it.
- Verify visible changes in the browser preview (`.claude/launch.json`: `dev` on 5173, `preview` on 4173).

## Generated files (do not edit by hand)

A hook in `.claude/settings.json` blocks edits to these:

- `dist/`, `dist-ssr/`: output of `npm run build`.
- `package-lock.json`: change dependencies with `npm install`.
- `src/content/imageManifest.json` and `public/images/**`: produced by the image pipeline.

## Images

1. Put the source PNG in `images-src/<group>/<name>.png` (gitignored; groups: `industries` centre-cropped 16:9, `screens` keep their aspect).
2. Run `python3 scripts/add-images.py` (needs Pillow). It writes `public/images/<group>/<name>.webp`, a `-card` copy at 800 px, and updates the manifest.
3. Every image is labelled as an illustration where it could be mistaken for a real installation.

## Adding a page

Add it to `src/routes.js` (path, title, description), create the component in `src/pages/`, register it in `src/App.jsx`, and link it from `public/llms.txt`. Then run the page check.

## Checks

- `/page-check`: builds the site and checks pages, titles, descriptions and the sitemap. Run it before asking the user to commit.
- `claims-reviewer` subagent: reviews changed copy against the claim rules above. Use it after copy changes.
- The Hallmark design skill is installed globally. Use it only when the user names it (for example "Hallmark audit src/pages/Home.jsx"); never let it restyle the site unasked.
