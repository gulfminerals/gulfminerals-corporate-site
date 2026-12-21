import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { companyConfig } from '../config/company';
import { aboutContent, routeSeoMap } from '../data/siteContent';
import { buildBreadcrumbJsonLd, buildOrganizationJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { PageHeader } from '../components/common/PageHeader';
import { SmartImage } from '../components/common/SmartImage';
import { useRfqModal } from '../context/RfqModalContext';

export default function AboutPage() {
  const seo = routeSeoMap['/about-us'];
  const { openRfq } = useRfqModal();
  const jsonLd = useMemo(
    () => [
      buildOrganizationJsonLd(),
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about-us' },
      ]),
    ],
    [],
  );

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/about-us" jsonLd={jsonLd} />

      <PageHeader
        kicker="Company Overview"
        title="About Gulf Minerals International Trading LLC"
        description="Part of Terra Axis Group — an Oman-based mineral trading and procurement entity serving international commodity buyers, industrial supply requirements and sourcing enquiries from Sohar."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'About Us' },
        ]}
      />

      {/* Overview & What we do */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220] tracking-tight">
              What Gulf Minerals Does
            </h2>
            <p className="text-base text-[#4A5568] leading-relaxed">
              Gulf Minerals International Trading LLC, part of Terra Axis Group, operates from North Al Batinah Governorate, Sohar, Sultanate of Oman. Our core mandate centres on mineral supply, commodity exports, customer-specific procurement and international trading coordination.
            </p>
            <p className="text-base text-[#4A5568] leading-relaxed">
              We review commercial enquiries for sulphur, chrome ore, bitumen, urea, manganese ore, iron ore and additional minerals, alongside requirement-based product sourcing from China. All specifications, packaging, origins and commercial terms are confirmed in writing per enquiry.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E2E6EC]">
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B1220] mb-1.5">
                  Core Trading Focus
                </h3>
                <p className="text-sm text-[#4A5568] leading-relaxed">
                  Minerals, industrial commodities, fertilisers, petroleum products and tailored procurement briefs evaluated per enquiry.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#0B1220] mb-1.5">
                  Office Address
                </h3>
                <p className="text-sm text-[#4A5568] leading-relaxed">
                  {companyConfig.addressLine2}, {companyConfig.addressLine3}
                </p>
                <a
                  href={companyConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1220] hover:text-[#8A5F0E] mt-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View Location</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <SmartImage
              src={companyConfig.assets.companySohar}
              alt="Sohar coastal industrial district and port corridor, Sultanate of Oman"
              tone="navy"
              icon="ship"
              className="w-full h-full min-h-[300px] rounded-2xl border border-[#E2E6EC]"
            />
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 lg:py-20 bg-[#F5F6F8] border-y border-[#E2E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E2E6EC] rounded-2xl p-8 space-y-3">
            <span className="font-mono text-xs text-[#8A5F0E] tracking-wider font-medium">
              Vision
            </span>
            <h2 className="font-display text-2xl font-bold text-[#0B1220]">Our Vision</h2>
            <p className="text-base text-[#4A5568] leading-relaxed">
              {aboutContent.vision}
            </p>
          </div>
          <div className="bg-white border border-[#E2E6EC] rounded-2xl p-8 space-y-3">
            <span className="font-mono text-xs text-[#8A5F0E] tracking-wider font-medium">
              Mission
            </span>
            <h2 className="font-display text-2xl font-bold text-[#0B1220]">Our Mission</h2>
            <p className="text-base text-[#4A5568] leading-relaxed">
              {aboutContent.mission}
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-[1px] w-7 bg-[#8A5F0E]" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wider text-[#8A5F0E]">
                Principles
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#0B1220] tracking-tight">
              Our Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {aboutContent.values.map((val, idx) => (
              <div key={val.title} className="pt-5 border-t border-[#E2E6EC]">
                <span className="font-mono text-xs text-[#8A5F0E] tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-lg font-bold text-[#0B1220] mt-1.5 mb-2">
                  {val.title}
                </h3>
                <p className="text-sm text-[#4A5568] leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Relationship to Terra Axis Group */}
      <section className="py-14 lg:py-16 bg-[#EEF1F5] border-y border-[#E2E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Part of {companyConfig.parentGroup.name}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5568] leading-relaxed max-w-2xl">
              {companyConfig.parentGroup.definition}
            </p>
            <div className="pt-1">
              <a
                href={companyConfig.parentGroup.url}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#0B1220]/30 bg-white text-[#0B1220] rounded hover:bg-[#0B1220] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>Visit Terra Axis Group — {companyConfig.parentGroup.displayDomain}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <SmartImage
              src={companyConfig.assets.soharOfficeFacade}
              alt="Contemporary coastal commercial architecture representing Oman's Sohar business corridor"
              tone="navy"
              icon="ship"
              className="aspect-[16/10] w-full rounded-2xl border border-[#CBD5E1]"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-20 bg-[#0B1220] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Discuss Your Commodity or Sourcing Brief
            </h2>
            <p className="text-[#E2E6EC] mt-2 text-sm sm:text-base">
              Our Sohar team welcomes structured enquiries from international buyers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openRfq()}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#E0AE48] text-[#162238] rounded hover:bg-[#EBC066] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Request for Quote</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  );
}
