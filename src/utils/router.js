import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES, TOOL_MAP } from '../data/tools.js';

export const TOOL_SLUGS = {
  'whatsapp-card': 'whatsappcard',
  'csv-cleaner': 'csvcleaner',
  'price-updater': 'priceupdater',
  'badge-stamper': 'badgestamper',
  'square-padder': 'squarepadder',
  'webp-compressor': 'webpcompressor',
  'shipping-label': 'shippinglabel',
  'barcode-sheet': 'barcodesheet',
  'invoice-receipt': 'invoicereceipt',
};

const SLUG_TO_TOOL_ID = Object.fromEntries(
  Object.entries(TOOL_SLUGS).map(([id, slug]) => [slug, id])
);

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
    return { view: 'dashboard', category: 'all', toolId: null };
  }

  const singleMatch = clean.match(/^\/([a-z0-9-]+)$/i);
  if (singleMatch) {
    const slug = singleMatch[1].toLowerCase();

    // Check category routes: /images, /csv, /pdf
    const cat = CATEGORIES.find((c) => c.id === slug && c.id !== 'all');
    if (cat) {
      return { view: 'dashboard', category: cat.id, toolId: null };
    }

    // Check direct tool routes: /priceupdater, /csvcleaner, etc.
    const toolId = SLUG_TO_TOOL_ID[slug];
    if (toolId && TOOL_MAP[toolId]) {
      return { view: 'tool', category: TOOL_MAP[toolId].category, toolId };
    }
  }

  return { view: 'not-found', category: 'all', toolId: null };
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
  return { pathname, route, navigate };
}
