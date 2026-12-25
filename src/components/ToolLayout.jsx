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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb & unboxed privacy guarantee */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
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
                    ? 'text-zinc-950 border-zinc-950 font-semibold'
                    : 'text-zinc-500 border-transparent hover:text-zinc-900'
                }`}
              >
                <ToolIcon
                  name={t.icon}
                  className={`w-3.5 h-3.5 ${active ? 'text-emerald-600' : 'text-zinc-400'}`}
                />
                <span>{t.shortTitle}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Tool heading & natural SEO intro */}
      {tool && (
        <div className="flex flex-col gap-2 pt-1 max-w-3xl">
          <div className="text-[12px] font-medium text-zinc-500">
            <span>{tool.categoryLabel}</span>
            <span className="mx-1.5 text-zinc-300" aria-hidden="true">·</span>
            <span className="font-mono text-zinc-700">{tool.output}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-950">
            {seo?.h1 || tool.title}
          </h1>
          <p className="text-[14.5px] text-zinc-600 leading-relaxed">
            {seo?.intro || tool.description}
          </p>
        </div>
      )}

      {/* Tool workspace */}
      <div>{children}</div>

      {/* SEO guide, FAQ & related tools internal linking */}
      <ToolSeoContent toolId={toolId} onNavigate={onNavigate} />
    </div>
  );
}
