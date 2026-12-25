import { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, RotateCcw, Sparkles } from 'lucide-react';
import DropZone from '../DropZone.jsx';
import { CURRENCIES } from '../../data/tools.js';
import {
  downloadDataUrl,
  isImageFile,
  loadImageFromFile,
  sanitizeFilename,
} from '../../utils/fileHelpers.js';

const ACCENTS = [
  { name: 'Emerald', value: '#10B981', text: '#FFFFFF' },
  { name: 'Deep Slate', value: '#0F172A', text: '#FFFFFF' },
  { name: 'Crimson', value: '#E11D48', text: '#FFFFFF' },
  { name: 'Amber', value: '#D97706', text: '#FFFFFF' },
  { name: 'Royal Blue', value: '#2563EB', text: '#FFFFFF' },
];

function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const test = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        current = words[i];
      } else {
        lines.push(words[i]);
        current = '';
      }
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].filter(Boolean).join(' ');
        let clipped = rest;
        while (ctx.measureText(clipped).width > maxWidth && clipped.length > 3) {
          clipped = `${clipped.slice(0, -4)}…`;
        }
        if (clipped) lines.push(clipped);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function createSampleProductCanvas() {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 900;
  const ctx = c.getContext('2d');

  // Studio neutral gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 900, 900);
  bg.addColorStop(0, '#E2E8F0');
  bg.addColorStop(1, '#F8FAFC');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 900, 900);

  // Soft studio plinth shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.beginPath();
  ctx.ellipse(450, 720, 235, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tote bag silhouette (tasteful minimalist sample product)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(450, 315, 115, Math.PI, 0, false);
  ctx.stroke();

  const bodyGrad = ctx.createLinearGradient(260, 310, 640, 720);
  bodyGrad.addColorStop(0, '#0F172A');
  bodyGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = bodyGrad;
  drawRoundedRect(ctx, 250, 315, 400, 395, 36);
  ctx.fill();

  // Stitch detail
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  drawRoundedRect(ctx, 274, 339, 352, 347, 24);
  ctx.stroke();
  ctx.setLineDash([]);

  // Minimalist emerald tag on sample bag
  ctx.fillStyle = '#10B981';
  drawRoundedRect(ctx, 370, 470, 160, 70, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LEATHER', 450, 506);

  return c;
}

export default function WhatsAppCardTool() {
  const canvasRef = useRef(null);
  const [imageObj, setImageObj] = useState(null);
  const [imageName, setImageName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [template, setTemplate] = useState('square'); // 'square' | 'status'
  const [productName, setProductName] = useState('Classic Leather Tote Bag');
  const [price, setPrice] = useState('28,500');
  const [currency, setCurrency] = useState('₦');
  const [tagline, setTagline] = useState('Handcrafted finish · Same-day delivery available');
  const [handle, setHandle] = useState('WhatsApp: +234 800 123 4567');
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const [isUsingSample, setIsUsingSample] = useState(false);

  const handleFile = async (files) => {
    const file = files[0];
    if (!file) return;
    try {
      const { img } = await loadImageFromFile(file);
      setImageObj(img);
      setImageName(file.name);
      setIsUsingSample(false);
      setUploadError('');
    } catch (err) {
      setUploadError(err.message);
    }
  };

  const handleUseSample = () => {
    const sampleCanvas = createSampleProductCanvas();
    const img = new Image();
    img.onload = () => {
      setImageObj(img);
      setImageName('sample-tote-bag.png');
      setIsUsingSample(true);
      setUploadError('');
    };
    img.src = sampleCanvas.toDataURL('image/png');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const isSquare = template === 'square';
    const W = 1080;
    const H = isSquare ? 1080 : 1920;
    canvas.width = W;
    canvas.height = H;

    // Clean light background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    const formattedPrice = price.trim() ? `${currency}${price.trim()}` : `${currency}0`;
    const safeName = productName.trim() || 'Product Name';
    const safeTagline = tagline.trim();
    const safeHandle = handle.trim() || 'Order via WhatsApp';

    if (isSquare) {
      // Top photo frame (65% height)
      const imgPad = 48;
      const imgX = imgPad;
      const imgY = imgPad;
      const imgW = W - imgPad * 2;
      const imgH = 620;

      ctx.save();
      drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 32);
      ctx.clip();
      if (imageObj) {
        drawCoverImage(ctx, imageObj, imgX, imgY, imgW, imgH);
      } else {
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(imgX, imgY, imgW, imgH);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Upload a product photo', W / 2, imgY + imgH / 2 - 16);
        ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Square 1:1 Post · 1080 × 1080 px', W / 2, imgY + imgH / 2 + 28);
      }
      ctx.restore();

      // Subtle hairline border around photo frame
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 32);
      ctx.stroke();

      // Price pill overlaid bottom-right of image
      ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
      const priceMetrics = ctx.measureText(formattedPrice);
      const pillW = Math.max(190, priceMetrics.width + 64);
      const pillH = 82;
      const pillX = imgX + imgW - pillW - 28;
      const pillY = imgY + imgH - pillH - 28;

      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = accent;
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 20);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formattedPrice, pillX + pillW / 2, pillY + pillH / 2 + 2);

      // Details section
      const textX = 64;
      const textMaxW = W - 128;

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const nameLines = wrapText(ctx, safeName, textMaxW, 2);
      let cursorY = 716;
      nameLines.forEach((line) => {
        ctx.fillText(line, textX, cursorY);
        cursorY += 60;
      });

      if (safeTagline) {
        ctx.fillStyle = '#475569';
        ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
        const tagLines = wrapText(ctx, safeTagline, textMaxW, 2);
        cursorY += 10;
        tagLines.forEach((line) => {
          ctx.fillText(line, textX, cursorY);
          cursorY += 38;
        });
      }

      // Bottom WhatsApp contact bar
      const barY = H - 126;
      ctx.fillStyle = '#F8FAFC';
      drawRoundedRect(ctx, 48, barY, W - 96, 82, 20);
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Accent dot + handle
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(92, barY + 41, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(safeHandle, 120, barY + 42);

      ctx.fillStyle = accent;
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('ORDER NOW', W - 82, barY + 42);
    } else {
      // Vertical 9:16 WhatsApp Status (1080 × 1920)
      // Subtle top accent band
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, W, 20);

      // Header kicker
      ctx.fillStyle = '#64748B';
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('NEW IN CATALOG', W / 2, 92);

      // Large photo box
      const imgX = 72;
      const imgY = 164;
      const imgW = W - 144;
      const imgH = 1040;

      ctx.save();
      drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 44);
      ctx.clip();
      if (imageObj) {
        drawCoverImage(ctx, imageObj, imgX, imgY, imgW, imgH);
      } else {
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(imgX, imgY, imgW, imgH);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Upload a product photo', W / 2, imgY + imgH / 2 - 20);
        ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Vertical 9:16 Status · 1080 × 1920 px', W / 2, imgY + imgH / 2 + 28);
      }
      ctx.restore();

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 44);
      ctx.stroke();

      // Product Name centered below photo
      let cursorY = 1270;
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 62px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const nameLines = wrapText(ctx, safeName, W - 140, 2);
      nameLines.forEach((line) => {
        ctx.fillText(line, W / 2, cursorY);
        cursorY += 74;
      });

      if (safeTagline) {
        cursorY += 12;
        ctx.fillStyle = '#475569';
        ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
        const tagLines = wrapText(ctx, safeTagline, W - 160, 2);
        tagLines.forEach((line) => {
          ctx.fillText(line, W / 2, cursorY);
          cursorY += 44;
        });
      }

      // Prominent Price Block
      const priceBoxY = 1525;
      ctx.font = '800 68px "Plus Jakarta Sans", sans-serif';
      const pw = Math.max(380, ctx.measureText(formattedPrice).width + 120);
      ctx.fillStyle = accent;
      drawRoundedRect(ctx, (W - pw) / 2, priceBoxY, pw, 126, 28);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formattedPrice, W / 2, priceBoxY + 65);

      // Footer WhatsApp contact pill
      const footY = 1718;
      ctx.fillStyle = '#0F172A';
      drawRoundedRect(ctx, 72, footY, W - 144, 114, 28);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(safeHandle, W / 2, footY + 58);
    }
  }, [imageObj, template, productName, price, currency, tagline, handle, accent]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = sanitizeFilename(productName, 'product-card');
    const suffix = template === 'square' ? '1x1' : '9x16-status';
    downloadDataUrl(canvas.toDataURL('image/png'), `${base}-${suffix}.png`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls column */}
      <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-semibold text-zinc-950">1. Product Photo</label>
            <button
              type="button"
              onClick={handleUseSample}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Use Sample Photo</span>
            </button>
          </div>
          <DropZone
            compact
            accept="image/*"
            validateFile={isImageFile}
            onValidationError={setUploadError}
            onFiles={handleFile}
            error={uploadError}
            title={imageName ? `Replace photo (${imageName})` : 'Drop product photo here'}
            subtitle="PNG, JPG, or WebP · Stays in your browser"
          />
          {imageObj && (
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5 truncate">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isUsingSample ? 'Sample product loaded' : imageName}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setImageObj(null);
                  setImageName('');
                  setIsUsingSample(false);
                }}
                className="inline-flex items-center gap-1 text-zinc-500 hover:text-rose-600 font-medium cursor-pointer shrink-0 ml-2"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Template selector */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-zinc-950">2. Card Template</label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'square', title: 'Square 1:1 Post', size: '1080 × 1080' },
              { id: 'status', title: 'Vertical 9:16 Status', size: '1080 × 1920' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTemplate(opt.id)}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  template === opt.id
                    ? 'border-zinc-950 bg-zinc-100 text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-200'
                }`}
              >
                <div className="text-xs font-bold">{opt.title}</div>
                <div className="text-[11px] font-mono text-zinc-500 mt-0.5 tabular-nums">
                  {opt.size} px
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Product details */}
        <div className="space-y-3.5 pt-1 border-t border-zinc-100">
          <div>
            <label htmlFor="wa-product-name" className="block text-xs font-semibold text-zinc-700 mb-1">
              Product Name
            </label>
            <input
              id="wa-product-name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Classic Leather Tote Bag"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="wa-currency" className="block text-xs font-semibold text-zinc-700 mb-1">
                Currency
              </label>
              <select
                id="wa-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 bg-white focus:border-zinc-950 focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.symbol}>
                    {c.symbol} {c.code}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label htmlFor="wa-price" className="block text-xs font-semibold text-zinc-700 mb-1">
                Price
              </label>
              <input
                id="wa-price"
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="28,500"
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm font-mono tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="wa-tagline" className="block text-xs font-semibold text-zinc-700 mb-1">
              Short Tagline
            </label>
            <input
              id="wa-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Free delivery · Limited stock"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wa-handle" className="block text-xs font-semibold text-zinc-700 mb-1">
              Seller Phone / WhatsApp Handle
            </label>
            <input
              id="wa-handle"
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="WhatsApp: +234 800 123 4567"
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-zinc-700 mb-1.5">
              Accent Color
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => setAccent(a.value)}
                  aria-label={a.name}
                  title={a.name}
                  className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                    accent === a.value ? 'border-zinc-950 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: a.value }}
                />
              ))}
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                aria-label="Custom accent color"
                className="w-7 h-7 rounded-md border border-zinc-200 cursor-pointer p-0 bg-transparent"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download PNG ({template === 'square' ? '1080×1080' : '1080×1920'})</span>
        </button>
      </div>

      {/* Live Canvas preview */}
      <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 flex flex-col items-center gap-4">
        <div className="w-full flex items-center justify-between text-xs text-zinc-500">
          <span className="font-semibold text-zinc-700">Live Canvas Preview</span>
          <span className="font-mono tabular-nums">
            {template === 'square' ? '1080 × 1080 px (1:1)' : '1080 × 1920 px (9:16)'}
          </span>
        </div>

        <div className="w-full bg-zinc-100 rounded-xl p-4 sm:p-6 flex items-center justify-center border border-zinc-200/70">
          <canvas
            ref={canvasRef}
            className={`rounded-lg shadow-md bg-white max-w-full h-auto ${
              template === 'square' ? 'max-h-[540px]' : 'max-h-[620px]'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
