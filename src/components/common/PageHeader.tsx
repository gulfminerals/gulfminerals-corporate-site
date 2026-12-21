import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  kicker: string;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
}

export function PageHeader({ kicker, title, description, breadcrumbs }: PageHeaderProps) {
  return (
    <section className="px-3 sm:px-6 pt-4 pb-2">
      <div className="max-w-[1440px] mx-auto rounded-3xl bg-white border border-[#E2E6EC] broadsheet-grid px-6 sm:px-10 lg:px-12 py-12 sm:py-16 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-20 w-72 h-72 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(224,174,72,0.12) 0%, transparent 70%)',
          }}
        />
        <nav aria-label="Breadcrumb" className="relative z-10 mb-7">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-[#5A6578]">
            {breadcrumbs.map((crumb, idx) => (
              <li key={crumb.label} className="inline-flex items-center gap-2">
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />}
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-[#0B1220] transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-[#0B1220] font-semibold">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E] mb-3">
              {kicker}
            </p>
            <h1
              className="font-display font-bold text-[#0B1220] tracking-[-0.035em] leading-[1.04]"
              style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)' }}
            >
              {title}
            </h1>
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed border-t border-[#E2E6EC] pt-4 lg:border-t-0 lg:pt-0">
              {description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
