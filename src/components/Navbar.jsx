import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../data/tools.js';
import { getCategoryPath, getToolPath } from '../utils/router.js';
import Link from './Link.jsx';
import ToolIcon from './ToolIcon.jsx';

export default function Navbar({
  activeToolId,
  activeCategory,
  onNavigate,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Minimal geometric monogram + wordmark linking to / */}
        <Link
          to="/"
          onNavigate={onNavigate}
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="SellerPrep home"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-zinc-950 shrink-0"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" />
            <path
              d="M7.5 12.5L10.5 15.5L16.5 8.5"
              stroke="#10B981"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[15px] font-bold tracking-[-0.03em] text-zinc-950">
            SellerPrep
          </span>
        </Link>

        {/* Zone 2: Real clean-URL navigation links */}
        <nav
          aria-label="Tool categories"
          className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-600"
        >
          {CATEGORIES.map((cat) => {
            const isActive = !activeToolId && activeCategory === cat.id;
            return (
              <Link
                key={cat.id}
                to={getCategoryPath(cat.id)}
                onNavigate={onNavigate}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                  isActive ? 'text-zinc-950 font-semibold' : 'hover:text-zinc-950'
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Quick tool switcher dropdown with real links */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Switch tool</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white border border-zinc-200 rounded-xl shadow-lg p-1.5 z-50"
            >
              <Link
                to="/"
                onNavigate={onNavigate}
                onClick={() => setMenuOpen(false)}
                role="menuitem"
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  !activeToolId
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <LayoutGrid className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
                <span>All 9 tools</span>
              </Link>

              <div className="my-1 border-t border-zinc-100" />

              <div className="max-h-[65vh] overflow-y-auto space-y-0.5">
                {TOOLS.map((tool) => {
                  const selected = activeToolId === tool.id;
                  return (
                    <Link
                      key={tool.id}
                      to={getToolPath(tool.id)}
                      onNavigate={onNavigate}
                      onClick={() => setMenuOpen(false)}
                      role="menuitem"
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        selected
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'text-zinc-700 hover:bg-zinc-50'
                      }`}
                    >
                      <ToolIcon
                        name={tool.icon}
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-emerald-600' : 'text-zinc-400'
                        }`}
                      />
                      <span className="text-[13px] font-medium truncate flex-1">
                        {tool.shortTitle}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                        {tool.output}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
