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

const PRESETS = [
  { label: 'SOLD OUT', color: '#DC2626' },
  { label: 'NEW', color: '#10B981' },
  { label: '50% OFF', color: '#EA580C' },
  { label: 'BEST SELLER', color: '#0F172A' },
];

const POSITIONS = [
  { id: 'top-left', label: 'Top-Left' },
  { id: 'top-right', label: 'Top-Right' },
  { id: 'center-ribbon', label: 'Center Ribbon' },
];

function stampImageToDataUrl(img, { text, color, position, scale }) {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  ctx.drawImage(img, 0, 0);

  const label = (text || 'SALE').trim().toUpperCase();
  const minSide = Math.min(img.width, img.height);
  const sizeFactor = scale / 100;

  if (position === 'center-ribbon') {
    const bandH = Math.max(36, Math.round(minSide * 0.16 * sizeFactor));
    const fontSize = Math.max(16, Math.round(bandH * 0.52));

    ctx.save();
    ctx.translate(img.width / 2, img.height / 2);
    ctx.rotate(-0.18);

    const ribbonW = Math.hypot(img.width, img.height) * 1.15;
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = Math.max(8, bandH * 0.25);
    ctx.fillStyle = color;
    ctx.fillRect(-ribbonW / 2, -bandH / 2, ribbonW, bandH);

    // Crisp inner hairline borders
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = Math.max(2, Math.round(bandH * 0.04));
    ctx.beginPath();
    ctx.moveTo(-ribbonW / 2, -bandH / 2 + ctx.lineWidth * 2);
    ctx.lineTo(ribbonW / 2, -bandH / 2 + ctx.lineWidth * 2);
    ctx.moveTo(-ribbonW / 2, bandH / 2 - ctx.lineWidth * 2);
    ctx.lineTo(ribbonW / 2, bandH / 2 - ctx.lineWidth * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, Math.round(fontSize * 0.04));
    ctx.restore();
  } else {
    const fontSize = Math.max(16, Math.round(minSide * 0.068 * sizeFactor));
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    const metrics = ctx.measureText(label);
    const padX = Math.round(fontSize * 0.85);
    const padY = Math.round(fontSize * 0.5);
    const badgeW = metrics.width + padX * 2;
    const badgeH = fontSize + padY * 2;
    const margin = Math.round(minSide * 0.05);
    const x = position === 'top-right' ? img.width - badgeW - margin : margin;
    const y = margin;
    const r = Math.min(Math.round(badgeH * 0.28), 24);

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = Math.max(8, fontSize * 0.45);
    ctx.shadowOffsetY = Math.max(2, fontSize * 0.12);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + badgeW, y, x + badgeW, y + badgeH, r);
    ctx.arcTo(x + badgeW, y + badgeH, x, y + badgeH, r);
    ctx.arcTo(x, y + badgeH, x, y, r);
    ctx.arcTo(x, y, x + badgeW, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + badgeW / 2, y + badgeH / 2 + Math.round(fontSize * 0.04));
  }

  return canvas.toDataURL('image/png');
}

export default function BadgeStamperTool() {
  const [items, setItems] = useState([]);
  const [badgeText, setBadgeText] = useState('SOLD OUT');
  const [badgeColor, setBadgeColor] = useState('#DC2626');
  const [position, setPosition] = useState('top-right');
  const [scale, setScale] = useState(100);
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
        previewUrl: stampImageToDataUrl(item.img, {
          text: badgeText,
          color: badgeColor,
          position,
          scale,
        }),
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeText, badgeColor, position, scale, items.length]);

  const handleDownloadOne = (item) => {
    const base = sanitizeFilename(item.name, 'product');
    const tag = sanitizeFilename(badgeText, 'badge');
    const url =
      item.previewUrl ||
      stampImageToDataUrl(item.img, { text: badgeText, color: badgeColor, position, scale });
    downloadDataUrl(url, `${base}-${tag}.png`);
  };

  const handleDownloadAllZip = async () => {
    if (items.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const tag = sanitizeFilename(badgeText, 'badge');
      items.forEach((item, index) => {
        const dataUrl =
          item.previewUrl ||
          stampImageToDataUrl(item.img, { text: badgeText, color: badgeColor, position, scale });
        const base64 = dataUrl.split(',')[1];
        const base = sanitizeFilename(item.name, `product-${index + 1}`);
        zip.file(`${base}-${tag}.png`, base64, { base64: true });
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, `sellerprep-badged-${tag}.zip`);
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
        {/* Badge Controls */}
        <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="space-y-2.5">
            <label className="text-sm font-semibold text-zinc-950">Badge Preset</label>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setBadgeText(preset.label);
                    setBadgeColor(preset.color);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    badgeText.toUpperCase() === preset.label
                      ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                      : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                    style={{ backgroundColor: preset.color }}
                  />
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="badge-text-input" className="block text-xs font-semibold text-zinc-700 mb-1">
              Custom Badge Text
            </label>
            <input
              id="badge-text-input"
              type="text"
              maxLength={24}
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="e.g. BACK IN STOCK"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-zinc-700 mb-1.5">Badge Color</span>
            <div className="flex items-center gap-2 flex-wrap">
              {['#DC2626', '#10B981', '#0F172A', '#EA580C', '#2563EB', '#7C3AED'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBadgeColor(c)}
                  aria-label={`Set badge color ${c}`}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                    badgeColor.toLowerCase() === c.toLowerCase()
                      ? 'border-zinc-950 scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={badgeColor}
                onChange={(e) => setBadgeColor(e.target.value)}
                aria-label="Custom badge color"
                className="w-7 h-7 rounded border border-zinc-200 cursor-pointer p-0 bg-transparent"
              />
              <span className="text-xs font-mono text-zinc-500 uppercase">{badgeColor}</span>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-zinc-700 mb-1.5">Position</span>
            <div className="grid grid-cols-3 gap-2">
              {POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setPosition(pos.id)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    position === pos.id
                      ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                      : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="badge-scale" className="font-semibold text-zinc-700">
                Badge Size
              </label>
              <span className="font-mono tabular-nums text-zinc-600">{scale}%</span>
            </div>
            <input
              id="badge-scale"
              type="range"
              min={60}
              max={150}
              step={5}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full emerald-slider"
            />
          </div>

          <div className="pt-2 border-t border-zinc-100 space-y-2">
            <button
              type="button"
              disabled={items.length === 0 || zipping}
              onClick={handleDownloadAllZip}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {zipping ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Archive className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {zipping ? 'Creating ZIP…' : `Download All as ZIP (${items.length})`}
              </span>
            </button>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setItems([])}
                className="w-full py-2 text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer"
              >
                Clear All Images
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
                  ? 'Add more product images'
                  : 'Drop multiple product photos here to stamp'
              }
              subtitle="PNG, JPG, WebP · Batch stamp dozens of photos at once"
            />
          </div>

          {items.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-square bg-zinc-100 flex items-center justify-center overflow-hidden p-2">
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className="max-w-full max-h-full object-contain rounded"
                      />
                    ) : (
                      <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
                    )}
                  </div>
                  <div className="p-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-700 truncate" title={item.name}>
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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
