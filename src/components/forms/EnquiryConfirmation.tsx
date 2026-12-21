import { Link } from 'react-router-dom';
import { CheckCircle2, Home, Printer, RefreshCw } from 'lucide-react';
import { companyConfig } from '../../config/company';
import { formatOmanDate } from '../../utils/format';

interface SummaryRow {
  label: string;
  value: string;
}

interface EnquiryConfirmationProps {
  reference: string;
  ackSent?: boolean;
  heading: string;
  message: string;
  summaryRows: SummaryRow[];
  onReset: () => void;
  resetLabel: string;
}

export function EnquiryConfirmation({
  reference,
  ackSent,
  heading,
  message,
  summaryRows,
  onReset,
  resetLabel,
}: EnquiryConfirmationProps) {
  const submittedAt = formatOmanDate(new Date());

  return (
    <div className="print-summary-sheet bg-white border border-[#E2E6EC] rounded-2xl p-7 sm:p-10 space-y-8">
      {/* Header with unmodified logo for print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E6EC]">
        <img
          src={companyConfig.logoPath}
          alt={companyConfig.logoAlt}
          className="h-11 w-auto object-contain block"
        />
        <div className="text-left sm:text-right text-xs text-[#5A6578]">
          <p className="font-mono font-semibold text-[#0B1220] text-sm">{reference}</p>
          <p>{submittedAt} (Oman time)</p>
        </div>
      </div>

      <div className="flex items-start gap-4">
        <CheckCircle2 className="w-8 h-8 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#0B1220]">{heading}</h2>
          <p className="text-base text-[#4A5568] leading-relaxed">{message}</p>
          {ackSent === false && (
            <p className="text-sm text-[#8A5F0E] bg-[#F8F5EE] border border-[#E5D5AE] rounded px-3.5 py-2.5 mt-2">
              Your enquiry has been received and logged under reference <strong>{reference}</strong>, though the automated confirmation email could not be sent right now. Please keep this reference for your records.
            </p>
          )}
        </div>
      </div>

      <div className="bg-[#F5F6F8] border border-[#E2E6EC] rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-sm font-bold text-[#0B1220] mb-4">
          Submission Summary
        </h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-[#5A6578]">Reference Number</dt>
            <dd className="font-mono font-semibold text-[#0B1220] mt-0.5">{reference}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5A6578]">Office</dt>
            <dd className="text-[#0B1220] mt-0.5">Sohar, Sultanate of Oman</dd>
          </div>
          {summaryRows.map((row) => (
            <div key={`${row.label}-${row.value}`}>
              <dt className="text-xs text-[#5A6578]">{row.label}</dt>
              <dd className="text-[#0B1220] font-medium mt-0.5 break-words">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0B1220] text-white rounded hover:bg-[#162238] transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>Print Enquiry Summary</span>
        </button>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#E2E6EC] text-[#0B1220] rounded hover:bg-[#EEF1F5] transition-colors"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Return to Home</span>
        </Link>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#4A5568] hover:text-[#0B1220] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>{resetLabel}</span>
        </button>
      </div>
    </div>
  );
}
