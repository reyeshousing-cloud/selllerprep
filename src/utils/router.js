import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES, TOOL_MAP } from '../data/tools.js';
import { TOOL_SEO } from '../data/seo.js';

export const TOOL_SLUGS = Object.fromEntries(
  Object.entries(TOOL_SEO).map(([id, meta]) => [id, meta.slug])
);

const SLUG_TO_TOOL_ID = Object.fromEntries(
  Object.entries(TOOL_SLUGS).map(([id, slug]) => [slug, id])
);

// Legacy short slugs redirect seamlessly to the canonical SEO slugs so old bookmarks never 404
const LEGACY_SLUGS = {
  whatsappcard: 'whatsapp-card',
  csvcleaner: 'csv-cleaner',
  priceupdater: 'price-updater',
  badgestamper: 'badge-stamper',
  squarepadder: 'square-padder',
  webpcompressor: 'webp-compressor',
  shippinglabel: 'shipping-label',
  barcodesheet: 'barcode-sheet',
  invoicereceipt: 'invoice-receipt',
};

export function getCategoryPath(categoryId) {
  if (!categoryId || categoryId === 'all') return '/';
  return `/${categoryId}`;
}

export function getToolPath(toolId) {
  const slug = TOOL_SLUGS[toolId] || toolId;
  return `/${slug}`;
}

export function parseLocation(pathname = window.location.pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return { view: 'dashboard', category: 'all', toolId: null, canonicalPath: '/' };
  }

  const singleMatch = clean.match(/^\/([a-z0-9-]+)$/i);
  if (singleMatch) {
    const slug = singleMatch[1].toLowerCase();

    // Category routes: /images, /csv, /pdf
    const cat = CATEGORIES.find((c) => c.id === slug && c.id !== 'all');
    if (cat) {
      return {
        view: 'dashboard',
        category: cat.id,
        toolId: null,
        canonicalPath: `/${cat.id}`,
      };
    }

    // Exact canonical SEO tool routes
    const toolId = SLUG_TO_TOOL_ID[slug];
    if (toolId && TOOL_MAP[toolId]) {
      return {
        view: 'tool',
        category: TOOL_MAP[toolId].category,
        toolId,
        canonicalPath: getToolPath(toolId),
      };
    }

    // Seamless fallback for previous short slugs
    const legacyToolId = LEGACY_SLUGS[slug];
    if (legacyToolId && TOOL_MAP[legacyToolId]) {
      return {
        view: 'tool',
        category: TOOL_MAP[legacyToolId].category,
        toolId: legacyToolId,
        canonicalPath: getToolPath(legacyToolId),
        redirectTo: getToolPath(legacyToolId),
      };
    }
  }

  return { view: 'not-found', category: 'all', toolId: null, canonicalPath: clean };
}

export function isModifiedClick(event) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

export function useRouter() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const nextPath = to.startsWith('/') ? to : `/${to}`;
    if (nextPath === window.location.pathname) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (replace) {
      window.history.replaceState({}, '', nextPath);
    } else {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
  }, []);

  const route = parseLocation(pathname);

  // Replace legacy short URLs cleanly with canonical SEO slug in the address bar
  useEffect(() => {
    if (route.redirectTo && route.redirectTo !== pathname) {
      window.history.replaceState({}, '', route.redirectTo);
      setPathname(route.redirectTo);
    }
  }, [route.redirectTo, pathname]);

  return { pathname, route, navigate };
}
