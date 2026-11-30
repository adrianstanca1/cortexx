import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

const FALLBACK_SITE_URL = 'https://cortexbuildpro.tech'

const HELP_SLUGS = ['getting-started', 'team-roles', 'ai-tools', 'billing', 'security']

/**
 * Generates /sitemap.xml at request time. Lists only the public surface:
 * marketing, pricing, help, legal, auth. Everything else is behind
 * auth and isn't crawlable anyway.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Server-only variable: NEXT_PUBLIC_* is inlined at build time and would
  // freeze a build-host origin into request-time sitemap entries.
  const SITE_URL = (
    process.env.NEXTAUTH_URL ||
    process.env.CORTEX_SITE_URL ||
    FALLBACK_SITE_URL
  ).replace(/\/$/, '')
  const base = [
    { url: `${SITE_URL}/`, priority: 1.0, changeFrequency: 'weekly' as const },
    { url: `${SITE_URL}/marketing`, priority: 0.9, changeFrequency: 'weekly' as const },
    { url: `${SITE_URL}/pricing`, priority: 0.9, changeFrequency: 'monthly' as const },
    { url: `${SITE_URL}/help`, priority: 0.7, changeFrequency: 'monthly' as const },
    { url: `${SITE_URL}/login`, priority: 0.4, changeFrequency: 'yearly' as const },
    { url: `${SITE_URL}/register`, priority: 0.5, changeFrequency: 'yearly' as const },
    { url: `${SITE_URL}/privacy`, priority: 0.3, changeFrequency: 'yearly' as const },
    { url: `${SITE_URL}/terms`, priority: 0.3, changeFrequency: 'yearly' as const },
  ]
  const help = HELP_SLUGS.map(slug => ({
    url: `${SITE_URL}/help/${slug}`,
    priority: 0.6,
    changeFrequency: 'monthly' as const,
  }))
  // No lastModified: with force-dynamic, request time is not page modification
  // time and would produce a fresh timestamp on every sitemap request.
  return [...base, ...help]
}
