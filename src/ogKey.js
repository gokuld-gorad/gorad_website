// File name of a page's share image in public/og/ (made by scripts/make-og.mjs), e.g.
// /industries/pharma/ → "industries-pharma". The homepage and hidden pages use
// public/og-image.png and return null.
export const ogKey = (route) =>
    route.path === '/' || route.noindex ? null : route.path.split('/').filter(Boolean).join('-')
