import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Archive, Download, Loader2, Trash2 } from 'lucide-react';
import DropZone from '../DropZone.jsx';
import {
  downloadBlob,
  downloadDataUrl,
  isImageFile,
  loadImageFromFile,
  sanitizeFilename,
} from '../../utils/fileHelpers.js';

const BG_PRESETS = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Soft Gray', hex: '#F8FAFC' },
  { name: 'Warm Cream', hex: '#FAF7F2' },
  { name: 'Matte Slate', hex: '#0F172A' },
];

function padImageToSquare(img, { bgColor, paddingPct, format }) {
  const SIZE = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const marginPx = Math.round((SIZE * paddingPct) / 100);
  const maxBox = SIZE - marginPx * 2;
  const scale = Math.min(maxBox / img.width, maxBox / img.height);
  const drawW = Math.round(img.width * scale);
  const drawH = Math.round(img.height * scale);
  const offsetX = Math.round((SIZE - drawW) / 2);
  const offsetY = Math.round((SIZE - drawH) / 2);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  return canvas.toDataURL(mime, 0.94);
}

export default function SquarePadderTool() {
  const [items, setItems] = useState([]);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [paddingPct, setPaddingPct] = useState(6);
  const [format, setFormat] = useState('png');
  const [uploadError, setUploadError] = useState('');
  const [zipping, setZipping] = useState(false);

  const handleFiles = async (files) => {
    const loaded = [];
    for (const file of files) {
      try {
        const { img } = await loadImageFromFile(file);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          width: img.width,
          height: img.height,
          img,
          previewUrl: '',
        });
      } catch (err) {
        setUploadError(err.message);
      }
    }
    if (loaded.length > 0) {
      setItems((prev) => [...prev, ...loaded]);
    }
  };

  useEffect(() => {
    if (items.length === 0) return;
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        previewUrl: padImageToSquare(item.img, { bgColor, paddingPct, format }),
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bgColor, paddingPct, format, items.length]);

  const handleDownloadOne = (item) => {
    const ext = format === 'jpg' ? 'jpg' : 'png';
    const base = sanitizeFilename(item.name, 'product');
    const url = item.previewUrl || padImageToSquare(item.img, { bgColor, paddingPct, format });
    downloadDataUrl(url, `${base}-1080x1080.${ext}`);
  };

  const handleDownloadZip = async () => {
    if (items.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const ext = format === 'jpg' ? 'jpg' : 'png';
      items.forEach((item, index) => {
        const dataUrl =
          item.previewUrl || padImageToSquare(item.img, { bgColor, paddingPct, format });
        const base64 = dataUrl.split(',')[1];
        const base = sanitizeFilename(item.name, `product-${index + 1}`);
        zip.file(`${base}-1080x1080.${ext}`, base64, { base64: true });
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, 'sellerprep-square-1080x1080.zip');
    } finally {
      setZipping(false);
    }
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls */}
      <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
            Output Resolution
          </div>
          <div className="px-3.5 py-2.5 rounded-lg bg-zinc-50 border border-zinc-200 font-mono text-sm font-semibold text-zinc-950 tabular-nums">
            1080 × 1080 px (No crop)
          </div>
        </div>

        <div className="space-y-2.5">
          <span className="block text-sm font-semibold text-zinc-950">Padding Color</span>
          <div className="grid grid-cols-2 gap-2">
            {BG_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => setBgColor(preset.hex)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  bgColor.toLowerCase() === preset.hex.toLowerCase()
                    ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <span
                  className="w-4 h-4 rounded border border-zinc-200 shrink-0"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              aria-label="Custom background hex color"
              className="w-9 h-9 rounded-lg border border-zinc-200 cursor-pointer p-0.5 bg-white"
            />
            <input
              type="text"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              aria-label="Padding hex code"
              className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 font-mono text-xs uppercase text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <label htmlFor="square-padding-slider" className="font-semibold text-zinc-700">
              Inner Breathing Margin
            </label>
            <span className="font-mono tabular-nums text-zinc-600">{paddingPct}%</span>
          </div>
          <input
            id="square-padding-slider"
            type="range"
            min={0}
            max={20}
            step={1}
            value={paddingPct}
            onChange={(e) => setPaddingPct(Number(e.target.value))}
            className="w-full emerald-slider"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-zinc-700 mb-1.5">Export Format</span>
          <div className="grid grid-cols-2 gap-2">
            {['png', 'jpg'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`py-2 rounded-lg border text-xs font-bold uppercase transition-colors cursor-pointer ${
                  format === fmt
                    ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                    : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100 space-y-2">
          <button
            type="button"
            disabled={items.length === 0 || zipping}
            onClick={handleDownloadZip}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {zipping ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Archive className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{zipping ? 'Bundling ZIP…' : `Download All as ZIP (${items.length})`}</span>
          </button>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setItems([])}
              className="w-full py-2 text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer"
            >
              Clear Queue
            </button>
          )}
        </div>
      </div>

      {/* Upload & Preview Grid */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <DropZone
            multiple
            compact={items.length > 0}
            accept="image/*"
            validateFile={isImageFile}
            onValidationError={setUploadError}
            onFiles={handleFiles}
            error={uploadError}
            title={
              items.length > 0
                ? 'Add more uneven photos to pad'
                : 'Drop one or multiple phone photos here'
            }
            subtitle="Portrait or landscape images are cleanly centered in a 1080×1080 square"
          />
        </div>

        {items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-square bg-zinc-100 p-3 flex items-center justify-center">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="w-full h-full object-contain rounded border border-zinc-200/80 shadow-xs"
                    />
                  ) : (
                    <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
                  )}
                </div>
                <div className="p-3 border-t border-zinc-100 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-800 truncate" title={item.name}>
                      {item.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDownloadOne(item)}
                        aria-label={`Download ${item.name}`}
                        className="p-1.5 rounded-lg bg-zinc-100 text-zinc-800 hover:bg-zinc-950 hover:text-white transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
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
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-zinc-500">
                    {item.width}×{item.height} → <span className="text-emerald-700 font-semibold">1080×1080</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
