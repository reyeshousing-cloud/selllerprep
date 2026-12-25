import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../data/tools.js';
import { getCategoryPath, getToolPath } from '../utils/router.js';
import Link from './Link.jsx';
import ToolPreview from './ToolPreview.jsx';

export default function Dashboard({ activeCategory, onNavigate }) {
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);

  useEffect(() => {
    function handleKey(e) {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCat = activeCategory === 'all' || tool.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q) ||
        tool.output.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query]);

  return (
    <div className="relative">
      {/* Crisp architectural grid backdrop behind hero */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[360px] hero-grid-bg" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-14 space-y-12">
        {/* Hero section */}
        <section className="max-w-3xl space-y-5">
          <p className="text-[13px] font-medium text-zinc-500 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>9 free browser tools</span>
            <span aria-hidden="true" className="text-zinc-300">·</span>
            <span>Online &amp; WhatsApp sellers</span>
            <span aria-hidden="true" className="text-zinc-300">·</span>
            <span className="text-emerald-700 font-semibold">100% private</span>
          </p>

          <h1 className="text-4xl sm:text-[50px] font-bold tracking-[-0.04em] text-zinc-950 leading-[1.08] [text-wrap:balance]">
            9 Free, Private Browser Tools for E-Commerce &amp; WhatsApp Sellers
          </h1>

          <p className="text-base sm:text-[17px] text-zinc-600 leading-relaxed max-w-xl">
            Resize product photos, clean CSV feeds, update prices, stamp badges, and print thermal labels or PDF receipts directly in your browser. Nothing is ever uploaded.
          </p>
        </section>

        {/* Minimal underline filter bar using real category routes + search */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-0">
          <nav
            aria-label="Filter tools by category"
            className="flex items-center gap-6 overflow-x-auto no-scrollbar -mb-px"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <Link
                  key={cat.id}
                  to={getCategoryPath(cat.id)}
                  onNavigate={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={`pb-3 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-zinc-950 border-zinc-950 font-semibold'
                      : 'text-zinc-500 border-transparent hover:text-zinc-900'
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </nav>

          <div className="relative w-full sm:w-64 pb-2.5">
            <Search
              className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-[13px] pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tools..."
              aria-label="Search tools"
              className="w-full pl-8 pr-11 py-1.5 rounded-lg bg-white border border-zinc-200 text-[13px] text-zinc-950 placeholder:text-zinc-400 hover:border-zinc-300 focus:border-zinc-950 focus:outline-none transition-colors"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-[11px] p-0.5 text-zinc-400 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-2.5 top-[10px] px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 border border-zinc-200 rounded bg-zinc-50 pointer-events-none">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Seamless hairline 3x3 workbench grid with real /tools/:id anchor links */}
        {filteredTools.length === 0 ? (
          <div className="border border-zinc-200 rounded-2xl bg-white p-14 text-center space-y-3">
            <p className="text-[15px] font-semibold text-zinc-950">No tools match "{query}"</p>
            <p className="text-sm text-zinc-500">Try a different keyword or clear your filter.</p>
            <Link
              to="/"
              onNavigate={onNavigate}
              onClick={() => setQuery('')}
              className="inline-flex items-center px-4 py-2 rounded-lg bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors"
            >
              Show all 9 tools
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 bg-zinc-200/90 gap-px border border-zinc-200/90 rounded-2xl overflow-hidden">
            {filteredTools.map((tool) => (
              <Link
                key={tool.id}
                to={getToolPath(tool.id)}
                onNavigate={onNavigate}
                className="group flex flex-col text-left bg-white hover:bg-[#FCFCFD] p-5 sm:p-6 transition-colors duration-150"
              >
                <ToolPreview toolId={tool.id} />

                <div className="mt-5 flex items-center justify-between gap-2 text-[11px] font-medium">
                  <div className="flex items-center gap-1.5 text-zinc-500 truncate">
                    <span>{tool.categoryLabel}</span>
                    <span aria-hidden="true" className="text-zinc-300">·</span>
                    <span className="font-mono text-zinc-600">{tool.output}</span>
                  </div>
                  {tool.badge && (
                    <span
                      className={`whitespace-nowrap shrink-0 ${
                        tool.badgeTone === 'emerald'
                          ? 'text-emerald-700 font-semibold'
                          : 'text-zinc-400'
                      }`}
                    >
                      {tool.badge}
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-start justify-between gap-3">
                  <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-zinc-950 leading-snug">
                    {tool.title}
                  </h2>
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-300 group-hover:text-zinc-950 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-1.5 text-[13px] text-zinc-600 leading-relaxed">
                  {tool.description}
                </p>
              </Link>
            ))}
          </div>
        )}

        {/* Quiet 3-column principles strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-6 text-[13px]">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-zinc-950">Local memory only</h3>
            <p className="text-zinc-500 leading-relaxed">
              Every image, spreadsheet, and address stays inside your browser tab. Zero backend servers.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-zinc-950">No signup, no watermarks</h3>
            <p className="text-zinc-500 leading-relaxed">
              Export print-ready PDFs, ZIP bundles, WebP assets, and cleaned CSV feeds straight away.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-zinc-950">Exact seller specs</h3>
            <p className="text-zinc-500 leading-relaxed">
              Pre-sized for WhatsApp Status, Shopify, WooCommerce, 4×6 thermal printers, and A4 sheets.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
