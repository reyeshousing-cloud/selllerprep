import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import { CURRENCIES } from '../../data/tools.js';
import {
  formatReceiptMoney,
  isImageFile,
  loadImageFromFile,
  sanitizeFilename,
} from '../../utils/fileHelpers.js';

// Built-in jsPDF Helvetica supports Latin-1 ($, £, €). Use ISO codes for ₦ and ₹ so glyphs never corrupt.
function pdfMoney(value, currencySymbol) {
  const safePrefix =
    currencySymbol === '₦'
      ? 'NGN '
      : currencySymbol === '₹'
      ? 'INR '
      : currencySymbol;
  const num = Number(value) || 0;
  return `${safePrefix}${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function InvoiceReceiptTool() {
  const [businessName, setBusinessName] = useState('Kemi Home Goods');
  const [businessContact, setBusinessContact] = useState('14 Admiralty Way, Lagos · orders@kemihome.co');
  const [customerName, setCustomerName] = useState('Daniel Mensah');
  const [customerContact, setCustomerContact] = useState('+234 809 221 7740 · Ikeja, Lagos');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-019');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [currency, setCurrency] = useState('$');
  const [taxRate, setTaxRate] = useState(7.5);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Thank you for your order! Goods sold in good condition are eligible for exchange within 7 days.');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [logoError, setLogoError] = useState('');

  const [items, setItems] = useState([
    { id: 1, name: 'Handwoven Cotton Throw Blanket', qty: 2, unitPrice: 38.0 },
    { id: 2, name: 'Ceramic Espresso Cup Set (4 pcs)', qty: 1, unitPrice: 29.5 },
    { id: 3, name: 'Express City Delivery', qty: 1, unitPrice: 6.0 },
  ]);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
      0
    );
    const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
    const taxable = Math.max(0, subtotal - safeDiscount);
    const taxAmount = (taxable * (Number(taxRate) || 0)) / 100;
    const grandTotal = taxable + taxAmount;
    return { subtotal, safeDiscount, taxAmount, grandTotal };
  }, [items, taxRate, discount]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isImageFile(file)) {
      setLogoError('Please choose a valid PNG, JPG, or WebP logo file.');
      return;
    }
    try {
      const { img } = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      setLogoDataUrl(canvas.toDataURL('image/png'));
      setLogoError('');
    } catch (err) {
      setLogoError(err.message);
    }
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), name: '', qty: 1, unitPrice: 0 },
    ]);
  };

  const updateItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (id) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = 210;
    const m = 18;
    let y = 20;

    // Optional Logo (always normalized to PNG with preserved aspect ratio)
    if (logoDataUrl) {
      try {
        const props = doc.getImageProperties(logoDataUrl);
        const maxW = 26;
        const maxH = 20;
        const ratio = Math.min(maxW / props.width, maxH / props.height);
        const lw = props.width * ratio;
        const lh = props.height * ratio;
        doc.addImage(logoDataUrl, 'PNG', m, y - 3, lw, lh);
      } catch {
        // Proceed without crashing if unsupported logo format
      }
    }

    const brandX = logoDataUrl ? m + 30 : m;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(businessName || 'Your Business', brandX, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const contactLines = doc.splitTextToSize(businessContact || '', 92);
    doc.text(contactLines, brandX, y + 10);

    // Right side RECEIPT / INVOICE title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(16, 185, 129);
    doc.text('RECEIPT', W - m, y + 4, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Invoice #: ${invoiceNumber || 'INV-001'}`, W - m, y + 11, { align: 'right' });
    doc.text(`Date: ${invoiceDate || ''}`, W - m, y + 16.5, { align: 'right' });

    y = 50;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(m, y, W - m, y);

    // Bill To
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('BILL TO', m, y);

    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(customerName || 'Customer', m, y);

    if (customerContact) {
      y += 5.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(customerContact, m, y);
    }

    // Table Header
    y += 14;
    doc.setFillColor(15, 23, 42);
    doc.rect(m, y, W - m * 2, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('ITEM DESCRIPTION', m + 4, y + 6);
    doc.text('QTY', 124, y + 6, { align: 'right' });
    doc.text('UNIT PRICE', 156, y + 6, { align: 'right' });
    doc.text('AMOUNT', W - m - 4, y + 6, { align: 'right' });

    y += 9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);

    items.forEach((item, idx) => {
      const qty = Number(item.qty) || 0;
      const unit = Number(item.unitPrice) || 0;
      const lineTotal = qty * unit;
      const nameLines = doc.splitTextToSize(item.name || `Item ${idx + 1}`, 92);
      const rowH = Math.max(9, nameLines.length * 5 + 4);

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(m, y, W - m * 2, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(m, y + rowH, W - m, y + rowH);

      doc.text(nameLines, m + 4, y + 6);
      doc.text(String(qty), 124, y + 6, { align: 'right' });
      doc.text(pdfMoney(unit, currency), 156, y + 6, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(pdfMoney(lineTotal, currency), W - m - 4, y + 6, { align: 'right' });
      doc.setFont('helvetica', 'normal');

      y += rowH;
    });

    // Totals block
    y += 10;
    const labelX = 148;
    const valX = W - m - 4;

    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Subtotal', labelX, y, { align: 'right' });
    doc.setTextColor(15, 23, 42);
    doc.text(pdfMoney(totals.subtotal, currency), valX, y, { align: 'right' });

    if (totals.safeDiscount > 0) {
      y += 6.5;
      doc.setTextColor(71, 85, 105);
      doc.text('Discount', labelX, y, { align: 'right' });
      doc.setTextColor(220, 38, 38);
      doc.text(`-${pdfMoney(totals.safeDiscount, currency)}`, valX, y, { align: 'right' });
    }

    y += 6.5;
    doc.setTextColor(71, 85, 105);
    doc.text(`Tax (${Number(taxRate) || 0}%)`, labelX, y, { align: 'right' });
    doc.setTextColor(15, 23, 42);
    doc.text(pdfMoney(totals.taxAmount, currency), valX, y, { align: 'right' });

    y += 4;
    doc.setFillColor(236, 253, 245);
    doc.rect(116, y, W - m - 116, 12, 'F');
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.rect(116, y, W - m - 116, 12);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(6, 78, 59);
    doc.text('TOTAL', labelX, y + 7.8, { align: 'right' });
    doc.text(pdfMoney(totals.grandTotal, currency), valX, y + 7.8, { align: 'right' });

    // Footer notes
    if (notes.trim()) {
      y += 28;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(m, y, W - m, y);
      y += 7;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text('NOTES / TERMS', m, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(doc.splitTextToSize(notes, W - m * 2), m, y);
    }

    const base = sanitizeFilename(invoiceNumber, 'receipt');
    doc.save(`${base}.pdf`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form Column */}
      <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
        {/* Business + Logo */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-950">Your Business</h2>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{logoDataUrl ? 'Change Logo' : 'Upload Logo (optional)'}</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>

          {logoError && <p className="text-xs text-rose-600">{logoError}</p>}

          {logoDataUrl && (
            <div className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-50 border border-zinc-200">
              <img src={logoDataUrl} alt="Business logo" className="w-10 h-10 object-contain rounded" />
              <span className="text-xs text-zinc-600 flex-1 inline-flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                Logo attached
              </span>
              <button
                type="button"
                onClick={() => setLogoDataUrl('')}
                className="text-xs font-medium text-zinc-500 hover:text-rose-600 cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}

          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Business / Store Name"
            className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
          <input
            type="text"
            value={businessContact}
            onChange={(e) => setBusinessContact(e.target.value)}
            placeholder="Address, phone, or email"
            className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        {/* Customer & Meta */}
        <div className="space-y-3 pt-3 border-t border-zinc-100">
          <h2 className="text-sm font-semibold text-zinc-950">Customer &amp; Invoice Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <input
              type="text"
              value={customerContact}
              onChange={(e) => setCustomerContact(e.target.value)}
              placeholder="Customer Phone / Address"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="INV-001"
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm font-mono text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-zinc-200 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.symbol}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>
          </div>
          {(currency === '₦' || currency === '₹') && (
            <p className="text-[11px] text-zinc-500">
              Note: PDF exports use <span className="font-mono">{currency === '₦' ? 'NGN' : 'INR'}</span> so amounts print cleanly on every PDF viewer.
            </p>
          )}
        </div>

        {/* Dynamic Line Items */}
        <div className="space-y-3 pt-3 border-t border-zinc-100">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-950">Line Items</h2>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-950 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Item
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                  placeholder="Item name"
                  className="col-span-6 px-2.5 py-2 rounded-lg border border-zinc-200 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                  aria-label="Quantity"
                  className="col-span-2 px-2 py-2 rounded-lg border border-zinc-200 text-xs font-mono tabular-nums text-right text-zinc-950 focus:border-zinc-950 focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)}
                  aria-label="Unit price"
                  className="col-span-3 px-2 py-2 rounded-lg border border-zinc-200 text-xs font-mono tabular-nums text-right text-zinc-950 focus:border-zinc-950 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={items.length === 1}
                  aria-label="Remove item"
                  className="col-span-1 flex items-center justify-center p-1.5 text-zinc-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tax, Discount, Notes */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <label htmlFor="inv-tax" className="block text-xs font-semibold text-zinc-700 mb-1">
              Tax (%)
            </label>
            <input
              id="inv-tax"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm font-mono tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="inv-discount" className="block text-xs font-semibold text-zinc-700 mb-1">
              Discount ({currency})
            </label>
            <input
              id="inv-discount"
              type="number"
              min={0}
              step="0.5"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm font-mono tabular-nums text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="inv-notes" className="block text-xs font-semibold text-zinc-700 mb-1">
            Footer Note / Return Policy
          </label>
          <textarea
            id="inv-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download PDF Receipt</span>
        </button>
      </div>

      {/* Live Receipt Preview */}
      <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span className="font-semibold text-zinc-700">Live Receipt Preview</span>
          <span className="font-mono tabular-nums">A4 · 210 × 297 mm</span>
        </div>

        <div className="bg-zinc-100 rounded-xl p-4 sm:p-6 border border-zinc-200/70">
          <div className="bg-white border border-zinc-200 shadow-sm rounded-sm p-6 sm:p-8 space-y-6 text-zinc-950">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-zinc-200">
              <div className="flex items-start gap-3">
                {logoDataUrl && (
                  <img
                    src={logoDataUrl}
                    alt="Store logo"
                    className="w-12 h-12 object-contain rounded shrink-0"
                  />
                )}
                <div>
                  <div className="text-lg font-extrabold tracking-tight text-zinc-950">
                    {businessName || 'Your Business'}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5 leading-relaxed max-w-[220px]">
                    {businessContact}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-extrabold tracking-wide text-emerald-600">RECEIPT</div>
                <div className="text-xs font-mono text-zinc-700 mt-1">{invoiceNumber}</div>
                <div className="text-[11px] font-mono text-zinc-500 tabular-nums">{invoiceDate}</div>
              </div>
            </div>

            {/* Bill To */}
            <div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-zinc-400">
                Bill To
              </div>
              <div className="text-sm font-bold text-zinc-950 mt-1">
                {customerName || 'Customer'}
              </div>
              {customerContact && (
                <div className="text-xs text-zinc-600 mt-0.5">{customerContact}</div>
              )}
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-zinc-950 text-white">
                    <th className="py-2 px-3 text-left font-semibold">Item</th>
                    <th className="py-2 px-2 text-right font-semibold">Qty</th>
                    <th className="py-2 px-2 text-right font-semibold">Price</th>
                    <th className="py-2 px-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {items.map((item, idx) => {
                    const amount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                    return (
                      <tr key={item.id} className={idx % 2 === 1 ? 'bg-zinc-50' : ''}>
                        <td className="py-2.5 px-3 text-zinc-800">{item.name || `Item ${idx + 1}`}</td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-zinc-600">
                          {item.qty}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-zinc-600 whitespace-nowrap">
                          {formatReceiptMoney(item.unitPrice, currency)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-zinc-950 whitespace-nowrap">
                          {formatReceiptMoney(amount, currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-full max-w-[240px] space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-zinc-950">
                    {formatReceiptMoney(totals.subtotal, currency)}
                  </span>
                </div>
                {totals.safeDiscount > 0 && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums text-rose-600">
                      -{formatReceiptMoney(totals.safeDiscount, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Tax ({Number(taxRate) || 0}%)</span>
                  <span className="font-mono tabular-nums text-zinc-950">
                    {formatReceiptMoney(totals.taxAmount, currency)}
                  </span>
                </div>
                <div className="flex justify-between items-center bg-emerald-50 border border-emerald-400 px-3 py-2 rounded text-sm font-bold text-emerald-950">
                  <span>TOTAL</span>
                  <span className="font-mono tabular-nums">
                    {formatReceiptMoney(totals.grandTotal, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {notes.trim() && (
              <div className="pt-4 border-t border-zinc-200 text-[11px] text-zinc-500 leading-relaxed">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Notes / Terms
                </span>
                {notes}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
