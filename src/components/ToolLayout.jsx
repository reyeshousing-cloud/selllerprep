import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { TOOL_MAP, TOOLS } from '../data/tools.js';
import { TOOL_SEO } from '../data/seo.js';
import { getToolPath } from '../utils/router.js';
import Link from './Link.jsx';
import ToolIcon from './ToolIcon.jsx';
import ToolSeoContent from './ToolSeoContent.jsx';

export default function ToolLayout({ toolId, onNavigate, children }) {
  const tool = TOOL_MAP[toolId];
  const seo = TOOL_SEO[toolId];
  const gradient = tool?.theme?.gradient || 'from-emerald-500 to-teal-600';
  const activeBorder = tool?.theme?.border || 'border-zinc-950';
  const activeText = tool?.theme?.text || 'text-emerald-600';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
      {/* Breadcrumb & unboxed privacy guarantee */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <Link
          to="/"
          onNavigate={onNavigate}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-600 hover:text-zinc-950 transition-colors self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to All Tools</span>
        </Link>

        <div className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500 self-start sm:self-auto">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>Files processed locally in your browser — nothing is uploaded to any server</span>
        </div>
      </div>

      {/* Minimal underline quick-jump links across all 9 tool pages */}
      <div className="overflow-x-auto no-scrollbar border-b border-zinc-200 -mx-4 px-4 sm:mx-0 sm:px-0">
        <nav
          aria-label="Quick jump between tools"
          className="inline-flex items-center gap-5 min-w-max -mb-px"
        >
          {TOOLS.map((t) => {
            const active = t.id === toolId;
            return (
              <Link
                key={t.id}
                to={getToolPath(t.id)}
                onNavigate={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 pb-2.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? `text-zinc-950 ${activeBorder} font-semibold`
                    : 'text-zinc-500 border-transparent hover:text-zinc-900'
                }`}
              >
                <ToolIcon
                  name={t.icon}
                  className={`w-3.5 h-3.5 ${active ? activeText : 'text-zinc-400'}`}
                />
                <span>{t.shortTitle}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Compact lively color-contrasted tool title banner */}
      {tool && (
        <div
          className={`relative overflow-hidden rounded-xl bg-gradient-to-r ${gradient} text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm`}
        >
          <div className="pointer-events-none absolute -right-10 -top-12 w-44 h-44 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-lg bg-white/20 border border-white/25 backdrop-blur-xs flex items-center justify-center shrink-0">
              <ToolIcon name={tool.icon} className="w-5 h-5 text-white" />
            </span>
            <h1 className="text-lg sm:text-2xl font-bold tracking-[-0.025em] text-white truncate">
              {seo?.h1 || tool.title}
            </h1>
          </div>

          <div className="relative flex items-center gap-2 text-[12px] font-medium text-white/90 whitespace-nowrap shrink-0">
            <span>{tool.categoryLabel}</span>
            <span aria-hidden="true" className="text-white/50">·</span>
            <span className="font-mono font-semibold text-white">{tool.output}</span>
          </div>
        </div>
      )}

      {/* Tool workspace */}
      <div>{children}</div>

      {/* SEO guide, FAQ & related tools internal linking */}
      <ToolSeoContent toolId={toolId} onNavigate={onNavigate} />
    </div>
  );
}
