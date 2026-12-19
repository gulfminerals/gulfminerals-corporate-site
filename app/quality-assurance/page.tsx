import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Quality Assurance & Documentation",
  description:
    "Pre-shipment inspection, Certificate of Analysis (COA) coordination, and assay documentation standards at Gulf Minerals.",
};

export default function QualityAssurancePage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/banners/sourcing-lab.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Quality Assurance &amp; Documentation</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>
              Verified specifications, lot-level documentation.
            </h1>
            <p className="lead">
              Commercial quotations and deliveries are aligned to buyer-requested chemical,
              physical, and packaging parameters with transparent inspection protocols.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid-3">
              <article className="card">
                <h3>Specification Alignment</h3>
                <p>
                  We clearly separate illustrative reference ranges from verified supplier lot
                  data. Final commercial offers confirm exact chemical and physical tolerances.
                </p>
              </article>
              <article className="card">
                <h3>Assay &amp; COA Coordination</h3>
                <p>
                  Where required by contract, shipments are accompanied by supplier Certificates
                  of Analysis (COA) or independent third-party inspection (e.g., SGS) at loading.
                </p>
              </article>
              <article className="card">
                <h3>Secure Document Portal</h3>
                <p>
                  Registered buyers and suppliers can upload purchase requirements, technical
                  specifications, and assay reports directly within the Gulf Minerals portal.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
