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

const SAMPLE_MESSY_CSV = `  SKU  ,  Product Name ,  Price , Stock , Category 
 BAG-001 ,  Classic Leather Tote   , ₦28,500.00 , 12 , Bags 
 SHO-014 , Runner Sneakers Black  , $64.99 , 8 , Footwear 
 BAG-001 ,  Classic Leather Tote   , ₦28,500.00 , 12 , Bags 
 WTC-009 ,  Minimalist Wrist Watch , £120.00 , 5 , Accessories 
 HDY-022 ,  Oversized Cotton Hoodie  ,  ₦19,000 , 25 , Apparel 
 WTC-009 ,  Minimalist Wrist Watch , £120.00 , 5 , Accessories `;

const HEADER_MAPS = {
  woocommerce: (header) => {
    const key = header.toLowerCase().trim();
    if (key === 'sku' || key === 'variant sku' || key === 'code') return 'SKU';
    if (key.includes('name') || key === 'title' || key === 'product') return 'Name';
    if (key === 'regular price' || key === 'price' || key === 'variant price') return 'Regular price';
    if (key === 'sale price') return 'Sale price';
    if (key.includes('stock') || key.includes('qty') || key.includes('quantity') || key.includes('inventory')) return 'Stock';
    if (key.includes('categor') || key === 'type') return 'Categories';
    if (key.includes('desc')) return 'Description';
    if (key.includes('image') || key.includes('img') || key.includes('photo')) return 'Images';
    return header.trim();
  },
  shopify: (header) => {
    const key = header.toLowerCase().trim();
    if (key === 'sku' || key === 'code') return 'Variant SKU';
    if (key.includes('name') || key === 'title' || key === 'product') return 'Title';
    if (key === 'regular price' || key === 'price' || key === 'variant price') return 'Variant Price';
    if (key === 'sale price') return 'Variant Compare At Price';
    if (key.includes('stock') || key.includes('qty') || key.includes('quantity') || key.includes('inventory')) return 'Variant Inventory Qty';
    if (key.includes('categor') || key === 'type') return 'Product Category';
    if (key.includes('desc')) return 'Body (HTML)';
    if (key.includes('image') || key.includes('img') || key.includes('photo')) return 'Image Src';
    return header.trim();
  },
};

export default function CsvCleanerTool() {
  const [rawRows, setRawRows] = useState([]);
  const [rawHeaders, setRawHeaders] = useState([]);
  const [fileName, setFileName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [viewMode, setViewMode] = useState('cleaned'); // 'cleaned' | 'original'

  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [stripCurrency, setStripCurrency] = useState(true);
  const [priceColumn, setPriceColumn] = useState('');
  const [headerFormat, setHeaderFormat] = useState('none'); // 'none' | 'woocommerce' | 'shopify'

  const ingestCsvText = (text, name) => {
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    });
    if (parsed.errors && parsed.errors.length > 0 && parsed.data.length === 0) {
      setUploadError('Could not parse this CSV file. Please verify it has a header row.');
      return;
    }
    const headers = parsed.meta?.fields || [];
    if (headers.length === 0 || parsed.data.length === 0) {
      setUploadError('This CSV appears to be empty or missing column headers.');
      return;
    }
    setRawHeaders(headers);
    setRawRows(parsed.data);
    setPriceColumn(detectPriceColumn(headers));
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

  const handleLoadSample = () => {
    ingestCsvText(SAMPLE_MESSY_CSV, 'sample-messy-products.csv');
  };

  const cleanedResult = useMemo(() => {
    if (rawHeaders.length === 0) {
      return { headers: [], rows: [], duplicatesRemoved: 0, pricesCleaned: 0, cellsTrimmed: 0 };
    }

    let cellsTrimmed = 0;
    let pricesCleaned = 0;

    // Normalize headers
    const headerMapping = rawHeaders.map((original) => {
      const base = trimWhitespace ? original.trim().replace(/\s+/g, ' ') : original;
      if (headerFormat === 'woocommerce') return HEADER_MAPS.woocommerce(base);
      if (headerFormat === 'shopify') return HEADER_MAPS.shopify(base);
      return base;
    });

    // Deduplicate mapped headers if collisions occur
    const finalHeaders = [];
    const seenHeaderCounts = {};
    headerMapping.forEach((h) => {
      const count = seenHeaderCounts[h] || 0;
      seenHeaderCounts[h] = count + 1;
      finalHeaders.push(count === 0 ? h : `${h} (${count + 1})`);
    });

    const processed = [];
    const seenRowKeys = new Set();
    let duplicatesRemoved = 0;

    rawRows.forEach((row) => {
      const nextRow = {};
      const keyParts = [];

      rawHeaders.forEach((origHeader, idx) => {
        const targetHeader = finalHeaders[idx];
        let val = row[origHeader] !== undefined && row[origHeader] !== null ? String(row[origHeader]) : '';

        if (trimWhitespace) {
          const trimmed = val.trim().replace(/\s+/g, ' ');
          if (trimmed !== val) cellsTrimmed += 1;
          val = trimmed;
        }

        if (stripCurrency && origHeader === priceColumn && val !== '') {
          const numeric = parseNumericValue(val);
          if (Number.isFinite(numeric)) {
            const cleanNumStr = Number.isInteger(numeric) ? String(numeric) : numeric.toFixed(2);
            if (cleanNumStr !== val) pricesCleaned += 1;
            val = cleanNumStr;
          }
        }

        nextRow[targetHeader] = val;
        keyParts.push(val.toLowerCase());
      });

      const sig = keyParts.join('||');
      if (removeDuplicates && seenRowKeys.has(sig)) {
        duplicatesRemoved += 1;
        return;
      }
      seenRowKeys.add(sig);
      processed.push(nextRow);
    });

    return {
      headers: finalHeaders,
      rows: processed,
      duplicatesRemoved,
      pricesCleaned,
      cellsTrimmed,
    };
  }, [rawHeaders, rawRows, trimWhitespace, removeDuplicates, stripCurrency, priceColumn, headerFormat]);

  const handleDownload = () => {
    if (cleanedResult.rows.length === 0) return;
    const csv = Papa.unparse({
      fields: cleanedResult.headers,
      data: cleanedResult.rows.map((row) => cleanedResult.headers.map((h) => row[h] ?? '')),
    });
    const base = sanitizeFilename(fileName, 'product-feed');
    const suffix = headerFormat === 'none' ? 'cleaned' : `${headerFormat}-cleaned`;
    downloadTextFile(csv, `${base}-${suffix}.csv`);
  };

  const activeHeaders = viewMode === 'cleaned' ? cleanedResult.headers : rawHeaders;
  const activeRows = viewMode === 'cleaned' ? cleanedResult.rows : rawRows;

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
            title="Drop your messy product .csv file here"
            subtitle="Parsed locally with PapaParse · Supports Shopify, WooCommerce, and custom sheets"
          />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Try with a Sample Messy CSV</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cleanup Controls */}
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
                  setRawHeaders([]);
                  setFileName('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="space-y-3">
              <div className="text-sm font-semibold text-zinc-950">One-Click Cleanup Rules</div>

              <label className="flex items-start gap-3 p-3 rounded-lg border border-zinc-200 hover:bg-zinc-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeDuplicates}
                  onChange={(e) => setRemoveDuplicates(e.target.checked)}
                  className="mt-0.5 accent-zinc-950 w-4 h-4 rounded"
                />
                <span className="text-xs leading-relaxed">
                  <span className="block font-semibold text-zinc-950">Remove duplicate rows</span>
                  <span className="text-zinc-500">Drops identical SKUs / product rows</span>
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-lg border border-zinc-200 hover:bg-zinc-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={trimWhitespace}
                  onChange={(e) => setTrimWhitespace(e.target.checked)}
                  className="mt-0.5 accent-zinc-950 w-4 h-4 rounded"
                />
                <span className="text-xs leading-relaxed">
                  <span className="block font-semibold text-zinc-950">Trim whitespace</span>
                  <span className="text-zinc-500">Strips extra spaces from headers and cells</span>
                </span>
              </label>

              <div className="p-3 rounded-lg border border-zinc-200 space-y-2.5">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stripCurrency}
                    onChange={(e) => setStripCurrency(e.target.checked)}
                    className="mt-0.5 accent-zinc-950 w-4 h-4 rounded"
                  />
                  <span className="text-xs leading-relaxed">
                    <span className="block font-semibold text-zinc-950">
                      Strip currency symbols &amp; commas
                    </span>
                    <span className="text-zinc-500">Turns ₦28,500.00 into 28500</span>
                  </span>
                </label>

                {stripCurrency && (
                  <div className="pl-7">
                    <label htmlFor="cleaner-price-col" className="block text-[11px] font-medium text-zinc-600 mb-1">
                      Target Price Column
                    </label>
                    <select
                      id="cleaner-price-col"
                      value={priceColumn}
                      onChange={(e) => setPriceColumn(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-950"
                    >
                      {rawHeaders.map((h) => (
                        <option key={h} value={h}>
                          {h.trim() || h}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-zinc-950">
                Standardize Headers For
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'none', label: 'Keep' },
                  { id: 'woocommerce', label: 'Woo' },
                  { id: 'shopify', label: 'Shopify' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHeaderFormat(opt.id)}
                    className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      headerFormat === opt.id
                        ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                        : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    {opt.label === 'Woo' ? 'WooCommerce' : opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Cleaned CSV</span>
            </button>
          </div>

          {/* Summary & Preview Table */}
          <div className="lg:col-span-8 space-y-5">
            {/* Before vs After Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Rows Before</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                  {rawRows.length}
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Rows After</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
                  {cleanedResult.rows.length}
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Duplicates Removed</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                  {cleanedResult.duplicatesRemoved}
                </div>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-4">
                <div className="text-xs font-medium text-zinc-500">Prices Normalized</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-zinc-950 mt-1">
                  {cleanedResult.pricesCleaned}
                </div>
              </div>
            </div>

            {/* Table Card */}
            <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3 bg-zinc-50/70">
                <div className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setViewMode('cleaned')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      viewMode === 'cleaned'
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Cleaned Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('original')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      viewMode === 'original'
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Original Preview
                  </button>
                </div>

                <span className="text-xs text-zinc-500 tabular-nums">
                  Showing {Math.min(activeRows.length, 50)} of {activeRows.length} rows
                </span>
              </div>

              <div className="overflow-x-auto max-h-[460px]">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-zinc-50 border-b border-zinc-200 z-10">
                    <tr>
                      <th className="py-2.5 px-3 text-left font-semibold text-zinc-500 w-10">#</th>
                      {activeHeaders.map((h) => (
                        <th
                          key={h}
                          className="py-2.5 px-3 text-left font-semibold text-zinc-700 whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {activeRows.slice(0, 50).map((row, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-zinc-50/70">
                        <td className="py-2.5 px-3 font-mono tabular-nums text-zinc-400">
                          {rowIdx + 1}
                        </td>
                        {activeHeaders.map((h) => (
                          <td
                            key={h}
                            className="py-2.5 px-3 text-zinc-800 whitespace-nowrap max-w-[260px] truncate"
                          >
                            {row[h]}
                          </td>
                        ))}
                      </tr>
                    ))}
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
