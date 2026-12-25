import { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Archive, Download, Loader2, Trash2 } from 'lucide-react';
import DropZone from '../DropZone.jsx';
import {
  downloadBlob,
  formatBytes,
  isImageFile,
  loadImageFromFile,
  sanitizeFilename,
} from '../../utils/fileHelpers.js';

function convertToWebp(img, quality, maxWidth) {
  return new Promise((resolve) => {
    let targetW = img.width;
    let targetH = img.height;
    if (maxWidth > 0 && img.width > maxWidth) {
      const ratio = maxWidth / img.width;
      targetW = Math.round(img.width * ratio);
      targetH = Math.round(img.height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve({ blob: null, url: '', width: targetW, height: targetH });
          return;
        }
        resolve({
          blob,
          url: URL.createObjectURL(blob),
          width: targetW,
          height: targetH,
        });
      },
      'image/webp',
      quality / 100
    );
  });
}

export default function WebpCompressorTool() {
  const [items, setItems] = useState([]);
  const [quality, setQuality] = useState(78);
  const [maxWidth, setMaxWidth] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [zipping, setZipping] = useState(false);

  const handleFiles = async (files) => {
    setProcessing(true);
    const loaded = [];
    for (const file of files) {
      try {
        const { img } = await loadImageFromFile(file);
        const result = await convertToWebp(img, quality, maxWidth);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          originalSize: file.size,
          origW: img.width,
          origH: img.height,
          img,
          newBlob: result.blob,
          newSize: result.blob ? result.blob.size : 0,
          newUrl: result.url,
          newW: result.width,
          newH: result.height,
        });
      } catch (err) {
        setUploadError(err.message);
      }
    }
    if (loaded.length > 0) {
      setItems((prev) => [...prev, ...loaded]);
    }
    setProcessing(false);
  };

  useEffect(() => {
    if (items.length === 0) return;
    let cancelled = false;
    setProcessing(true);

    Promise.all(
      items.map(async (item) => {
        const res = await convertToWebp(item.img, quality, maxWidth);
        return {
          ...item,
          newBlob: res.blob,
          newSize: res.blob ? res.blob.size : 0,
          newUrl: res.url,
          newW: res.width,
          newH: res.height,
        };
      })
    ).then((updated) => {
      if (cancelled) return;
      setItems(updated);
      setProcessing(false);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, maxWidth]);

  const totals = useMemo(() => {
    const original = items.reduce((acc, i) => acc + i.originalSize, 0);
    const compressed = items.reduce((acc, i) => acc + i.newSize, 0);
    const saved = Math.max(0, original - compressed);
    const pct = original > 0 ? ((original - compressed) / original) * 100 : 0;
    return { original, compressed, saved, pct };
  }, [items]);

  const handleDownloadOne = (item) => {
    if (!item.newBlob) return;
    const base = sanitizeFilename(item.name, 'image');
    downloadBlob(item.newBlob, `${base}.webp`);
  };

  const handleDownloadZip = async () => {
    if (items.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      items.forEach((item, index) => {
        if (!item.newBlob) return;
        const base = sanitizeFilename(item.name, `image-${index + 1}`);
        zip.file(`${base}.webp`, item.newBlob);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, 'sellerprep-webp-images.zip');
    } finally {
      setZipping(false);
    }
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="webp-quality" className="text-sm font-semibold text-zinc-950">
                WebP Quality
              </label>
              <span className="text-sm font-mono font-bold text-emerald-700 tabular-nums">
                {quality}%
              </span>
            </div>
            <input
              id="webp-quality"
              type="range"
              min={10}
              max={95}
              step={1}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full emerald-slider"
            />
            <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
              <span>10% (Smallest)</span>
              <span>78% (Balanced)</span>
              <span>95% (Sharpest)</span>
            </div>
          </div>

          <div>
            <label htmlFor="webp-max-width" className="block text-sm font-semibold text-zinc-950 mb-1.5">
              Max Width (optional resize)
            </label>
            <select
              id="webp-max-width"
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            >
              <option value={0}>Keep original dimensions</option>
              <option value={1920}>Cap at 1920 px wide</option>
              <option value={1600}>Cap at 1600 px wide</option>
              <option value={1200}>Cap at 1200 px wide (Shopify ideal)</option>
              <option value={800}>Cap at 800 px wide (Fast mobile)</option>
            </select>
          </div>

          {items.length > 0 && (
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-600">Original Total</span>
                <span className="font-mono font-medium tabular-nums text-zinc-950">
                  {formatBytes(totals.original)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">New WebP Total</span>
                <span className="font-mono font-semibold tabular-nums text-emerald-700">
                  {formatBytes(totals.compressed)}
                </span>
              </div>
              <div className="pt-2 border-t border-zinc-200 flex justify-between items-baseline">
                <span className="font-semibold text-zinc-950">Total Saved</span>
                <span className="font-mono font-bold tabular-nums text-emerald-700">
                  {totals.pct >= 0 ? `-${totals.pct.toFixed(1)}%` : `+${Math.abs(totals.pct).toFixed(1)}%`}
                  <span className="text-xs font-normal text-zinc-500 ml-1">
                    ({formatBytes(totals.saved)})
                  </span>
                </span>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-zinc-100 space-y-2">
            <button
              type="button"
              disabled={items.length === 0 || zipping || processing}
              onClick={handleDownloadZip}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {zipping ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Archive className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{zipping ? 'Creating ZIP…' : `Download All as ZIP (${items.length})`}</span>
            </button>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setItems([])}
                className="w-full py-2 text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer"
              >
                Clear All Files
              </button>
            )}
          </div>
        </div>

        {/* Upload & Savings Table */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <DropZone
              multiple
              compact={items.length > 0}
              accept="image/jpeg,image/png,image/webp,image/*"
              validateFile={isImageFile}
              onValidationError={setUploadError}
              onFiles={handleFiles}
              error={uploadError}
              title={
                items.length > 0
                  ? 'Add more JPG or PNG photos to compress'
                  : 'Drop multiple JPG/PNG product photos here'
              }
              subtitle="Converts to WebP right in your browser with exact size comparison"
            />
          </div>

          {items.length > 0 && (
            <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-200 text-xs font-semibold text-zinc-600">
                      <th className="py-3 px-4 text-left">File</th>
                      <th className="py-3 px-4 text-right">Original</th>
                      <th className="py-3 px-4 text-right">New WebP</th>
                      <th className="py-3 px-4 text-right">Saved</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {items.map((item) => {
                      const savedPct =
                        item.originalSize > 0
                          ? ((item.originalSize - item.newSize) / item.originalSize) * 100
                          : 0;
                      const isSmaller = savedPct >= 0;
                      return (
                        <tr key={item.id} className="hover:bg-zinc-50/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              {item.newUrl ? (
                                <img
                                  src={item.newUrl}
                                  alt={item.name}
                                  className="w-10 h-10 rounded-lg object-cover border border-zinc-200 shrink-0 bg-zinc-100"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0">
                                  <Loader2 className="w-4 h-4 text-zinc-400 animate-spin" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="font-medium text-zinc-950 truncate max-w-[220px]">
                                  {item.name}
                                </div>
                                <div className="text-[11px] font-mono tabular-nums text-zinc-500">
                                  {item.newW}×{item.newH} px
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-zinc-600 whitespace-nowrap">
                            {formatBytes(item.originalSize)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-zinc-950 whitespace-nowrap">
                            {formatBytes(item.newSize)}
                          </td>
                          <td
                            className={`py-3 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                              isSmaller ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {isSmaller ? `-${savedPct.toFixed(1)}%` : `+${Math.abs(savedPct).toFixed(1)}%`}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDownloadOne(item)}
                                aria-label={`Download ${item.name} as WebP`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-100 text-zinc-800 hover:bg-zinc-950 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>.webp</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                aria-label={`Remove ${item.name}`}
                                className="p-1.5 rounded-lg text-zinc-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
