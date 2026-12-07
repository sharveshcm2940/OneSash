/**
 * <head> tags for a route. Used by the prerenderer (static HTML) and by the
 * dev client (document.title/description only). One function, so every page
 * gets the same complete set: title, description, canonical, robots, Open
 * Graph, Twitter card, language, verification and JSON-LD.
 */
import type { Route } from './routes'
import { SITE_URL, absoluteUrl, site, verification } from './site'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
export const ROBOTS_NOINDEX = 'noindex, follow'

export function renderHead(route: Route): string {
  const url = route.page === 'notfound' ? `${SITE_URL}/` : absoluteUrl(route.path)
  const og = absoluteUrl(site.ogImage)
  const author = route.post?.author && route.post.author !== site.name ? `${route.post.author} — Founder, OneSash` : site.author
  const tags = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<meta name="author" content="${esc(author)}" />`,
    `<meta name="keywords" content="${esc(route.keywords ?? site.keywords)}" />`,
    `<meta name="robots" content="${route.index ? ROBOTS_INDEX : ROBOTS_NOINDEX}" />`,
    route.page !== 'notfound' ? `<link rel="canonical" href="${url}" />` : '',
    `<meta property="og:type" content="${route.ogType ?? 'website'}" />`,
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${og}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(site.ogImageAlt)}" />`,
    route.post?.datePublished ? `<meta property="article:published_time" content="${route.post.datePublished}" />` : '',
    route.post?.author ? `<meta property="article:author" content="${esc(route.post.author)}" />` : '',
    route.post ? `<meta property="article:section" content="${esc(route.post.category)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    site.twitterHandle ? `<meta name="twitter:site" content="${esc(site.twitterHandle)}" />` : '',
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${og}" />`,
    `<meta name="twitter:image:alt" content="${esc(site.ogImageAlt)}" />`,
    verification.google ? `<meta name="google-site-verification" content="${esc(verification.google)}" />` : '',
    verification.bing ? `<meta name="msvalidate.01" content="${esc(verification.bing)}" />` : '',
  ]
  const schema = route.schema()
  if (Object.keys(schema).length) {
    // escape "</" so JSON can never close the script element
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema).replace(/<\//g, '<\\/')}</script>`)
  }
  return tags.filter(Boolean).join('\n    ')
}

/** Dev / client-side fallback: keep the tab title, meta tags, canonical and JSON-LD in sync. */
export function applyClientMeta(route: Route) {
  document.title = route.title
  const setMeta = (attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`)
    if (!el) {
      el = document.createElement('meta')
      el.setAttribute(attrName, key)
      document.head.appendChild(el)
    }
    el.content = content
  }
  const canonicalUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : absoluteUrl(route.path)
  setMeta('name', 'description', route.description)
  setMeta('name', 'author', route.post?.author && route.post.author !== site.name ? `${route.post.author} — Founder, OneSash` : site.author)
  setMeta('name', 'keywords', route.keywords ?? site.keywords)
  setMeta('property', 'og:title', route.title)
  setMeta('property', 'og:description', route.description)
  setMeta('property', 'og:url', canonicalUrl)
  setMeta('name', 'twitter:title', route.title)
  setMeta('name', 'twitter:description', route.description)

  if (route.page !== 'notfound') {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = canonicalUrl
  }

  const schema = route.schema()
  if (Object.keys(schema).length) {
    let script = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
    if (!script) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(schema)
  }
}
