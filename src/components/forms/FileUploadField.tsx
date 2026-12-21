import { useRef, useState } from 'react';
import { FileText, Trash2, UploadCloud } from 'lucide-react';
import { UPLOAD_RULES } from '../../data/quotationOptions';
import { formatFileSize } from '../../utils/format';
import { validateSelectedFiles } from '../../validations/forms';

interface FileUploadFieldProps {
  id: string;
  label: string;
  hint?: string;
  files: File[];
  onChange: (files: File[]) => void;
}

export function FileUploadField({ id, label, hint, files, onChange }: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  function handleSelect(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    const result = validateSelectedFiles(files, incoming);
    setErrors(result.errors);
    onChange(result.accepted);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  function removeFile(index: number) {
    const next = files.filter((_, idx) => idx !== index);
    onChange(next);
    setErrors([]);
  }

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-bold text-[#0B1220]">
          {label}
        </label>
        <span className="text-xs text-[#5A6578] font-mono tabular-nums">
          {files.length}/{UPLOAD_RULES.maxFiles} files · {formatFileSize(totalSize)} / 25 MB
        </span>
      </div>

      <div className="border border-dashed border-[#B7C4D4] bg-[#F5F6F8] rounded-2xl px-5 py-6 text-center hover:border-[#0B1220] transition-colors">
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept={UPLOAD_RULES.acceptString}
          onChange={(e) => handleSelect(e.target.files)}
          className="sr-only"
        />
        <UploadCloud className="w-6 h-6 text-[#0B1220] mx-auto mb-2" aria-hidden="true" />
        <p className="text-sm text-[#0B1220]">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-semibold text-[#0B1220] underline underline-offset-4 hover:text-[#8A5F0E] cursor-pointer"
          >
            Choose files
          </button>{' '}
          <span className="text-[#5A6578]">(optional)</span>
        </p>
        <p className="text-xs text-[#5A6578] mt-1">
          {hint || 'PDF, JPG, PNG, WebP, DOC, DOCX, XLS, XLSX · Max 10 MB per file, 5 files, 25 MB total.'}
        </p>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="space-y-1">
          {errors.map((err) => (
            <p key={err} className="text-xs text-[#B91C1C]">
              {err}
            </p>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <ul className="space-y-2 pt-1">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center justify-between gap-3 px-3.5 py-2 bg-white border border-[#E2E6EC] rounded text-sm"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-[#8A5F0E] shrink-0" aria-hidden="true" />
                <span className="truncate text-[#0B1220] font-medium">{file.name}</span>
                <span className="text-xs text-[#5A6578] font-mono tabular-nums shrink-0">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                aria-label={`Remove ${file.name}`}
                className="p-1 text-[#5A6578] hover:text-[#B91C1C] transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
