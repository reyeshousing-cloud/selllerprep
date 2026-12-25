import { useEffect, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import JsBarcode from 'jsbarcode';
import Papa from 'papaparse';
import { Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import DropZone from '../DropZone.jsx';
import { isCsvFile, sanitizeFilename } from '../../utils/fileHelpers.js';

function makeBarcodeDataUrl(value) {
  const safeVal = String(value || 'ORD-1001').trim() || 'ORD-1001';
  const canvas = document.createElement('canvas');
  try {
    JsBarcode(canvas, safeVal, {
      format: 'CODE128',
      lineColor: '#0F172A',
      width: 2.4,
      height: 62,
      displayValue: true,
      fontSize: 15,
      font: 'monospace',
      margin: 6,
      background: '#FFFFFF',
    });
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function drawLabelPageOnPdf(doc, data) {
  // 4 x 6 inches (portrait) — units: 'in'
  const W = 4;
  const H = 6;
  const m = 0.16;

  // Outer crisp thermal border
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.02);
  doc.rect(m, m, W - m * 2, H - m * 2);

  // Header band: Carrier + Weight
  doc.setFillColor(15, 23, 42);
  doc.rect(m, m, W - m * 2, 0.62, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text((data.carrier || 'STANDARD SHIPPING').toUpperCase().slice(0, 22), m + 0.14, m + 0.37);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(data.weight ? `WT: ${data.weight}` : 'WT: 1.0 kg', W - m - 0.14, m + 0.36, {
    align: 'right',
  });

  // FROM section
  let y = m + 0.85;
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('FROM / SENDER:', m + 0.14, y);
  y += 0.18;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(data.senderName || 'Sender Name', m + 0.14, y);
  y += 0.16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const fromLines = doc.splitTextToSize(data.senderAddress || '', W - m * 2 - 0.28);
  doc.text(fromLines.slice(0, 2), m + 0.14, y);
  y += fromLines.slice(0, 2).length * 0.14 + 0.04;
  if (data.senderPhone) {
    doc.text(`Tel: ${data.senderPhone}`, m + 0.14, y);
  }

  // Divider
  const toBoxY = 2.02;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.015);
  doc.line(m, toBoxY, W - m, toBoxY);

  // SHIP TO section (large & bold for couriers)
  let ty = toBoxY + 0.24;
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('SHIP TO / RECEIVER:', m + 0.14, ty);
  ty += 0.25;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const rNameLines = doc.splitTextToSize(data.receiverName || 'Receiver Name', W - m * 2 - 0.28);
  doc.text(rNameLines.slice(0, 2), m + 0.14, ty);
  ty += rNameLines.slice(0, 2).length * 0.24;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const addrLines = doc.splitTextToSize(data.receiverAddress || '', W - m * 2 - 0.28);
  doc.text(addrLines.slice(0, 4), m + 0.14, ty);
  ty += addrLines.slice(0, 4).length * 0.19 + 0.08;

  if (data.receiverPhone) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(`Tel: ${data.receiverPhone}`, m + 0.14, ty);
  }

  // Divider before Order ID & Notes
  const midY = 3.72;
  doc.setLineWidth(0.015);
  doc.line(m, midY, W - m, midY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('ORDER ID:', m + 0.14, midY + 0.22);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(data.orderId || 'ORD-1001', m + 0.92, midY + 0.23);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('DATE:', W - m - 1.1, midY + 0.22);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(new Date().toISOString().slice(0, 10), W - m - 0.14, midY + 0.22, { align: 'right' });

  // Package Note
  if (data.note) {
    doc.setFillColor(248, 250, 252);
    doc.rect(m + 0.12, midY + 0.34, W - m * 2 - 0.24, 0.56, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.01);
    doc.rect(m + 0.12, midY + 0.34, W - m * 2 - 0.24, 0.56);

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('PACKAGE NOTE:', m + 0.2, midY + 0.51);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const noteLines = doc.splitTextToSize(data.note, W - m * 2 - 0.42);
    doc.text(noteLines.slice(0, 2), m + 0.2, midY + 0.67);
  }

  // Bottom Barcode Zone
  const bcY = 4.74;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.015);
  doc.line(m, bcY, W - m, bcY);

  const bcImg = makeBarcodeDataUrl(data.orderId || 'ORD-1001');
  if (bcImg) {
    doc.addImage(bcImg, 'PNG', m + 0.24, bcY + 0.12, W - m * 2 - 0.48, 0.86);
  }
}

export default function ShippingLabelTool() {
  const previewBarcodeRef = useRef(null);
  const [form, setForm] = useState({
    carrier: 'Express Courier',
    senderName: 'Lagos Streetwear Co.',
    senderAddress: '14 Admiralty Way, Lekki Phase 1, Lagos',
    senderPhone: '+234 800 555 0199',
    receiverName: 'Amaka Okafor',
    receiverAddress: '27 Wuse II Crescent, Near Banex Plaza, Abuja FCT',
    receiverPhone: '+234 803 444 9821',
    orderId: 'SP-2026-1048',
    weight: '1.2 kg',
    note: 'Handle with care · Call buyer 15 mins before delivery',
  });

  const [csvOrders, setCsvOrders] = useState([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [selectedOrderIdx, setSelectedOrderIdx] = useState(0);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (!previewBarcodeRef.current) return;
    try {
      JsBarcode(previewBarcodeRef.current, String(form.orderId || 'ORD-1001').trim() || 'ORD-1001', {
        format: 'CODE128',
        lineColor: '#0F172A',
        width: 2,
        height: 50,
        displayValue: true,
        fontSize: 13,
        font: 'monospace',
        margin: 4,
      });
    } catch {
      // Ignore invalid barcode characters
    }
  }, [form.orderId]);

  const mapCsvRowToOrder = (row) => {
    const keys = Object.keys(row);
    const find = (regex) => {
      const k = keys.find((key) => regex.test(key.toLowerCase()));
      return k ? String(row[k] ?? '').trim() : '';
    };
    return {
      orderId: find(/order|id|ref|invoice|waybill/) || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      receiverName: find(/receiver|customer|name|recipient|buyer|to/) || 'Customer',
      receiverAddress: find(/address|street|location|city|dest/) || '',
      receiverPhone: find(/phone|tel|mobile|whatsapp|contact/) || '',
      weight: find(/weight|wt|kg|lbs/) || '1.0 kg',
      note: find(/note|comment|instruction|item|product/) || '',
    };
  };

  const handleCsvUpload = (files) => {
    const file = files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = Papa.parse(String(reader.result || ''), {
        header: true,
        skipEmptyLines: true,
      });
      if (!parsed.data || parsed.data.length === 0) {
        setUploadError('No order rows found in this CSV.');
        return;
      }
      const mapped = parsed.data.map(mapCsvRowToOrder);
      setCsvOrders(mapped);
      setCsvFileName(file.name);
      setSelectedOrderIdx(0);
      setForm((prev) => ({ ...prev, ...mapped[0] }));
      setUploadError('');
    };
    reader.readAsText(file);
  };

  const handleDownloadSinglePdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'in', format: [4, 6] });
    drawLabelPageOnPdf(doc, form);
    const name = sanitizeFilename(form.orderId, 'shipping-label');
    doc.save(`waybill-${name}-4x6.pdf`);
  };

  const handleDownloadBatchPdf = () => {
    if (csvOrders.length === 0) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'in', format: [4, 6] });
    csvOrders.forEach((order, idx) => {
      if (idx > 0) doc.addPage([4, 6], 'portrait');
      drawLabelPageOnPdf(doc, {
        ...form,
        ...order,
      });
    });
    doc.save(`waybills-batch-${csvOrders.length}-labels-4x6.pdf`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form Column */}
      <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
        {/* Optional CSV upload */}
        <div className="space-y-2.5 pb-4 border-b border-zinc-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-950">
              Optional: Autofill from Order CSV
            </span>
            {csvOrders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCsvOrders([]);
                  setCsvFileName('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Clear CSV
              </button>
            )}
          </div>

          {csvOrders.length === 0 ? (
            <DropZone
              compact
              accept=".csv,text/csv"
              validateFile={isCsvFile}
              onValidationError={setUploadError}
              onFiles={handleCsvUpload}
              error={uploadError}
              title="Drop an orders CSV (optional)"
              subtitle="Columns like Order ID, Name, Address, Phone, Weight autofill instantly"
            />
          ) : (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0 text-xs text-emerald-900 font-medium">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">
                  {csvFileName} ({csvOrders.length} orders)
                </span>
              </div>
              <select
                value={selectedOrderIdx}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setSelectedOrderIdx(idx);
                  setForm((prev) => ({ ...prev, ...csvOrders[idx] }));
                }}
                className="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-white text-xs text-zinc-950"
              >
                {csvOrders.map((o, i) => (
                  <option key={i} value={i}>
                    #{i + 1}: {o.orderId} — {o.receiverName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Sender */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-950">Sender Details (From)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={form.senderName}
              onChange={(e) => updateField('senderName', e.target.value)}
              placeholder="Sender / Store Name"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <input
              type="text"
              value={form.senderPhone}
              onChange={(e) => updateField('senderPhone', e.target.value)}
              placeholder="Sender Phone"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={form.senderAddress}
            onChange={(e) => updateField('senderAddress', e.target.value)}
            placeholder="Sender Address"
            className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        {/* Receiver */}
        <div className="space-y-3 pt-3 border-t border-zinc-100">
          <h2 className="text-sm font-semibold text-zinc-950">Receiver Details (Ship To)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={form.receiverName}
              onChange={(e) => updateField('receiverName', e.target.value)}
              placeholder="Customer Name"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <input
              type="text"
              value={form.receiverPhone}
              onChange={(e) => updateField('receiverPhone', e.target.value)}
              placeholder="Customer Phone"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>
          <textarea
            rows={2}
            value={form.receiverAddress}
            onChange={(e) => updateField('receiverAddress', e.target.value)}
            placeholder="Full delivery address"
            className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        {/* Parcel details */}
        <div className="space-y-3 pt-3 border-t border-zinc-100">
          <h2 className="text-sm font-semibold text-zinc-950">Order &amp; Parcel Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={form.orderId}
              onChange={(e) => updateField('orderId', e.target.value)}
              placeholder="Order ID"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm font-mono text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <input
              type="text"
              value={form.weight}
              onChange={(e) => updateField('weight', e.target.value)}
              placeholder="Weight (e.g. 1.2 kg)"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <input
              type="text"
              value={form.carrier}
              onChange={(e) => updateField('carrier', e.target.value)}
              placeholder="Service / Carrier"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={form.note}
            onChange={(e) => updateField('note', e.target.value)}
            placeholder="Package note (e.g. Fragile, COD amount, call on arrival)"
            className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleDownloadSinglePdf}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download 4×6 PDF</span>
          </button>

          {csvOrders.length > 1 && (
            <button
              type="button"
              onClick={handleDownloadBatchPdf}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>All {csvOrders.length} Labels</span>
            </button>
          )}
        </div>
      </div>

      {/* Live 4x6 Thermal Label Preview */}
      <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 flex flex-col items-center gap-4">
        <div className="w-full flex items-center justify-between text-xs text-zinc-500">
          <span className="font-semibold text-zinc-700">Live 4×6 Inch Label Preview</span>
          <span className="font-mono tabular-nums">101.6 × 152.4 mm</span>
        </div>

        <div className="w-full bg-zinc-100 rounded-xl p-5 sm:p-8 flex items-center justify-center border border-zinc-200/70">
          <div className="w-full max-w-[360px] aspect-[2/3] bg-white border-2 border-zinc-950 shadow-md flex flex-col overflow-hidden text-zinc-950">
            {/* Carrier Bar */}
            <div className="bg-zinc-950 text-white px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-wide uppercase truncate">
                {form.carrier || 'STANDARD SHIPPING'}
              </span>
              <span className="text-[11px] font-mono tabular-nums shrink-0">
                WT: {form.weight || '1.0 kg'}
              </span>
            </div>

            {/* From */}
            <div className="px-4 py-3 border-b-2 border-zinc-950 text-[11px] leading-snug">
              <div className="text-[9px] font-bold tracking-wider text-zinc-500 uppercase mb-0.5">
                From / Sender:
              </div>
              <div className="font-bold text-zinc-950">{form.senderName || 'Sender Name'}</div>
              <div className="text-zinc-700">{form.senderAddress}</div>
              {form.senderPhone && (
                <div className="font-mono text-zinc-800 mt-0.5">Tel: {form.senderPhone}</div>
              )}
            </div>

            {/* Ship To */}
            <div className="px-4 py-4 flex-1 border-b-2 border-zinc-950">
              <div className="text-[9px] font-bold tracking-wider text-zinc-500 uppercase mb-1">
                Ship To / Receiver:
              </div>
              <div className="text-lg font-extrabold leading-tight text-zinc-950">
                {form.receiverName || 'Receiver Name'}
              </div>
              <div className="text-sm text-zinc-800 mt-1.5 leading-snug">
                {form.receiverAddress}
              </div>
              {form.receiverPhone && (
                <div className="text-xs font-mono font-bold text-zinc-950 mt-2">
                  Tel: {form.receiverPhone}
                </div>
              )}
            </div>

            {/* Order ID + Note */}
            <div className="px-4 py-2.5 border-b-2 border-zinc-950 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <div>
                  <span className="text-[9px] font-bold text-zinc-500 uppercase mr-1">Order:</span>
                  <span className="font-mono font-bold text-zinc-950">{form.orderId || 'ORD-1001'}</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-600 tabular-nums">
                  {new Date().toISOString().slice(0, 10)}
                </span>
              </div>
              {form.note && (
                <div className="bg-zinc-50 border border-zinc-200 px-2.5 py-1.5 text-[10px] text-zinc-700 leading-tight">
                  <span className="font-bold uppercase text-[8.5px] text-zinc-500 block">
                    Package Note:
                  </span>
                  {form.note}
                </div>
              )}
            </div>

            {/* Barcode */}
            <div className="px-4 py-3 flex items-center justify-center bg-white">
              <canvas ref={previewBarcodeRef} className="max-w-full h-auto max-h-20" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
