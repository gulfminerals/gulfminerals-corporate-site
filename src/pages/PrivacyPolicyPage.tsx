import { useMemo } from 'react';
import { companyConfig } from '../config/company';
import { routeSeoMap } from '../data/siteContent';
import { buildBreadcrumbJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { PageHeader } from '../components/common/PageHeader';

export default function PrivacyPolicyPage() {
  const seo = routeSeoMap['/privacy-policy'];
  const jsonLd = useMemo(
    () => [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Privacy Policy', path: '/privacy-policy' },
      ]),
    ],
    [],
  );

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/privacy-policy" jsonLd={jsonLd} />

      <PageHeader
        kicker="Legal Draft"
        title="Privacy Policy"
        description="Draft notice for business review describing how Gulf Minerals International Trading LLC handles enquiry information and essential browser storage."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Privacy Policy' },
        ]}
      />

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-[#4A5568] leading-relaxed">
          <div className="bg-[#F8F5EE] border border-[#E5D5AE] rounded-2xl p-4 text-sm text-[#0B1220]">
            <strong>Note for review:</strong> This draft Privacy Policy should be reviewed by a qualified legal adviser before final commercial publication.
          </div>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">1. Information We Collect</h2>
            <p>
              When you submit a quotation request or contact enquiry through this website, we collect the information you provide voluntarily, including your name, company name (where applicable), email address, mobile number, country, city, product or sourcing requirements, delivery preferences and any supporting documents you choose to attach.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">2. How We Use Information</h2>
            <p>
              Submitted details are used solely to assess your enquiry, respond with relevant commercial communications, prepare requested quotations and coordinate subsequent business correspondence. We do not sell personal information to third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">3. Essential Cookies &amp; Storage</h2>
            <p>
              This website uses essential browser storage only (such as remembering that you dismissed the cookie notice). Analytics and advertising tracking cookies are not enabled by default.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">4. File Attachments &amp; Security</h2>
            <p>
              Documents attached to enquiries are validated for file type and size before transmission and are processed solely to evaluate your enquiry. Reasonable technical safeguards are maintained to protect transmitted enquiry data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1220]">5. Retention &amp; Contact</h2>
            <p>
              To ask about data submitted via our forms or to request correction or deletion, please contact {companyConfig.legalName} at{' '}
              <a
                href={`mailto:${companyConfig.publicEmail}`}
                className="text-[#0B1220] font-medium underline underline-offset-4 hover:text-[#8A5F0E]"
              >
                {companyConfig.publicEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
