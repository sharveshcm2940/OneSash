/**
 * The single source of truth for every URL on the site.
 *
 * Each route carries its own title, description, indexing rule, sitemap data
 * and structured data. The prerenderer, sitemap, robots.txt, llms.txt and the
 * client all read from here, so adding a page means adding one entry.
 *
 * URL rules: lowercase, hyphenated, trailing slash, no query parameters.
 */
import { projects, services } from '../data/siteContent'
import { faqs } from '../data/faq'
import { posts, type Post } from '../data/blog'
import { blogPosting, breadcrumbs, faqEntities, founderEntities, graph, organization, projectList, serviceList, webPage, website, type Crumb } from './schema'

export type PageKey = 'home' | 'about' | 'services' | 'projects' | 'contact' | 'faq' | 'blog' | 'post' | 'privacy' | 'notfound'

export type Route = {
  path: string
  page: PageKey
  title: string
  description: string
  keywords?: string
  /** false → noindex, excluded from sitemap and llms.txt */
  index: boolean
  /** short reason shown in build output when index is false */
  noindexReason?: string
  changefreq?: 'weekly' | 'monthly' | 'yearly'
  priority?: number
  lastmod?: string
  ogType?: 'website' | 'article'
  crumbs?: Crumb[]
  post?: Post
  schema: () => Record<string, unknown>
}

const HOME: Crumb = { name: 'Home', path: '/' }

const allPlaceholderProjects = projects.items.every((p) => p.placeholder)

export function getRoutes({ includeDrafts = false } = {}): Route[] {
  const visiblePosts = posts.filter((p) => p.status === 'published' || includeDrafts)
  const publishedCount = posts.filter((p) => p.status === 'published').length

  const r = (x: Omit<Route, 'schema'> & { pageType?: string; extraNodes?: Record<string, unknown>[] }): Route => ({
    ...x,
    schema: () => {
      const nodes: Record<string, unknown>[] = [organization(), ...founderEntities(), website()]
      nodes.push(webPage({ path: x.path, title: x.title, description: x.description, type: x.pageType, crumbs: !!x.crumbs }))
      if (x.crumbs) nodes.push(breadcrumbs(x.crumbs))
      if (x.extraNodes) nodes.push(...x.extraNodes)
      return graph(nodes)
    },
  })

  const list: Route[] = [
    r({
      path: '/',
      page: 'home',
      title: 'OneSash — Web, App & Custom Software Development',
      description:
        'OneSash designs and builds websites, web apps, mobile apps and custom software. Founded by Sharvesh CM and Sarveshvaran A — strategy, design and engineering.',
      keywords:
        'OneSash, Sharvesh CM, Sarveshvaran A, OneSash Founders, web development company, custom software development, mobile app development, CRM and ERP software',
      index: true,
      changefreq: 'weekly',
      priority: 1,
    }),
    r({
      path: '/about/',
      page: 'about',
      title: 'About OneSash — Founded by Sharvesh CM & Sarveshvaran A',
      description:
        'Meet OneSash founders Sharvesh CM and Sarveshvaran A. Learn what OneSash builds, our engineering principles and how software projects run from idea to launch.',
      keywords:
        'Sharvesh CM, Sarveshvaran A, C M Sharvesh, Sarvesh Arun, OneSash Founder, About OneSash, software engineering founders, technology company India',
      index: true,
      changefreq: 'monthly',
      priority: 0.9,
      crumbs: [HOME, { name: 'About', path: '/about/' }],
      pageType: 'AboutPage',
    }),
    r({
      path: '/services/',
      page: 'services',
      title: 'Services — Web, Mobile & Custom Software | OneSash',
      description:
        'Web development, mobile apps, UI/UX design, custom software, cloud delivery and digital identity: what each OneSash service includes and who it suits.',
      keywords:
        'web development services, mobile app development, UI/UX design, custom software development, cloud DevOps, digital identity, OneSash services',
      index: true,
      changefreq: 'monthly',
      priority: 0.9,
      crumbs: [HOME, { name: 'Services', path: '/services/' }],
      extraNodes: [serviceList()],
    }),
    r({
      path: '/projects/',
      page: 'projects',
      title: 'Projects & Case Studies — CRM, ERP & Web | OneSash',
      description:
        'Selected OneSash projects and live sites: LAW CRM, Raaga Boutique, Melanist, PULP, Sash Temple, Financial ERP and CMS websites built by our team.',
      keywords:
        'OneSash projects, software case studies, legal CRM software, financial ERP, portfolio websites, brand websites, OneSash portfolio',
      index: !allPlaceholderProjects,
      noindexReason: allPlaceholderProjects ? 'all projects are placeholders' : undefined,
      changefreq: 'monthly',
      priority: 0.8,
      crumbs: [HOME, { name: 'Projects', path: '/projects/' }],
      pageType: 'CollectionPage',
      extraNodes: [projectList()],
    }),
    r({
      path: '/contact/',
      page: 'contact',
      title: 'Contact OneSash — Start a Software or Web Project',
      description:
        'Tell OneSash founders Sharvesh CM and Sarveshvaran A what you want to build. Send a project enquiry via WhatsApp or email and get a written scope.',
      keywords:
        'contact OneSash, hire software developers, start a web project, talk to Sharvesh CM, talk to Sarveshvaran A, OneSash project enquiry',
      index: true,
      changefreq: 'yearly',
      priority: 0.8,
      crumbs: [HOME, { name: 'Contact', path: '/contact/' }],
      pageType: 'ContactPage',
    }),
    r({
      path: '/faq/',
      page: 'faq',
      title: 'FAQ — Working With OneSash & Our Founders',
      description:
        'Answers about OneSash, founders Sharvesh CM and Sarveshvaran A, services offered, how software projects run, technologies used and post-launch support.',
      keywords:
        'OneSash FAQ, who founded OneSash, Sharvesh CM, Sarveshvaran A, how OneSash works, custom software questions',
      index: true,
      changefreq: 'monthly',
      priority: 0.7,
      crumbs: [HOME, { name: 'FAQ', path: '/faq/' }],
      pageType: 'FAQPage',
      extraNodes: [],
    }),
    r({
      path: '/blog/',
      page: 'blog',
      title: 'Insights on Web & Software Development | OneSash',
      description:
        'Practical guides from OneSash founders Sharvesh CM and Sarveshvaran A on planning websites, web applications, mobile apps and custom business software.',
      keywords:
        'software development insights, web development guides, website vs web application, custom software development guide, OneSash blog',
      index: publishedCount > 0,
      noindexReason: publishedCount === 0 ? 'no published posts yet' : undefined,
      changefreq: 'weekly',
      priority: 0.7,
      crumbs: [HOME, { name: 'Insights', path: '/blog/' }],
      pageType: 'CollectionPage',
    }),
    r({
      path: '/privacy/',
      page: 'privacy',
      title: 'Privacy Notice | OneSash',
      description:
        'How the OneSash website handles your information: the enquiry form stores nothing on a server, analytics runs only with consent, and what stays in your browser.',
      index: true,
      changefreq: 'yearly',
      priority: 0.3,
      crumbs: [HOME, { name: 'Privacy', path: '/privacy/' }],
    }),
    ...visiblePosts.map((p) =>
      r({
        path: `/blog/${p.slug}/`,
        page: 'post',
        post: p,
        title: p.seoTitle ?? `${p.title} | OneSash`,
        description: p.description,
        keywords: `${p.category}, ${p.author}, OneSash, software development guide`,
        index: p.status === 'published',
        noindexReason: p.status !== 'published' ? 'draft' : undefined,
        changefreq: 'yearly',
        priority: 0.6,
        lastmod: p.dateModified || p.datePublished || undefined,
        ogType: 'article',
        crumbs: [HOME, { name: 'Insights', path: '/blog/' }, { name: p.title, path: `/blog/${p.slug}/` }],
        extraNodes: [blogPosting(p)],
      }),
    ),
  ]

  // FAQPage: attach the questions to the page node itself.
  const faq = list.find((x) => x.page === 'faq')!
  const baseFaqSchema = faq.schema
  faq.schema = () => {
    const g = baseFaqSchema() as { '@graph': Record<string, unknown>[] }
    const pageNode = g['@graph'].find((n) => n['@type'] === 'FAQPage')
    if (pageNode) pageNode.mainEntity = faqEntities(faqs)
    return g
  }

  return list
}

export const notFoundRoute: Route = {
  path: '/404.html',
  page: 'notfound',
  title: 'Page not found | OneSash',
  description: 'The page you were looking for does not exist. Explore OneSash services, projects or get in touch.',
  index: false,
  noindexReason: 'error page',
  schema: () => ({}),
}

export const normalisePath = (p: string) => {
  const clean = p.split(/[?#]/)[0].toLowerCase()
  return clean.endsWith('/') ? clean : `${clean}/`
}

export function matchRoute(pathname: string, routes = getRoutes({ includeDrafts: import.meta.env.DEV })): Route {
  const p = normalisePath(pathname)
  return routes.find((r) => r.path === p) ?? notFoundRoute
}

/** service slugs → used for internal links */
export const serviceAnchors = services.items.map((s) => ({ label: s.title, href: `/services/#${s.slug}` }))
