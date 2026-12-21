import { useMemo } from 'react';
import { companyConfig } from '../config/company';
import { routeSeoMap } from '../data/siteContent';
import { buildBreadcrumbJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { PageHeader } from '../components/common/PageHeader';

export default function TermsPage() {
  const seo = routeSeoMap['/terms-and-conditions'];
  const jsonLd = useMemo(
    () => [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Terms & Conditions', path: '/terms-and-conditions' },
      ]),
    ],
    [],
  );

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/terms-and-conditions" jsonLd={jsonLd} />

      <PageHeader
        kicker="Legal Draft"
        title="Terms & Conditions"
        description="Draft website terms for business review governing the use of Gulf Minerals International Trading LLC digital channels and enquiry submissions."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Terms & Conditions' },
        ]}
      />

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-[#4A5568] leading-relaxed">
          <div className="bg-[#F8F5EE] border border-[#E5D5AE] rounded-2xl p-4 text-sm text-[#0B1220]">
            <strong>Note for review:</strong> These draft Terms &amp; Conditions should be reviewed by a qualified legal adviser prior to final commercial publication.
          </div>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">1. Informational Content Only</h2>
            <p>
              Information displayed on this website is provided for general corporate and enquiry purposes. Descriptions of mineral commodities and China sourcing options do not constitute a binding commercial offer, guarantee of supply or technical specification commitment.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">2. Quotations &amp; Confirmation</h2>
            <p>
              Submitting a Request for Quote or Contact enquiry initiates commercial review only. Grades, specifications, packaging formats, origin, inspection certificates, pricing, availability, Incoterms and shipment timelines remain strictly subject to written commercial confirmation and mutually executed agreements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">3. Intellectual Property</h2>
            <p>
              Logos, brand marks, written copy and layout elements remain the property of {companyConfig.legalName} or its respective licensors.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">4. External Links</h2>
            <p>
              Links to external websites (including {companyConfig.parentGroup.name} and Google Maps search links) are provided for convenience. {companyConfig.legalName} is not responsible for the content or practices of external sites.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">5. Contact</h2>
            <p>
              Questions regarding these terms may be sent to{' '}
              <a
                href={`mailto:${companyConfig.publicEmail}`}
                className="text-[#0B1220] font-medium underline underline-offset-4 hover:text-[#8A5F0E]"
              >
                {companyConfig.publicEmail}
              </a>
              , or by mail to {companyConfig.fullAddress}
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
