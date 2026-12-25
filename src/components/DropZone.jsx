import { useRef, useState } from 'react';
import { AlertCircle, Upload } from 'lucide-react';

export default function DropZone({
  onFiles,
  accept,
  multiple = false,
  title = 'Drop your file here, or click to browse',
  subtitle = 'Processed 100% locally in your browser',
  error = '',
  compact = false,
  validateFile,
  onValidationError,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFileList = (fileList) => {
    const allFiles = Array.from(fileList || []);
    if (allFiles.length === 0) return;

    if (validateFile) {
      const valid = [];
      const rejected = [];
      for (const file of allFiles) {
        if (validateFile(file)) {
          valid.push(file);
        } else {
          rejected.push(file.name);
        }
      }
      if (rejected.length > 0 && onValidationError) {
        onValidationError(
          `Unsupported file${rejected.length > 1 ? 's' : ''}: ${rejected.slice(0, 3).join(', ')}${
            rejected.length > 3 ? ` (+${rejected.length - 3} more)` : ''
          }.`
        );
      } else if (onValidationError) {
        onValidationError('');
      }
      if (valid.length > 0) {
        onFiles(multiple ? valid : [valid[0]]);
      }
      return;
    }

    if (onValidationError) onValidationError('');
    onFiles(multiple ? allFiles : [allFiles[0]]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processFileList(e.dataTransfer?.files);
  };

  const handleChange = (e) => {
    processFileList(e.target.files);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative w-full rounded-xl border border-dashed text-center transition-colors cursor-pointer select-none ${
          compact ? 'px-4 py-5' : 'px-6 py-11'
        } ${
          isDragging
            ? 'border-zinc-950 bg-zinc-100'
            : error
            ? 'border-rose-400 bg-rose-50/40'
            : 'border-zinc-300 bg-[#FAFAFA] hover:border-zinc-950 hover:bg-zinc-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-2.5">
          <div
            className={`rounded-lg flex items-center justify-center transition-colors ${
              compact ? 'w-9 h-9' : 'w-10 h-10'
            } ${
              isDragging
                ? 'bg-zinc-950 text-white'
                : error
                ? 'bg-rose-100 text-rose-600'
                : 'bg-white border border-zinc-200 text-zinc-700'
            }`}
          >
            <Upload className={compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'} aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <p className={`${compact ? 'text-[13px]' : 'text-[14px]'} font-semibold text-zinc-950`}>
              {title}
            </p>
            <p className="text-[12px] text-zinc-500">{subtitle}</p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
