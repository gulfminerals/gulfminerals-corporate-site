import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { RequirementTypeId } from '../../data/quotationOptions';

interface SummaryProps {
  requirementType: RequirementTypeId;
  summaryItems: Array<{ label: string; value: string }>;
  fileCount: number;
}

export function RfqLiveSummary({ requirementType, summaryItems, fileCount }: SummaryProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const typeLabel =
    requirementType === 'minerals'
      ? 'Minerals & Commodity Trading'
      : requirementType === 'china-sourcing'
        ? 'Product Sourcing from China'
        : 'Other Business Requirements';

  return (
    <aside aria-label="Live quotation summary" className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl overflow-hidden lg:sticky lg:top-24">
      {/* Mobile collapsible toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-expanded={mobileOpen}
        className="w-full lg:hidden px-5 py-4 flex items-center justify-between text-left bg-[#EEF1F5] border-b border-[#E2E6EC] cursor-pointer"
      >
        <div>
          <p className="text-xs font-semibold text-[#8A5F0E] uppercase tracking-wider">Enquiry Summary</p>
          <p className="text-sm font-bold text-[#0B1220] mt-0.5">{typeLabel}</p>
        </div>
        {mobileOpen ? (
          <ChevronUp className="w-5 h-5 text-[#0B1220]" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-5 h-5 text-[#0B1220]" aria-hidden="true" />
        )}
      </button>

      {/* Content */}
      <div className={`${mobileOpen ? 'block' : 'hidden'} lg:block p-5 sm:p-6 space-y-5`}>
        <div className="hidden lg:block pb-3 border-b border-[#E2E6EC]">
          <p className="text-xs font-semibold text-[#8A5F0E] tracking-wider mb-1">
            Live Summary
          </p>
          <h2 className="font-display text-lg font-bold text-[#0B1220]">
            Gulf Minerals RFQ
          </h2>
        </div>

        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-[#5A6578]">Requirement Type</dt>
            <dd className="font-semibold text-[#0B1220] mt-0.5">{typeLabel}</dd>
          </div>
          {summaryItems.map((item) => (
            <div key={`${item.label}-${item.value}`} className="pt-2 border-t border-[#E7E4DC]">
              <dt className="text-xs text-[#5A6578]">{item.label}</dt>
              <dd className="text-[#0B1220] font-medium mt-0.5 break-words">{item.value}</dd>
            </div>
          ))}
          <div className="pt-2 border-t border-[#E7E4DC]">
            <dt className="text-xs text-[#5A6578]">Attached Files</dt>
            <dd className="text-[#0B1220] font-mono text-xs tabular-nums mt-0.5">
              {fileCount} / 5 files
            </dd>
          </div>
        </dl>

        <p className="text-xs text-[#5A6578] pt-3 border-t border-[#E2E6EC] leading-relaxed">
          All selections represent customer preferences and remain subject to commercial confirmation.
        </p>
      </div>
    </aside>
  );
}
