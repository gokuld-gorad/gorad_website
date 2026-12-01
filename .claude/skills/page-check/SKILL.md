---
name: page-check
description: Build gorad.in and check every page's title, description, h1, canonical link, the sitemap and the 404 page. Run before asking the user to commit.
disable-model-invocation: true
---

# Page check

1. Run `npm run build` from the project root. If it fails, report the error and stop.
2. Run `node .claude/skills/page-check/check.mjs`.
3. Report the result in plain words:
   - the number of pages checked;
   - each ERROR (missing page, missing or duplicate title or description, not exactly one `<h1>`, no canonical link, 404 not noindex). Errors must be fixed before a commit;
   - each WARN (title over 60 characters, description over 160, a page in `dist/` not in the sitemap). Suggest a shorter wording for each, but do not change copy without asking.
4. Do not edit `dist/`; fix problems in `src/routes.js`, `src/content/` or the page components, then run the check again.
