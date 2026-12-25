export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export function sanitizeFilename(name, fallback = 'file') {
  const cleaned = String(name || '')
    .trim()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return cleaned || fallback;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadTextFile(text, filename, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([text], { type: mime });
  downloadBlob(blob, filename);
}

export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve({ img, dataUrl: reader.result });
      img.onerror = () => reject(new Error(`Could not decode image "${file.name}".`));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error(`Could not read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function isImageFile(file) {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name || '');
}

export function isCsvFile(file) {
  if (!file) return false;
  const name = (file.name || '').toLowerCase();
  return (
    name.endsWith('.csv') ||
    file.type === 'text/csv' ||
    file.type === 'application/vnd.ms-excel'
  );
}

export function parseNumericValue(raw) {
  if (raw === null || raw === undefined) return NaN;
  const str = String(raw).trim();
  if (!str) return NaN;
  // Strip currency symbols, letters, spaces, and thousands commas
  let cleaned = str.replace(/[^0-9.,-]/g, '');
  if (!cleaned) return NaN;

  // Handle European decimal comma (e.g. "1.299,50" or "45,99")
  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  } else if (lastComma > -1) {
    const parts = cleaned.split(',');
    if (parts.length === 2 && parts[1].length <= 2) {
      cleaned = cleaned.replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  }

  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export function detectPriceColumn(columns) {
  if (!Array.isArray(columns) || columns.length === 0) return '';
  const patterns = [
    /^variant price$/i,
    /^regular price$/i,
    /^sale price$/i,
    /^price$/i,
    /^unit price$/i,
    /price/i,
    /cost/i,
    /amount/i,
  ];
  for (const pattern of patterns) {
    const match = columns.find((col) => pattern.test(String(col).trim()));
    if (match) return match;
  }
  return columns[0];
}

export function formatMoney(value, symbol = '$') {
  const num = Number(value) || 0;
  return `${symbol}${num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatReceiptMoney(value, symbol = '$') {
  const num = Number(value) || 0;
  return `${symbol}${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
