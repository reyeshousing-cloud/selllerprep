import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { TOOL_MAP, TOOLS } from '../data/tools.js';
import { TOOL_SEO } from '../data/seo.js';
import { getToolPath } from '../utils/router.js';
import Link from './Link.jsx';
import ToolIcon from './ToolIcon.jsx';

export default function ToolSeoContent({ toolId, onNavigate }) {
  const seo = TOOL_SEO[toolId];
  if (!seo) return null;

  const relatedTools = (seo.related || [])
    .map((id) => TOOL_MAP[id])
    .filter(Boolean);

  const otherTools = TOOLS.filter(
    (t) => t.id !== toolId && !(seo.related || []).includes(t.id)
  );

  return (
    <div className="mt-14 pt-12 border-t border-zinc-200 space-y-12">
      {/* Tool overview (moved below the workspace so users reach controls first) */}
      {seo.intro && (
        <section aria-labelledby="about-tool-heading" className="max-w-3xl space-y-2">
          <h2
            id="about-tool-heading"
            className="text-xl font-bold tracking-[-0.02em] text-zinc-950"
          >
            About this tool
          </h2>
          <p className="text-[14.5px] text-zinc-600 leading-relaxed">
            {seo.intro}
          </p>
        </section>
      )}

      {/* 3-Step How to Use */}
      <section aria-labelledby="how-to-use-heading" className="space-y-5">
        <div className="space-y-1">
          <h2
            id="how-to-use-heading"
            className="text-xl font-bold tracking-[-0.02em] text-zinc-950"
          >
            How to use the {seo.h1}
          </h2>
          <p className="text-[13px] text-zinc-500">
            Three quick steps—no account, no uploads, and instant downloads.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 bg-zinc-200/80 gap-px border border-zinc-200/80 rounded-xl overflow-hidden">
          {seo.steps.map((step, idx) => (
            <li key={step.title} className="bg-white p-5 sm:p-6 space-y-2">
              <span className="text-[11px] font-mono font-semibold text-emerald-700 tabular-nums">
                Step 0{idx + 1}
              </span>
              <h3 className="text-[15px] font-semibold text-zinc-950">
                {step.title}
              </h3>
              <p className="text-[13px] text-zinc-600 leading-relaxed">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Frequently Asked Questions */}
      <section aria-labelledby="faq-heading" className="space-y-4">
        <h2
          id="faq-heading"
          className="text-xl font-bold tracking-[-0.02em] text-zinc-950"
        >
          Frequently asked questions
        </h2>

        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white overflow-hidden">
          {seo.faqs.map((faq, idx) => (
            <details
              key={faq.q}
              open={idx === 0}
              className="group"
            >
              <summary className="list-none flex items-center justify-between gap-4 px-5 py-4 cursor-pointer select-none hover:bg-zinc-50 transition-colors">
                <span className="text-[14px] font-semibold text-zinc-950">
                  {faq.q}
                </span>
                <ChevronDown
                  className="w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-5 pb-4 text-[13.5px] text-zinc-600 leading-relaxed max-w-3xl">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Related Seller Tools & Full Internal Linking Bar */}
      <section aria-labelledby="related-tools-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="related-tools-heading"
              className="text-xl font-bold tracking-[-0.02em] text-zinc-950"
            >
              Related seller tools
            </h2>
            <p className="text-[13px] text-zinc-500 mt-0.5">
              Keep prepping your catalog with more free, private browser utilities.
            </p>
          </div>
          <Link
            to="/"
            onNavigate={onNavigate}
            className="text-[13px] font-medium text-zinc-600 hover:text-zinc-950 underline-offset-4 hover:underline self-start sm:self-auto"
          >
            View all 9 tools
          </Link>
        </div>

        {/* Top 3 Related Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 bg-zinc-200/80 gap-px border border-zinc-200/80 rounded-xl overflow-hidden">
          {relatedTools.map((tool) => (
            <Link
              key={tool.id}
              to={getToolPath(tool.id)}
              onNavigate={onNavigate}
              className="group bg-white hover:bg-[#FCFCFD] p-5 flex flex-col gap-3 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-9 h-9 rounded-lg bg-gradient-to-br ${
                    tool.theme?.gradient || 'from-emerald-500 to-teal-600'
                  } text-white flex items-center justify-center shadow-xs transition-transform duration-150 group-hover:scale-105`}
                >
                  <ToolIcon name={tool.icon} className="w-4 h-4" />
                </span>
                <ArrowUpRight
                  className="w-4 h-4 text-zinc-300 group-hover:text-zinc-950 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
              <div className="space-y-1">
                <div className={`text-[11px] font-medium ${tool.theme?.text || 'text-zinc-500'}`}>
                  {tool.categoryLabel} · <span className="font-mono text-zinc-500">{tool.output}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-zinc-950 leading-snug">
                  {tool.title}
                </h3>
                <p className="text-[12.5px] text-zinc-600 leading-relaxed">
                  {tool.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Complete crawlable link bar to all remaining tools */}
        <nav
          aria-label="All SellerPrep tools"
          className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px]"
        >
          <span className="font-semibold text-zinc-500">More free tools:</span>
          {otherTools.map((tool) => (
            <Link
              key={tool.id}
              to={getToolPath(tool.id)}
              onNavigate={onNavigate}
              className="text-zinc-700 hover:text-zinc-950 underline-offset-4 hover:underline transition-colors"
            >
              {tool.title}
            </Link>
          ))}
        </nav>
      </section>
    </div>
  );
}
