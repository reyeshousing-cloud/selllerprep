import {
  Smartphone,
  FileSpreadsheet,
  Percent,
  Tag,
  Maximize2,
  Minimize2,
  Truck,
  ScanBarcode,
  Receipt,
  Package,
} from 'lucide-react';

const ICON_MAP = {
  Smartphone,
  FileSpreadsheet,
  Percent,
  Tag,
  Maximize2,
  Minimize2,
  Truck,
  ScanBarcode,
  Receipt,
  Package,
};

export default function ToolIcon({ name, className = 'w-5 h-5', strokeWidth = 1.9 }) {
  const Component = ICON_MAP[name] || Package;
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
