import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle, siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact Gulf Minerals",
  description: `Contact ${siteConfig.name} in Dubai, UAE for bulk mineral quotations, supplier onboarding, or support.`,
};

export default function ContactPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/banners/logistics-corridor.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Contact</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>Dubai Commercial Desk</h1>
            <p className="lead">
              Reach our trading, logistics, or customer care teams directly or submit a
              structured enquiry online.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid-3">
              <div className="card">
                <div className="eyebrow">Commercial Desk</div>
                <h3>General &amp; Sales</h3>
                <p>{siteConfig.contact.location}</p>
                <p>
                  <strong>Phone:</strong> {siteConfig.contact.phone}
                </p>
                <p>
                  <strong>Email:</strong> {siteConfig.contact.email}
                </p>
                <a className="btn sm" href="/rfq" style={{ marginTop: "auto" }}>
                  Request a Quotation
                </a>
              </div>

              <div className="card">
                <div className="eyebrow">Customer Care</div>
                <h3>Support &amp; Documentation</h3>
                <p>For active quotations, shipment tracking, or COA/assay documentation.</p>
                <p>
                  <strong>Support:</strong> {siteConfig.contact.supportEmail}
                </p>
                <a className="btn sm secondary" href="/support" style={{ marginTop: "auto" }}>
                  Open Support Ticket
                </a>
              </div>

              <div className="card">
                <div className="eyebrow">Producers &amp; Exporters</div>
                <h3>Supplier Onboarding</h3>
                <p>Submit your company profile, commodities, and origin port capabilities.</p>
                <a
                  className="btn sm secondary"
                  href="/suppliers/register"
                  style={{ marginTop: "auto" }}
                >
                  Supplier Registration
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
