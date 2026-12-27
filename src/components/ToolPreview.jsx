// Lively high-contrast miniature UI previews framed inside each tool's signature color well.
export default function ToolPreview({ toolId }) {
  switch (toolId) {
    case 'whatsapp-card':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/15" />
          <div className="relative w-28 bg-white rounded-lg shadow-lg shadow-emerald-950/25 p-2 space-y-1.5 transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.02]">
            <div className="relative h-14 rounded-md bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
              <div className="w-7 h-7 rounded-md bg-zinc-900" />
              <span className="absolute bottom-1 right-1 bg-emerald-600 text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded-[3px] tabular-nums">
                $48
              </span>
            </div>
            <div className="h-1.5 w-16 rounded-full bg-zinc-900" />
            <div className="h-1 w-20 rounded-full bg-zinc-300" />
            <div className="pt-1 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-[6.5px] font-mono text-zinc-500">WhatsApp</span>
              <span className="text-[6.5px] font-bold text-emerald-700">ORDER</span>
            </div>
          </div>
        </div>
      );

    case 'csv-cleaner':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -bottom-10 -left-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative w-full max-w-[235px] bg-white rounded-lg shadow-lg shadow-blue-950/30 overflow-hidden font-mono text-[8.5px] transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.02]">
            <div className="grid grid-cols-12 px-2.5 py-1.5 bg-blue-50 border-b border-blue-100 text-blue-900 font-semibold">
              <span className="col-span-5">Item</span>
              <span className="col-span-4 text-right">Raw</span>
              <span className="col-span-3 text-right">Clean</span>
            </div>
            <div className="grid grid-cols-12 px-2.5 py-1.5 border-b border-zinc-100 items-center tabular-nums">
              <span className="col-span-5 text-zinc-800 truncate">Tote Bag</span>
              <span className="col-span-4 text-right text-zinc-400 line-through">₦28,500</span>
              <span className="col-span-3 text-right text-emerald-700 font-semibold">28500</span>
            </div>
            <div className="grid grid-cols-12 px-2.5 py-1.5 border-b border-zinc-100 items-center bg-rose-50/70">
              <span className="col-span-8 text-rose-600 line-through truncate">Duplicate SKU-01</span>
              <span className="col-span-4 text-right text-rose-600 text-[7.5px] font-semibold">removed</span>
            </div>
            <div className="grid grid-cols-12 px-2.5 py-1.5 items-center tabular-nums">
              <span className="col-span-5 text-zinc-800 truncate">Sneakers</span>
              <span className="col-span-4 text-right text-zinc-400 line-through">$64.99</span>
              <span className="col-span-3 text-right text-emerald-700 font-semibold">64.99</span>
            </div>
          </div>
        </div>
      );

    case 'price-updater':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -top-10 -left-6 w-28 h-28 rounded-full bg-white/15" />
          <div className="relative w-full max-w-[235px] bg-white rounded-lg shadow-lg shadow-orange-950/25 p-2.5 space-y-2 transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.02]">
            <div className="flex items-center justify-between text-[8px] font-mono pb-1.5 border-b border-amber-100">
              <span className="text-amber-700 font-bold">RULE</span>
              <span className="font-semibold text-zinc-900">+15% · Round .99</span>
            </div>
            {[
              { name: 'Cotton Tee', oldP: '24.00', newP: '27.99' },
              { name: 'Windbreaker', oldP: '68.50', newP: '78.99' },
              { name: 'Court Shoe', oldP: '84.00', newP: '96.99' },
            ].map((r) => (
              <div key={r.name} className="flex items-center justify-between text-[8.5px] font-mono tabular-nums">
                <span className="font-sans text-zinc-700 font-medium truncate">{r.name}</span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="text-zinc-400">{r.oldP}</span>
                  <span className="text-amber-500">→</span>
                  <span className="text-emerald-700 font-bold">{r.newP}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'badge-stamper':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 p-3 flex items-center justify-center gap-2.5 overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-white/15" />
          {[
            { label: 'SOLD OUT', cls: 'bg-zinc-950 text-white top-1.5 right-1.5' },
            { label: '50% OFF', cls: 'bg-rose-600 text-white top-1.5 left-1.5' },
          ].map((b) => (
            <div
              key={b.label}
              className="relative w-24 h-24 rounded-lg bg-white shadow-lg shadow-rose-950/25 flex items-center justify-center overflow-hidden transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03]"
            >
              <div className="w-10 h-12 rounded bg-gradient-to-br from-rose-100 to-zinc-200" />
              <span
                className={`absolute text-[6.5px] font-extrabold tracking-wide px-1.5 py-0.5 rounded-[3px] ${b.cls}`}
              >
                {b.label}
              </span>
            </div>
          ))}
        </div>
      );

    case 'square-padder':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-3 flex items-center justify-center gap-3 overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -top-8 -right-6 w-28 h-28 rounded-full bg-white/15" />
          <div className="relative w-14 h-9 rounded bg-white/25 border border-white/50 flex items-center justify-center text-[7.5px] font-mono font-semibold text-white">
            16:9
          </div>
          <span className="relative text-white/80 text-xs font-mono font-bold">→</span>
          <div className="relative w-22 h-22 bg-white rounded-lg shadow-lg shadow-indigo-950/30 p-2 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03]">
            <div className="w-full h-10 rounded-sm bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center text-[7px] font-mono font-semibold text-white">
              fit
            </div>
            <span className="absolute bottom-1 text-[6.5px] font-mono text-indigo-700 font-semibold tabular-nums">
              1080 × 1080
            </span>
          </div>
        </div>
      );

    case 'webp-compressor':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -bottom-10 -left-6 w-32 h-32 rounded-full bg-white/15" />
          <div className="relative w-full max-w-[235px] bg-white rounded-lg shadow-lg shadow-sky-950/25 p-3 space-y-2.5 transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.02]">
            <div className="space-y-1">
              <div className="flex justify-between text-[8px] font-mono tabular-nums">
                <span className="text-zinc-500">lookbook-01.jpg</span>
                <span className="text-zinc-700 font-medium">2.4 MB</span>
              </div>
              <div className="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full w-full bg-zinc-400 rounded-full" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[8px] font-mono tabular-nums">
                <span className="text-zinc-900 font-bold">lookbook-01.webp</span>
                <span className="text-emerald-700 font-bold">310 KB · -87%</span>
              </div>
              <div className="h-2 w-full bg-sky-100 rounded-full overflow-hidden">
                <div className="h-full w-[16%] bg-sky-600 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'shipping-label':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-slate-800 to-zinc-950 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -top-8 -left-8 w-28 h-28 rounded-full bg-emerald-500/20" />
          <div className="relative w-24 h-[116px] bg-white border border-white/80 rounded-[3px] shadow-xl shadow-black/40 flex flex-col overflow-hidden transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03]">
            <div className="bg-zinc-950 text-white px-1.5 py-1 flex justify-between text-[5.5px] font-mono">
              <span className="text-emerald-400 font-bold">EXPRESS</span>
              <span>1.2kg</span>
            </div>
            <div className="px-1.5 py-1 border-b border-zinc-900 space-y-0.5">
              <div className="h-1 w-7 bg-zinc-300 rounded-full" />
              <div className="h-1 w-14 bg-zinc-500 rounded-full" />
            </div>
            <div className="px-1.5 py-1.5 flex-1 border-b border-zinc-900 space-y-1">
              <div className="text-[5px] font-mono text-zinc-400">SHIP TO</div>
              <div className="h-1.5 w-16 bg-zinc-900 rounded-full" />
              <div className="h-1 w-18 bg-zinc-400 rounded-full" />
              <div className="h-1 w-12 bg-zinc-400 rounded-full" />
            </div>
            <div className="px-2 py-1.5 flex items-center justify-center gap-[1.5px]">
              {[2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2].map((w, i) => (
                <span
                  key={i}
                  className="bg-zinc-900 h-3.5 inline-block"
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      );

    case 'barcode-sheet':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-800 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-white/15" />
          <div className="relative w-30 bg-white rounded-lg shadow-lg shadow-teal-950/30 p-2 grid grid-cols-2 gap-1.5 transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03]">
            {['SKU-01', 'SKU-02', 'SKU-03', 'SKU-04'].map((code) => (
              <div
                key={code}
                className="border border-dashed border-teal-300 bg-teal-50/40 rounded-[3px] py-1.5 px-1 flex flex-col items-center gap-0.5"
              >
                <div className="flex items-center gap-[1px]">
                  {[1, 2, 1, 1, 2, 1, 2, 1].map((w, i) => (
                    <span
                      key={i}
                      className="bg-zinc-900 h-3 inline-block"
                      style={{ width: `${w}px` }}
                    />
                  ))}
                </div>
                <span className="text-[5.5px] font-mono font-semibold text-teal-900">{code}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'invoice-receipt':
      return (
        <div className="relative w-full h-36 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-3 flex items-center justify-center overflow-hidden shadow-inner">
          <div className="pointer-events-none absolute -top-8 -right-6 w-28 h-28 rounded-full bg-white/15" />
          <div className="relative w-30 bg-white rounded-lg shadow-lg shadow-violet-950/30 p-2.5 space-y-2 transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03]">
            <div className="flex items-center justify-between pb-1.5 border-b border-violet-100">
              <div className="h-2 w-10 bg-zinc-900 rounded-full" />
              <span className="text-[6px] font-mono font-bold text-violet-700">RECEIPT</span>
            </div>
            <div className="space-y-1.5 text-[7px] font-mono tabular-nums">
              <div className="flex justify-between text-zinc-600">
                <span className="font-sans">Throw Blanket</span>
                <span>$76.00</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span className="font-sans">Espresso Set</span>
                <span>$29.50</span>
              </div>
            </div>
            <div className="pt-1.5 border-t border-zinc-200 flex justify-between items-center text-[7.5px] font-mono font-bold tabular-nums">
              <span className="text-zinc-900">TOTAL</span>
              <span className="text-fuchsia-700">$113.41</span>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}
