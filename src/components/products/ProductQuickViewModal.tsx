import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import type { ProductItem } from '../../data/products';
import { SmartImage, type VisualIconKey } from '../common/SmartImage';
import { useRfqModal } from '../../context/RfqModalContext';

interface ProductQuickViewModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

const iconForSlug: Record<string, VisualIconKey> = {
  sulphur: 'flask',
  'chrome-ore': 'mountain',
  bitumen: 'droplets',
  urea: 'box',
  'manganese-ore': 'layers',
  'iron-ore': 'mountain',
  'other-minerals': 'compass',
};

export function ProductQuickViewModal({ product, onClose }: ProductQuickViewModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const { openRfq } = useRfqModal();

  useEffect(() => {
    if (!product) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus();
    };
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162238]/60 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="w-full max-w-3xl bg-white rounded-2xl border border-[#E2E6EC] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E6EC]">
          <p className="text-xs font-medium text-[#8A5F0E] tracking-wide">
            {product.categoryLabel} · Quick View
          </p>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-[#E2E6EC] text-[#4A5568] hover:text-[#0B1220] hover:bg-[#EEF1F5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5">
            <SmartImage
              src={product.image}
              alt={product.imageAlt}
              tone={product.visualTone}
              icon={iconForSlug[product.slug] || 'layers'}
              label={product.motifLabel}
              className="h-56 md:h-full w-full"
            />
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <h2 id="quick-view-title" className="font-display text-2xl font-bold text-[#0B1220]">
                {product.name}
              </h2>
              <p className="text-sm text-[#4A5568] leading-relaxed">
                {product.overview}
              </p>

              <div className="pt-2 border-t border-[#E7E4DC]">
                <h3 className="font-display text-xs font-semibold text-[#0B1220] uppercase tracking-wider mb-2">
                  Common Applications
                </h3>
                <ul className="space-y-1 text-sm text-[#4A5568]">
                  {product.applications.map((app) => (
                    <li key={app} className="flex items-start gap-2">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#E0AE48] shrink-0" aria-hidden="true" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E7E4DC] text-xs">
                <div>
                  <span className="block text-[#5A6578]">Grades &amp; Specs</span>
                  <span className="font-bold text-[#0B1220]">Available upon enquiry</span>
                </div>
                <div>
                  <span className="block text-[#5A6578]">Availability &amp; Origin</span>
                  <span className="font-bold text-[#0B1220]">Subject to confirmation</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E2E6EC]">
              <button
                type="button"
                onClick={() => {
                  const slug = product.slug;
                  onClose();
                  openRfq({ type: 'minerals', product: slug });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0B1220] text-white rounded hover:bg-[#162238] transition-colors cursor-pointer"
              >
                <span>Request for Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <Link
                to={`/products/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold border border-[#E2E6EC] text-[#0B1220] rounded hover:bg-[#EEF1F5] transition-colors"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
