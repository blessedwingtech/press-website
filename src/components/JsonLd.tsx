import React from 'react';

interface NewsArticleJsonLdProps {
  url: string;
  title: string;
  description: string;
  images: string[];
  datePublished: string;
  dateModified?: string;
  authorName: string;
  authorUrl?: string;
  publisherName?: string;
  publisherLogo?: string;
  sectionName?: string;
  isVip?: boolean;
}

export function NewsArticleJsonLd({
  url,
  title,
  description,
  images,
  datePublished,
  dateModified,
  authorName,
  authorUrl,
  publisherName = 'PressTonik',
  publisherLogo = 'https://press.bittonik.com/icon.svg',
  sectionName,
  isVip = false,
}: NewsArticleJsonLdProps) {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    headline: title,
    description: description,
    image: images,
    datePublished: datePublished,
    dateModified: dateModified || datePublished,
    author: {
      '@type': 'Person',
      name: authorName,
      ...(authorUrl ? { url: authorUrl } : {}),
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      '@id': 'https://press.bittonik.com/#organization',
      name: publisherName,
      url: 'https://press.bittonik.com',
      logo: {
        '@type': 'ImageObject',
        url: publisherLogo,
      },
    },
    inLanguage: 'fr-FR',
    isAccessibleForFree: !isVip,
  };

  if (sectionName) {
    schema.articleSection = sectionName;
  }

  // Déclaration explicite du paywall pour Google (évite pénalité cloaking)
  if (isVip) {
    schema.hasPart = {
      '@type': 'WebPageElement',
      isAccessibleForFree: false,
      cssSelector: '#article-paywall',
    };
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebsiteAndOrgJsonLd({ baseUrl = 'https://press.bittonik.com' }: { baseUrl?: string }) {
  const graphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://bittonik.com/fondateur/#person',
        name: 'Louis Bentzky',
        url: 'https://bittonik.com/fondateur/',
        sameAs: ['https://bentz.bittonik.com'],
        jobTitle: 'Fondateur de Blessed Wing Technology & BitTonik',
      },
      {
        '@type': 'Organization',
        '@id': 'https://bittonik.com/#organization',
        name: 'Blessed Wing Technology (BitTonik)',
        alternateName: 'BWT',
        url: 'https://bittonik.com',
        founder: { '@id': 'https://bittonik.com/fondateur/#person' },
        email: 'contact@bittonik.com',
      },
      {
        '@type': 'NewsMediaOrganization',
        '@id': `${baseUrl}/#organization`,
        name: 'PressTonik',
        alternateName: 'PressTonik Ayiti',
        url: baseUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/icon.svg`,
        },
        description:
          "Plateforme indépendante de journalisme, d'enquêtes et de publication directe dédiée à Haïti et à la diaspora.",
        foundingDate: '2024',
        parentOrganization: { '@id': 'https://bittonik.com/#organization' },
        founder: { '@id': 'https://bittonik.com/fondateur/#person' },
        publishingPrinciples: `${baseUrl}/charte`,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'editorial',
          email: 'contact@bittonik.com',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        name: 'PressTonik',
        url: baseUrl,
        inLanguage: 'fr-FR',
        publisher: { '@id': `${baseUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graphSchema) }}
    />
  );
}

interface AuthorProfileJsonLdProps {
  id: string;
  name: string;
  bio?: string | null;
  image?: string | null;
  sameAs?: string[];
  baseUrl?: string;
}

export function AuthorProfileJsonLd({
  id,
  name,
  bio,
  image,
  sameAs = [],
  baseUrl = 'https://press.bittonik.com',
}: AuthorProfileJsonLdProps) {
  const profileUrl = `${baseUrl}/auteurs/${id}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      '@id': `${profileUrl}#person`,
      name,
      url: profileUrl,
      description:
        bio ||
        `Journaliste et rédacteur indépendant publiant sur PressTonik.`,
      ...(image ? { image } : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
      worksFor: { '@id': `${baseUrl}/#organization` },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface FaqItem {
  question: string;
  answer: string;
}

export function FaqJsonLd({ items }: { items: FaqItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
