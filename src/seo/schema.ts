/**
 * JSON-LD builders. Only schema.org types that describe what is actually on
 * the page; only facts that are confirmed (see `verified` flags in
 * siteContent.ts). No ratings, reviews or invented attributes.
 */
import { contact, founders, projects, services } from '../data/siteContent'
import type { Faq } from '../data/faq'
import type { Post } from '../data/blog'
import { SITE_URL, absoluteUrl, site } from './site'

type Json = Record<string, unknown>

export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

export function founderEntities(): Json[] {
  return founders.people.map((p) => ({
    '@type': 'Person',
    '@id': `${SITE_URL}/about/#${p.id}`,
    name: p.name,
    ...(p.alternateNames?.length ? { alternateName: p.alternateNames } : {}),
    jobTitle: p.role,
    description: p.bio,
    url: `${SITE_URL}/about/#${p.id}`,
    worksFor: { '@id': ORG_ID },
    founderOf: { '@id': ORG_ID },
    knowsAbout: services.items.map((s) => s.title),
    ...(p.linkedin ? { sameAs: [p.linkedin] } : {}),
  }))
}

export function organization(): Json {
  const sameAs = [
    ...contact.socials.filter((s) => s.verified && /^https?:/.test(s.href)).map((s) => s.href),
    ...founders.people.filter((p) => p.linkedin).map((p) => p.linkedin),
  ]
  const points: Json[] = []
  const phones = contact.phones.filter((p) => p.verified)
  if (contact.email.verified || phones.length) {
    ;(phones.length ? phones : [null]).forEach((p, i) =>
      points.push({
        '@type': 'ContactPoint',
        contactType: 'sales',
        ...(contact.email.verified && i === 0 ? { email: contact.email.value } : {}),
        ...(p ? { telephone: p.value } : {}),
        areaServed: 'IN',
        availableLanguage: ['English'],
      }),
    )
  }
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    ...(site.legalName ? { legalName: site.legalName } : {}),
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: absoluteUrl(site.logoSquare), width: 512, height: 512 },
    image: absoluteUrl(site.ogImage),
    description: site.description,
    slogan: site.tagline,
    areaServed: { '@type': 'Country', name: 'India' },
    knowsAbout: services.items.map((s) => s.title),
    founder: founders.people.map((p) => ({
      '@type': 'Person',
      '@id': `${SITE_URL}/about/#${p.id}`,
      name: p.name,
      ...(p.alternateNames?.length ? { alternateName: p.alternateNames } : {}),
      jobTitle: p.role,
      ...(p.linkedin ? { sameAs: [p.linkedin] } : {}),
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'OneSash Web, Mobile & Custom Software Services',
      itemListElement: services.items.map((s) => ({
        '@type': 'Offer',
        url: `${SITE_URL}/contact/#enquiry-${s.slug}`,
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        itemOffered: {
          '@type': 'Service',
          '@id': `${absoluteUrl('/services/')}#${s.slug}`,
          name: s.title,
          description: s.summary,
        },
      })),
    },
    potentialAction: {
      '@type': 'CommunicateAction',
      name: 'Start a Project Enquiry with OneSash',
      target: `${SITE_URL}/contact/#enquiry`,
    },
    ...(sameAs.length ? { sameAs } : {}),
    ...(points.length ? { contactPoint: points } : {}),
  }
}

export function website(): Json {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: site.name,
    description: site.description,
    inLanguage: site.language,
    publisher: { '@id': ORG_ID },
  }
}

export type Crumb = { name: string; path: string }

export function breadcrumbs(list: Crumb[]): Json {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(list[list.length - 1].path)}#breadcrumb`,
    itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  }
}

export function webPage(o: { path: string; title: string; description: string; type?: string; crumbs?: boolean; extra?: Json }): Json {
  const url = absoluteUrl(o.path)
  return {
    '@type': o.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: o.title,
    description: o.description,
    inLanguage: site.language,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(site.ogImage) },
    ...(o.crumbs ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    ...(o.extra ?? {}),
  }
}

export function serviceList(): Json {
  return {
    '@type': 'ItemList',
    '@id': `${absoluteUrl('/services/')}#services`,
    name: 'OneSash services',
    itemListElement: services.items.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Service',
        '@id': `${absoluteUrl('/services/')}#${s.slug}`,
        name: s.title,
        serviceType: s.title,
        description: s.summary,
        url: `${absoluteUrl('/services/')}#${s.slug}`,
        provider: { '@id': ORG_ID },
        areaServed: { '@type': 'Country', name: 'India' },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/contact/#enquiry-${s.slug}`,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
      },
    })),
  }
}

export function projectList(): Json {
  return {
    '@type': 'ItemList',
    '@id': `${absoluteUrl('/projects/')}#projects`,
    name: 'OneSash projects and case studies',
    itemListElement: projects.items.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        '@id': `${absoluteUrl('/projects/')}#${p.slug}`,
        name: p.name,
        description: p.description,
        url: p.href || `${absoluteUrl('/projects/')}#${p.slug}`,
        ...(p.shots ? { image: absoluteUrl(p.shots.desktop[0]) } : {}),
        creator: { '@id': ORG_ID },
      },
    })),
  }
}

export function faqEntities(list: Faq[]): Json[] {
  return list.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  }))
}

export function blogPosting(p: Post): Json {
  const url = absoluteUrl(`/blog/${p.slug}/`)
  const founder = founders.people.find((f) => f.name === p.author)
  const isPerson = p.author && p.author !== site.name
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: p.title,
    description: p.description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    image: absoluteUrl(site.ogImage),
    articleSection: p.category,
    inLanguage: site.language,
    ...(p.datePublished ? { datePublished: p.datePublished } : {}),
    ...(p.dateModified || p.datePublished ? { dateModified: p.dateModified || p.datePublished } : {}),
    author: founder
      ? {
          '@type': 'Person',
          '@id': `${SITE_URL}/about/#${founder.id}`,
          name: founder.name,
          ...(founder.alternateNames?.length ? { alternateName: founder.alternateNames } : {}),
          jobTitle: founder.role,
          ...(founder.linkedin ? { sameAs: [founder.linkedin] } : {}),
        }
      : isPerson
        ? { '@type': 'Person', name: p.author }
        : { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  }
}

export function graph(nodes: Json[]): Json {
  return { '@context': 'https://schema.org', '@graph': nodes }
}
