// Strukturovaná data (JSON-LD) podle skutečného obsahu webu. Nic nevymýšlet:
// žádná hodnocení, certifikace ani čísla, která nejsou na webu.
import type { Dictionary } from '../i18n/types';
import { localeInfo, type Locale } from '../i18n/locales';
import { company } from '../data/company';

export function organizationLd(t: Dictionary, locale: Locale, homeUrl: string, assetUrl: (p: string) => string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'GeneralContractor',
    '@id': `${homeUrl}#organization`,
    name: company.name,
    legalName: company.legalName,
    url: homeUrl,
    logo: assetUrl('assets/mark.svg'),
    image: assetUrl('assets/intersport-teplice.webp'),
    description: t.description,
    telephone: company.phone,
    email: company.email,
    foundingDate: String(company.founded),
    vatID: company.vatId,
    identifier: { '@type': 'PropertyValue', propertyID: 'IČO', value: company.companyId },
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address.street,
      addressLocality: company.address.locality,
      postalCode: company.address.postalCode,
      addressCountry: 'CZ',
    },
    areaServed: { '@type': 'Country', name: 'Czechia' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      name: company.contactPerson.name,
      telephone: company.contactPerson.phone,
      email: company.contactPerson.email,
    },
    sameAs: company.social.map((s) => s.url),
    makesOffer: t.services.map((name) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name, areaServed: { '@type': 'Country', name: 'Czechia' } },
    })),
    knowsLanguage: localeInfo[locale].hreflang,
  };
}

/** rootUrl = kořen webu (stabilní identita napříč jazyky), pageUrl = úvodní stránka v daném jazyce. */
export function websiteLd(rootUrl: string, pageUrl: string, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${rootUrl}#website`,
    url: pageUrl,
    name: company.name,
    inLanguage: localeInfo[locale].hreflang,
    publisher: { '@id': `${rootUrl}#organization` },
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}

export function serviceLd(name: string, description: string | undefined, url: string, homeUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    ...(description ? { description } : {}),
    url,
    provider: { '@type': 'GeneralContractor', '@id': `${homeUrl}#organization`, name: company.name, url: homeUrl },
    areaServed: { '@type': 'Country', name: 'Czechia' },
  };
}

export function faqLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
  };
}
