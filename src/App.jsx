import { useEffect } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { CATEGORIES, TOOL_MAP } from './data/tools.js';
import { useRouter } from './utils/router.js';
import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import ToolLayout from './components/ToolLayout.jsx';
import Link from './components/Link.jsx';

import WhatsAppCardTool from './components/tools/WhatsAppCardTool.jsx';
import CsvCleanerTool from './components/tools/CsvCleanerTool.jsx';
import BulkPriceUpdaterTool from './components/tools/BulkPriceUpdaterTool.jsx';
import BadgeStamperTool from './components/tools/BadgeStamperTool.jsx';
import SquarePadderTool from './components/tools/SquarePadderTool.jsx';
import WebpCompressorTool from './components/tools/WebpCompressorTool.jsx';
import ShippingLabelTool from './components/tools/ShippingLabelTool.jsx';
import BarcodeSheetTool from './components/tools/BarcodeSheetTool.jsx';
import InvoiceReceiptTool from './components/tools/InvoiceReceiptTool.jsx';

function renderActiveTool(toolId) {
  switch (toolId) {
    case 'whatsapp-card':
      return <WhatsAppCardTool />;
    case 'csv-cleaner':
      return <CsvCleanerTool />;
    case 'price-updater':
      return <BulkPriceUpdaterTool />;
    case 'badge-stamper':
      return <BadgeStamperTool />;
    case 'square-padder':
      return <SquarePadderTool />;
    case 'webp-compressor':
      return <WebpCompressorTool />;
    case 'shipping-label':
      return <ShippingLabelTool />;
    case 'barcode-sheet':
      return <BarcodeSheetTool />;
    case 'invoice-receipt':
      return <InvoiceReceiptTool />;
    default:
      return null;
  }
}

export default function App() {
  const { pathname, route, navigate } = useRouter();

  // Scroll to top and sync document title / meta description per page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    let title = 'SellerPrep — 9 Free Browser Tools for Online & WhatsApp Sellers';
    let description =
      '9 Free Browser Tools for Online & WhatsApp Sellers — 100% Private client-side e-commerce prep kit.';

    if (route.view === 'tool' && route.toolId && TOOL_MAP[route.toolId]) {
      const tool = TOOL_MAP[route.toolId];
      title = `${tool.title} — SellerPrep`;
      description = `${tool.description} Free, private, 100% client-side.`;
    } else if (route.view === 'dashboard' && route.category !== 'all') {
      const cat = CATEGORIES.find((c) => c.id === route.category);
      if (cat) {
        title = `${cat.label} Tools — SellerPrep`;
      }
    } else if (route.view === 'not-found') {
      title = 'Page Not Found — SellerPrep';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
  }, [pathname, route.view, route.toolId, route.category]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#09090B]">
      <Navbar
        activeToolId={route.toolId}
        activeCategory={route.category}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {route.view === 'tool' && route.toolId ? (
          <ToolLayout toolId={route.toolId} onNavigate={navigate}>
            {renderActiveTool(route.toolId)}
          </ToolLayout>
        ) : route.view === 'not-found' ? (
          <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
            <p className="text-xs font-mono text-zinc-500">404</p>
            <h1 className="text-3xl font-bold tracking-[-0.03em] text-zinc-950">
              Page not found
            </h1>
            <p className="text-sm text-zinc-600">
              We couldn't find <span className="font-mono text-zinc-900">{pathname}</span>. Choose one of the 9 seller tools from the dashboard.
            </p>
            <Link
              to="/"
              onNavigate={navigate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to All Tools</span>
            </Link>
          </div>
        ) : (
          <Dashboard activeCategory={route.category} onNavigate={navigate} />
        )}
      </main>

      <footer className="border-t border-zinc-200/80 bg-white mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-zinc-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>
              <strong className="text-zinc-900 font-semibold">SellerPrep</strong> · 100% client-side. No uploads, no accounts.
            </span>
          </div>
          <span>9 free browser tools for online &amp; WhatsApp sellers</span>
        </div>
      </footer>
    </div>
  );
}
