import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES, TOOL_MAP } from '../data/tools.js';

export function getCategoryPath(categoryId) {
  if (!categoryId || categoryId === 'all') return '/';
  return `/category/${categoryId}`;
}

export function getToolPath(toolId) {
  return `/tools/${toolId}`;
}

export function parseLocation(pathname = window.location.pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return { view: 'dashboard', category: 'all', toolId: null };
  }

  const catMatch = clean.match(/^\/category\/([a-z0-9-]+)$/i);
  if (catMatch) {
    const id = catMatch[1].toLowerCase();
    const exists = CATEGORIES.some((c) => c.id === id);
    if (exists) {
      return { view: 'dashboard', category: id, toolId: null };
    }
    return { view: 'not-found', category: 'all', toolId: null };
  }

  const toolMatch = clean.match(/^\/tools\/([a-z0-9-]+)$/i);
  if (toolMatch) {
    const id = toolMatch[1].toLowerCase();
    if (TOOL_MAP[id]) {
      return { view: 'tool', category: TOOL_MAP[id].category, toolId: id };
    }
    return { view: 'not-found', category: 'all', toolId: null };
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
