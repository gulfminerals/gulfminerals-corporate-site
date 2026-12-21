import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SearchableSelectProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
}

export function SearchableSelect({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  error,
  required,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selected = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.sublabel?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    searchInputRef.current?.focus();

    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    }

    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <label htmlFor={id} className="block text-sm font-bold text-[#0B1220] mb-1.5">
        {label}
        {required && <span className="text-[#991B1B] ml-1" aria-hidden="true">*</span>}
      </label>

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={error ? true : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full h-11 px-3.5 text-left text-sm bg-white rounded border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          error
            ? 'border-[#B91C1C]'
            : open
              ? 'border-[#0B1220] ring-1 ring-[#0B1220]'
              : 'border-[#CFCAC0] hover:border-[#0B1220]/60'
        }`}
      >
        <span className={`truncate ${selected ? 'text-[#0B1220]' : 'text-[#64748B]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-[#5A6578] shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full bg-white border border-[#CFCAC0] rounded-2xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-[#E7E4DC] flex items-center gap-2">
            <Search className="w-4 h-4 text-[#5A6578] shrink-0" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              aria-label={`Search ${label}`}
              className="w-full text-sm text-[#0B1220] placeholder:text-[#7A8A9E] focus:outline-none"
            />
          </div>
          <ul
            role="listbox"
            aria-label={label}
            className="max-h-56 overflow-y-auto py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3.5 py-2.5 text-sm text-[#5A6578]">No matches found.</li>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={`${opt.value}-${opt.label}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#EEF1F5] text-[#0B1220] font-semibold'
                          : 'text-[#0B1220] hover:bg-[#F5F6F8]'
                      }`}
                    >
                      <span className="truncate">
                        {opt.label}
                        {opt.sublabel && (
                          <span className="text-xs text-[#5A6578] ml-1.5">{opt.sublabel}</span>
                        )}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-[#8A5F0E] shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-[#B91C1C] mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
