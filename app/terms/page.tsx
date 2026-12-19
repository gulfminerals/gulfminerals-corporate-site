import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Trade",
  description: `Terms of Trade and Platform Use for ${siteConfig.name}.`,
};

export default function TermsPage() {
  return (
    <>
      <SiteNav />
      <main className="container section compact" style={{ maxWidth: 820 }}>
        <div className="eyebrow">Legal &amp; Commercial</div>
        <h1 style={{ fontSize: 34, marginBottom: 16 }}>Terms of Trade &amp; Platform Use</h1>
        <p style={{ marginBottom: 16 }}>
          By submitting an enquiry or using the {siteConfig.name} portal, you agree to the
          following commercial and platform terms.
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>1. Quotations &amp; Availability</h3>
        <p>
          All RFQs submitted through this platform constitute an invitation to quote. Formal
          quotations are subject to commodity grade verification, supplier availability, export
          and import regulations, and agreed Incoterms (EXW, FOB, CFR, CIF, or DAP).
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>2. Specifications &amp; Inspection</h3>
        <p>
          Buyers are responsible for confirming required chemical purity, sizing, and packaging
          specifications prior to contract execution. Independent inspection (such as SGS) may
          be arranged per the agreed sales contract.
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>3. Account Responsibility</h3>
        <p>
          Registered buyers must keep their login credentials confidential and notify{" "}
          {siteConfig.name} immediately of any unauthorized access.
        </p>
      </main>
      <Footer />
    </>
  );
}
