import { ExternalLink } from 'lucide-react';
import { companyConfig } from '../../config/company';

export function PartOfGroupBand() {
  return (
    <section
      aria-labelledby="part-of-group-heading"
      className="px-3 sm:px-6 py-8 lg:py-10"
    >
      <div className="max-w-[1440px] mx-auto rounded-3xl bg-white border border-[#E2E6EC] p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 spatial-dots relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(224,174,72,0.12) 0%, transparent 70%)',
          }}
        />
        <div className="relative z-10 max-w-3xl space-y-3">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E]">
            Corporate Affiliation
          </p>
          <h2
            id="part-of-group-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] tracking-[-0.03em]"
          >
            Part of Terra Axis Group
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {companyConfig.parentGroup.definition}
          </p>
        </div>
        <a
          href={companyConfig.parentGroup.url}
          target="_blank"
          rel="noopener"
          className="relative z-10 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1220] rounded-full hover:bg-[#162238] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Visit Terra Axis Group — {companyConfig.parentGroup.displayDomain}</span>
          <ExternalLink className="w-4 h-4 text-[#E0AE48] shrink-0" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
