/**
 * Auto-synced registry of publicly-crawlable routes. Consumed by the
 * /sitemap.xml handler in src/server/entry.ts.
 *
 * DO NOT add or remove paths by hand. Static paths are mirrored here from
 * src/routes.tsx automatically whenever that file is edited (any manual
 * path edit would be overwritten on the next routes.tsx change). For sync
 * to pick up a route, its `path` must be a literal string starting with "/";
 * template literals and identifier refs are skipped, and dynamic-param routes
 * like "/products/:id" are excluded. The legal pages "/privacy" and "/terms"
 * are never listed here.
 *
 * The only fields safe to hand-edit are the per-entry metadata below, after a
 * sync:
 * - `priority` (0.0–1.0): Home = 1.0, main sections = 0.8, deep pages = 0.5.
 * - `changefreq` and `lastmod`.
 */

export interface SeoRoute {
  path: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
  lastmod?: string;
}

export const seoRoutes: SeoRoute[] = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/register", changefreq: "monthly", priority: 0.6 },
  { path: "/login", changefreq: "monthly", priority: 0.5 },
  { path: "/forgot-password", changefreq: "monthly", priority: 0.8 },
  { path: "/reset-password", changefreq: "monthly", priority: 0.8 },
  { path: "/dashboard", changefreq: "monthly", priority: 0.4 },
  { path: "/wallet", changefreq: "monthly", priority: 0.3 },
  { path: "/referrals", changefreq: "monthly", priority: 0.3 },
  { path: "/games", changefreq: "weekly", priority: 0.9 },
  { path: "/responsible-gaming", changefreq: "monthly", priority: 0.7 },
  { path: "/promotions", changefreq: "weekly", priority: 0.9 },
  { path: "/vip", changefreq: "monthly", priority: 0.8 },
  { path: "/play", changefreq: "monthly", priority: 0.3 },
  { path: "/profile", changefreq: "monthly", priority: 0.2 },
  { path: "/admin", changefreq: "monthly", priority: 0.1 },
];
