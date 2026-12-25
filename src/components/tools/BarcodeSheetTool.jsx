import { useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import JsBarcode from 'jsbarcode';
import { AlertTriangle, Download } from 'lucide-react';

const DEFAULT_SKUS = `BAG-001 | Classic Leather Tote
SHO-014 | Runner Sneakers Black
WTC-009 | Minimalist Wrist Watch
HDY-022 | Cotton Hoodie Grey`;

const GRID_PRESETS = [
  { id: '2x7', label: '2 × 7 (14 / page)', cols: 2, rows: 7 },
  { id: '3x8', label: '3 × 8 (24 / page)', cols: 3, rows: 8 },
  { id: '4x10', label: '4 × 10 (40 / page)', cols: 4, rows: 10 },
];

function parseSkuInput(text) {
  const rawTokens = String(text || '')
    .split(/\r?\n/)
    .flatMap((line) => {
      const trimmed = line.trim();
      if (!trimmed) return [];
      // If the line uses "|" treat as SKU | Product Name
      if (trimmed.includes('|')) {
        const [sku, ...rest] = trimmed.split('|');
        return [{ sku: sku.trim(), name: rest.join('|').trim() }];
      }
      // If comma-separated with only 2 parts where second looks like a name (has space), pair them
      const commaParts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
      if (commaParts.length === 2 && commaParts[1].includes(' ')) {
        return [{ sku: commaParts[0], name: commaParts[1] }];
      }
      // Otherwise treat comma-separated entries as separate SKUs
      return commaParts.map((sku) => ({ sku, name: '' }));
    });

  return rawTokens.filter((entry) => entry.sku.length > 0);
}

function renderBarcodeCanvas(value, format = 'CODE128') {
  const canvas = document.createElement('canvas');
  try {
    JsBarcode(canvas, value, {
      format,
      lineColor: '#0F172A',
      width: 2,
      height: 52,
      displayValue: true,
      fontSize: 13,
      font: 'monospace',
      margin: 4,
      background: '#FFFFFF',
    });
    return { ok: true, canvas };
  } catch (err) {
    return { ok: false, error: err?.message || 'Invalid characters for format' };
  }
}

function BarcodePreviewTile({ sku, name, format, showNames }) {
  const ref = useRef(null);
  const [valid, setValid] = useState(true);

  useEffect(() => {
    if (!ref.current) return;
    try {
      JsBarcode(ref.current, sku, {
        format,
        lineColor: '#0F172A',
        width: 1.5,
        height: 32,
        displayValue: true,
        fontSize: 10,
        font: 'monospace',
        margin: 2,
        background: '#FFFFFF',
      });
      setValid(true);
    } catch {
      setValid(false);
    }
  }, [sku, format]);

  return (
    <div className="border border-dashed border-zinc-200 rounded-md p-2 flex flex-col items-center justify-center bg-white min-h-[76px]">
      {showNames && name && (
        <div className="text-[9px] font-semibold text-zinc-800 truncate w-full text-center mb-0.5">
          {name}
        </div>
      )}
      {valid ? (
        <canvas ref={ref} className="max-w-full h-auto" />
      ) : (
        <div className="text-[9px] text-rose-600 font-medium text-center">
          Invalid {format}: {sku}
        </div>
      )}
    </div>
  );
}

export default function BarcodeSheetTool() {
  const [rawInput, setRawInput] = useState(DEFAULT_SKUS);
  const [qtyPerSku, setQtyPerSku] = useState(3);
  const [gridId, setGridId] = useState('3x8');
  const [format, setFormat] = useState('CODE128');
  const [showNames, setShowNames] = useState(true);
  const [pdfError, setPdfError] = useState('');

  const grid = GRID_PRESETS.find((g) => g.id === gridId) || GRID_PRESETS[1];
  const parsedItems = useMemo(() => parseSkuInput(rawInput), [rawInput]);

  const expandedLabels = useMemo(() => {
    const qty = Math.max(1, Math.min(100, Number(qtyPerSku) || 1));
    const list = [];
    parsedItems.forEach((item) => {
      for (let i = 0; i < qty; i++) {
        list.push(item);
      }
    });
    return list;
  }, [parsedItems, qtyPerSku]);

  const perPage = grid.cols * grid.rows;
  const totalPages = Math.max(1, Math.ceil(expandedLabels.length / perPage));

  const handleDownloadPdf = () => {
    if (expandedLabels.length === 0) return;
    setPdfError('');

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = 210;
    const pageH = 297;
    const marginX = 10;
    const marginY = 12;
    const gapX = 3;
    const gapY = 3;
    const cellW = (pageW - marginX * 2 - gapX * (grid.cols - 1)) / grid.cols;
    const cellH = (pageH - marginY * 2 - gapY * (grid.rows - 1)) / grid.rows;

    let invalidCount = 0;

    expandedLabels.forEach((label, idx) => {
      if (idx > 0 && idx % perPage === 0) {
        doc.addPage('a4', 'portrait');
      }
      const posOnPage = idx % perPage;
      const col = posOnPage % grid.cols;
      const row = Math.floor(posOnPage / grid.cols);

      const x = marginX + col * (cellW + gapX);
      const y = marginY + row * (cellH + gapY);

      // Subtle cut guide
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.2);
      doc.setLineDashPattern([1.2, 1.2], 0);
      doc.rect(x, y, cellW, cellH);
      doc.setLineDashPattern([], 0);

      let imgTop = y + 2;
      let availableH = cellH - 4;

      if (showNames && label.name) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(grid.cols >= 4 ? 6.5 : 8);
        doc.setTextColor(15, 23, 42);
        const clippedName = doc.splitTextToSize(label.name, cellW - 4)[0] || label.name;
        doc.text(clippedName, x + cellW / 2, y + 4.8, { align: 'center' });
        imgTop = y + 6.2;
        availableH = cellH - 8.2;
      }

      const bc = renderBarcodeCanvas(label.sku, format);
      if (bc.ok) {
        const dataUrl = bc.canvas.toDataURL('image/png');
        const imgW = cellW - 4;
        const aspect = bc.canvas.height / bc.canvas.width;
        let drawW = imgW;
        let drawH = drawW * aspect;
        if (drawH > availableH) {
          drawH = availableH;
          drawW = drawH / aspect;
        }
        const drawX = x + (cellW - drawW) / 2;
        const drawY = imgTop + (availableH - drawH) / 2;
        doc.addImage(dataUrl, 'PNG', drawX, drawY, drawW, drawH);
      } else {
        invalidCount += 1;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(220, 38, 38);
        doc.text(`Invalid: ${label.sku}`, x + cellW / 2, y + cellH / 2, { align: 'center' });
      }
    });

    if (invalidCount > 0) {
      setPdfError(
        `${invalidCount} barcode(s) could not be encoded in ${format}. Switch to CODE128 for arbitrary SKUs.`
      );
    }

    doc.save(`sellerprep-barcode-sheet-${expandedLabels.length}-labels.pdf`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls */}
      <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div>
          <label htmlFor="sku-textarea" className="block text-sm font-semibold text-zinc-950 mb-1">
            SKUs &amp; Product Names
          </label>
          <p className="text-xs text-zinc-500 mb-2">
            One per line (<span className="font-mono">SKU | Product Name</span>) or comma-separated SKUs.
          </p>
          <textarea
            id="sku-textarea"
            rows={7}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={`BAG-001 | Leather Tote\nSHO-014 | Runner Sneakers`}
            className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 font-mono text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="barcode-qty" className="block text-xs font-semibold text-zinc-700 mb-1">
              Labels per SKU
            </label>
            <input
              id="barcode-qty"
              type="number"
              min={1}
              max={100}
              value={qtyPerSku}
              onChange={(e) => setQtyPerSku(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 font-mono text-sm tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="barcode-format" className="block text-xs font-semibold text-zinc-700 mb-1">
              Barcode Format
            </label>
            <select
              id="barcode-format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            >
              <option value="CODE128">CODE128 (Any SKU)</option>
              <option value="CODE39">CODE39 (Alphanumeric)</option>
              <option value="EAN13">EAN-13 (12–13 digits)</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-zinc-700 mb-1.5">A4 Sheet Grid</span>
          <div className="grid grid-cols-3 gap-2">
            {GRID_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setGridId(preset.id)}
                className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  gridId === preset.id
                    ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                    : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={showNames}
            onChange={(e) => setShowNames(e.target.checked)}
            className="accent-zinc-950 w-4 h-4 rounded"
          />
          <span>Print product name above each barcode</span>
        </label>

        {pdfError && (
          <div
            role="alert"
            className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{pdfError}</span>
          </div>
        )}

        <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-zinc-600">
            <strong className="font-mono tabular-nums text-zinc-950">{parsedItems.length}</strong> unique SKUs ·{' '}
            <strong className="font-mono tabular-nums text-zinc-950">{expandedLabels.length}</strong> total labels
          </span>
          <span className="font-mono font-semibold text-emerald-700 tabular-nums">
            {totalPages} {totalPages === 1 ? 'A4 page' : 'A4 pages'}
          </span>
        </div>

        <button
          type="button"
          disabled={expandedLabels.length === 0}
          onClick={handleDownloadPdf}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download A4 Barcode PDF</span>
        </button>
      </div>

      {/* Live A4 Sheet Preview */}
      <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span className="font-semibold text-zinc-700">Live Sheet Preview (Page 1 of {totalPages})</span>
          <span className="font-mono tabular-nums">A4 · 210 × 297 mm</span>
        </div>

        <div className="bg-zinc-100 rounded-xl p-4 sm:p-6 border border-zinc-200/70">
          {expandedLabels.length === 0 ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              Enter at least one SKU on the left to preview your barcode label sheet.
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 shadow-sm p-4 rounded-sm">
              <div
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))` }}
              >
                {expandedLabels.slice(0, perPage).map((label, idx) => (
                  <BarcodePreviewTile
                    key={`${label.sku}-${idx}`}
                    sku={label.sku}
                    name={label.name}
                    format={format}
                    showNames={showNames}
                  />
                ))}
              </div>
              {expandedLabels.length > perPage && (
                <div className="mt-3 pt-2 border-t border-zinc-100 text-center text-xs text-zinc-500">
                  + {expandedLabels.length - perPage} more labels continue onto page 2+ in the exported PDF.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
