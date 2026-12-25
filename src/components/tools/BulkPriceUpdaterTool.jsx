import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Download, FileSpreadsheet, RotateCcw, Sparkles } from 'lucide-react';
import DropZone from '../DropZone.jsx';
import {
  detectPriceColumn,
  downloadTextFile,
  isCsvFile,
  parseNumericValue,
  sanitizeFilename,
} from '../../utils/fileHelpers.js';

const SAMPLE_PRICE_CSV = `SKU,Product Name,Price,Stock
TSH-101,Essential Crewneck Tee,24.00,45
JKT-204,Lightweight Windbreaker,68.50,18
BAG-309,Canvas Weekender Tote,49.95,22
CAP-412,Twill Dad Hat,16.00,80
SHU-505,Everyday Court Sneaker,84.00,14`;

function applyRounding(value, mode) {
  if (!Number.isFinite(value)) return NaN;
  if (mode === 'whole') return Math.round(value);
  if (mode === '99') {
    const floor = Math.floor(value);
    const candidate = value - floor >= 0.5 ? floor + 0.99 : Math.max(0, floor - 1) + 0.99;
    return value < 1 ? 0.99 : candidate;
  }
  return Math.round(value * 100) / 100;
}

export default function BulkPriceUpdaterTool() {
  const [rawRows, setRawRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [fileName, setFileName] = useState('');
  const [uploadError, setUploadError] = useState('');

  const [priceColumn, setPriceColumn] = useState('');
  const [adjustType, setAdjustType] = useState('markup'); // 'markup' | 'discount' | 'flat'
  const [adjustValue, setAdjustValue] = useState(15);
  const [rounding, setRounding] = useState('99'); // 'exact' | 'whole' | '99'
  const [preventNegative, setPreventNegative] = useState(true);

  const ingestCsvText = (text, name) => {
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    });
    const fields = parsed.meta?.fields || [];
    if (fields.length === 0 || parsed.data.length === 0) {
      setUploadError('CSV file is empty or missing column headers.');
      return;
    }
    setHeaders(fields);
    setRawRows(parsed.data);
    setPriceColumn(detectPriceColumn(fields));
    setFileName(name);
    setUploadError('');
  };

  const handleFiles = (files) => {
    const file = files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => ingestCsvText(String(reader.result || ''), file.name);
    reader.onerror = () => setUploadError(`Could not read "${file.name}".`);
    reader.readAsText(file);
  };

  const previewRows = useMemo(() => {
    const amount = Number(adjustValue) || 0;

    return rawRows.map((row) => {
      const oldRaw = row[priceColumn];
      const oldNum = parseNumericValue(oldRaw);
      if (!Number.isFinite(oldNum)) {
        return {
          row,
          oldRaw: oldRaw ?? '',
          oldNum: NaN,
          newNum: NaN,
          newFormatted: oldRaw ?? '',
          diff: NaN,
        };
      }

      let next = oldNum;
      if (adjustType === 'markup') {
        next = oldNum * (1 + amount / 100);
      } else if (adjustType === 'discount') {
        next = oldNum * (1 - Math.abs(amount) / 100);
      } else if (adjustType === 'flat') {
        next = oldNum + amount;
      }

      if (preventNegative && next < 0) next = 0;
      next = applyRounding(next, rounding);

      const newFormatted = rounding === 'whole' ? String(Math.round(next)) : next.toFixed(2);
      return {
        row,
        oldRaw: oldRaw ?? '',
        oldNum,
        newNum: next,
        newFormatted,
        diff: next - oldNum,
      };
    });
  }, [rawRows, priceColumn, adjustType, adjustValue, rounding, preventNegative]);

  const stats = useMemo(() => {
    const valid = previewRows.filter((p) => Number.isFinite(p.oldNum) && Number.isFinite(p.newNum));
    const oldSum = valid.reduce((a, b) => a + b.oldNum, 0);
    const newSum = valid.reduce((a, b) => a + b.newNum, 0);
    return {
      updatedCount: valid.length,
      skippedCount: previewRows.length - valid.length,
      oldAvg: valid.length ? oldSum / valid.length : 0,
      newAvg: valid.length ? newSum / valid.length : 0,
    };
  }, [previewRows]);

  const labelColumn = useMemo(() => {
    const candidate = headers.find((h) => /name|title|product|sku/i.test(h) && h !== priceColumn);
    return candidate || headers.find((h) => h !== priceColumn) || headers[0];
  }, [headers, priceColumn]);

  const handleDownload = () => {
    if (previewRows.length === 0) return;
    const outputRows = previewRows.map((item) => ({
      ...item.row,
      [priceColumn]: item.newFormatted,
    }));
    const csv = Papa.unparse({
      fields: headers,
      data: outputRows.map((r) => headers.map((h) => r[h] ?? '')),
    });
    const base = sanitizeFilename(fileName, 'prices');
    downloadTextFile(csv, `${base}-updated.csv`);
  };

  return (
    <div className="space-y-6">
      {rawRows.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 space-y-4">
          <DropZone
            accept=".csv,text/csv"
            validateFile={isCsvFile}
            onValidationError={setUploadError}
            onFiles={handleFiles}
            error={uploadError}
            title="Drop your product price list .csv here"
            subtitle="Pick the price column, apply markup or discount, preview changes, and download"
          />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => ingestCsvText(SAMPLE_PRICE_CSV, 'sample-store-prices.csv')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Load Sample Price List</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2 min-w-0">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-zinc-800 truncate" title={fileName}>
                  {fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRawRows([]);
                  setHeaders([]);
                  setFileName('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div>
              <label htmlFor="markup-price-col" className="block text-xs font-semibold text-zinc-700 mb-1">
                Price Column
              </label>
              <select
                id="markup-price-col"
                value={priceColumn}
                onChange={(e) => setPriceColumn(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
              >
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-zinc-700">Adjustment Type</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'markup', label: '+% Markup' },
                  { id: 'discount', label: '-% Off' },
                  { id: 'flat', label: 'Flat +/-' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAdjustType(opt.id)}
                    className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      adjustType === opt.id
                        ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                        : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="markup-value" className="block text-xs font-semibold text-zinc-700 mb-1">
                {adjustType === 'markup'
                  ? 'Markup Percentage (%)'
                  : adjustType === 'discount'
                  ? 'Discount Percentage (%)'
                  : 'Flat Amount (use - for subtraction)'}
              </label>
              <div className="relative">
                <input
                  id="markup-value"
                  type="number"
                  step={adjustType === 'flat' ? '1' : '0.5'}
                  value={adjustValue}
                  onChange={(e) => setAdjustValue(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm font-mono tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none"
                />
                {adjustType !== 'flat' && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-400">
                    %
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-zinc-700">Rounding Rule</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'exact', label: 'Exact' },
                  { id: 'whole', label: 'Whole #' },
                  { id: '99', label: '.99' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRounding(opt.id)}
                    className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      rounding === opt.id
                        ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                        : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={preventNegative}
                onChange={(e) => setPreventNegative(e.target.checked)}
                className="accent-zinc-950 w-4 h-4 rounded"
              />
              <span>Clamp prices so none go below 0</span>
            </label>

            <button
              type="button"
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Updated CSV</span>
            </button>
          </div>

          {/* Summary & Old vs New Table */}
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Updated Prices</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
                  {stats.updatedCount}
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Skipped Rows</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                  {stats.skippedCount}
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Avg Before</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-zinc-700 mt-1">
                  {stats.oldAvg.toFixed(2)}
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Avg After</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                  {stats.newAvg.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between text-xs text-zinc-600">
                <span className="font-semibold text-zinc-800">Old vs. New Price Preview</span>
                <span className="tabular-nums">
                  Showing {Math.min(previewRows.length, 60)} of {previewRows.length} products
                </span>
              </div>

              <div className="overflow-x-auto max-h-[460px]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-zinc-50 border-b border-zinc-200 text-xs font-semibold text-zinc-600">
                    <tr>
                      <th className="py-2.5 px-4 text-left">{labelColumn}</th>
                      <th className="py-2.5 px-4 text-right">Old Price</th>
                      <th className="py-2.5 px-4 text-right">New Price</th>
                      <th className="py-2.5 px-4 text-right">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {previewRows.slice(0, 60).map((item, idx) => {
                      const hasNum = Number.isFinite(item.diff);
                      const isUp = item.diff > 0;
                      const isDown = item.diff < 0;
                      return (
                        <tr key={idx} className="hover:bg-zinc-50/70">
                          <td className="py-2.5 px-4 text-zinc-950 font-medium max-w-[280px] truncate">
                            {item.row[labelColumn] || `Row ${idx + 1}`}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-zinc-500">
                            {item.oldRaw || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums text-zinc-950">
                            {item.newFormatted || '—'}
                          </td>
                          <td
                            className={`py-2.5 px-4 text-right font-mono font-semibold tabular-nums ${
                              !hasNum
                                ? 'text-zinc-400'
                                : isUp
                                ? 'text-emerald-700'
                                : isDown
                                ? 'text-rose-600'
                                : 'text-zinc-500'
                            }`}
                          >
                            {!hasNum
                              ? 'Skipped'
                              : `${isUp ? '+' : ''}${item.diff.toFixed(2)}`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
