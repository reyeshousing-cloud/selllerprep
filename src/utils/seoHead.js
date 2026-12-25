import { CATEGORIES, TOOLS } from '../data/tools.js';
import { HOME_SEO, TOOL_SEO } from '../data/seo.js';
import { getToolPath } from './router.js';

function setMetaTag(attrName, attrValue, content) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setJsonLd(payload) {
  const id = 'sellerprep-jsonld';
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function applySeoHead(route) {
  const origin = window.location.origin;
  const canonicalUrl = `${origin}${route.canonicalPath || window.location.pathname}`;

  if (route.view === 'tool' && route.toolId && TOOL_SEO[route.toolId]) {
    const seo = TOOL_SEO[route.toolId];

    document.title = seo.title;
    setMetaTag('name', 'description', seo.description);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', 'SellerPrep');
    setMetaTag('property', 'og:title', seo.title);
    setMetaTag('property', 'og:description', seo.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', seo.title);
    setMetaTag('name', 'twitter:description', seo.description);
    setCanonical(canonicalUrl);

    setJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: seo.h1,
          url: canonicalUrl,
          description: seo.description,
          applicationCategory: seo.applicationCategory || 'BusinessApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires a modern web browser with JavaScript enabled',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          publisher: {
            '@type': 'Organization',
            name: 'SellerPrep',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: seo.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    });
    return;
  }

  if (route.view === 'dashboard' && route.category !== 'all') {
    const cat = CATEGORIES.find((c) => c.id === route.category);
    const title = cat ? `${cat.label} Tools — SellerPrep` : HOME_SEO.title;
    const desc = cat
      ? `Free browser-based ${cat.label.toLowerCase()} utilities for online and WhatsApp sellers. 100% private, zero uploads, no login required.`
      : HOME_SEO.description;

    document.title = title;
    setMetaTag('name', 'description', desc);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', desc);
    setCanonical(canonicalUrl);

    setJsonLd({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description: desc,
      url: canonicalUrl,
    });
    return;
  }

  if (route.view === 'not-found') {
    const title = 'Page Not Found — SellerPrep';
    document.title = title;
    setMetaTag('name', 'description', HOME_SEO.description);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', HOME_SEO.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setCanonical(canonicalUrl);
    return;
  }

  // Homepage
  document.title = HOME_SEO.title;
  setMetaTag('name', 'description', HOME_SEO.description);
  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:site_name', 'SellerPrep');
  setMetaTag('property', 'og:title', HOME_SEO.title);
  setMetaTag('property', 'og:description', HOME_SEO.description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', HOME_SEO.title);
  setMetaTag('name', 'twitter:description', HOME_SEO.description);
  setCanonical(canonicalUrl);

  setJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'SellerPrep',
        url: canonicalUrl,
        description: HOME_SEO.description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'ItemList',
        name: 'SellerPrep Free E-Commerce & WhatsApp Seller Tools',
        itemListElement: TOOLS.map((tool, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tool.title,
          url: `${origin}${getToolPath(tool.id)}`,
        })),
      },
    ],
  });
}
