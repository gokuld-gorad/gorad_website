# gorad.in

The website of Gorad Pvt Ltd and the Gorad Factory Platform. The design and the rules for what it may claim are in [docs/website-design-brief.md](docs/website-design-brief.md).

## Stack

- React 18 + Vite, plain CSS (`src/index.css`, light and dark tokens)
- Every page is pre-rendered to static HTML at build time, so search engines and AI crawlers read the full text without running JavaScript
- lucide-react icons; animations are SVG + CSS, no animation library
- Self-hosted Inter and JetBrains Mono (`public/fonts/`, SIL OFL)

## Develop

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # client build + pre-render into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Structure

```text
src/
├── routes.js            # every page: path, title, description
├── seo.js               # <head> tags and JSON-LD per page
├── site.js              # address, emails, form endpoint
├── content/             # FAQ and app catalogue (keep claims honest)
├── components/          # layout, shared blocks, animated diagrams, contact form
├── pages/               # one file per page
├── entry-client.jsx     # hydrates the pre-rendered HTML
└── entry-server.jsx     # used by scripts/prerender.mjs
public/                  # CNAME, robots.txt, llms.txt, favicon, preview image, fonts
scripts/prerender.mjs    # writes dist/<path>/index.html, 404.html and sitemap.xml
```

To add a page: add it to `src/routes.js`, create the component in `src/pages/`, register it in `src/App.jsx`, and link to it from `public/llms.txt`.

## Team contact cards

The QR code on each business card opens `https://www.gorad.in/c/<slug>/`: a one-screen contact page with a "Save contact" button for `/c/<slug>.vcf`. The build makes both from `src/content/team.json`. These pages are not in the sitemap or the llms files, and are marked noindex.

To add a person:

1. Get their consent: the page and the repository show their mobile number publicly. Leave out `phone` if they only want email.
2. Add an entry to `src/content/team.json`: `slug`, `name`, `givenName`, `familyName`, `title`, a short `line` about their own work, `phone`, `whatsapp`, `email`, and optionally `linkedin` and `photo`. The photo is a small square JPEG of about 240 px, saved in `src/content/team/`.
3. Build, check `/c/<slug>/` in the preview, and deploy.

Never change a slug or the `/c/` format after cards are printed. If an address must change, put the old path in `oldPaths` so it redirects. The card studio reads the same JSON and must encode exactly `https://www.gorad.in/c/<slug>/` (with `www` and the trailing slash).

## Deploy

Pushing to `main` runs `.github/workflows/deploy-pages.yml`, which builds and publishes `dist/` to GitHub Pages at www.gorad.in. Work on a branch and merge to `main` to go live.

## Brochure and datasheet

`print/brochure.html` and `print/datasheet.html` are A4 print pages. After editing one, run `./scripts/make-pdfs.sh` (needs Chrome or Chromium) and commit the PDFs it writes to `public/downloads/`.

## Analytics

Off by default. To turn on cookie-free Cloudflare Web Analytics, create a site in Cloudflare Web Analytics and save its token as the repository secret `CF_BEACON_TOKEN`. The deploy workflow passes it to the build, which adds the beacon to every page.

## Contact form

The form posts to a Google Apps Script web app that saves leads to a Google Sheet and emails sales@gorad.in. The script is in [docs/google-apps-script.js](docs/google-apps-script.js); its URL is `GOOGLE_SCRIPT_URL` in `src/site.js`. After changing the script, deploy a new version in Apps Script.
