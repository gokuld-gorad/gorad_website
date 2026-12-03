import { notFound, routes } from './routes.js'
import { teamRoutes } from './team.js'

// The route for a URL path: a listed page, a contact card (served but not listed: no
// sitemap, no llms files, noindex) or the 404 page. Kept apart from routes.js so that
// scripts run with plain Node can import routes.js without the JSON roster.
export function findRoute(pathname) {
    const p = pathname.endsWith('/') ? pathname : pathname + '/'
    return routes.find((r) => r.path === p) || teamRoutes.find((r) => r.path === p) || notFound
}
