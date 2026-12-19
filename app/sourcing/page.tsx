import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Sourcing & Procurement",
  description:
    "Bulk mineral procurement and on-demand China manufacturer sourcing coordinated by Gulf Minerals.",
};

export default function SourcingPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/banners/sourcing-lab.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Sourcing &amp; Procurement</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>
              Direct mineral sourcing and China on-demand procurement.
            </h1>
            <p className="lead">
              From bulk ores to specialized industrial products manufactured in China, we
              identify qualified suppliers, validate specifications, and issue structured quotes.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid">
              <article className="card">
                <h3>Bulk Mineral Procurement</h3>
                <p>
                  Coordinated supply of chromite, iron ore, manganese ore, silica sand, urea, and
                  granular sulphur, plus custom minerals sourced on demand.
                </p>
              </article>
              <article className="card">
                <h3>China Manufacturer Sourcing</h3>
                <p>
                  Share a product link, photo, drawing, or model number. We identify vetted
                  manufacturers, verify technical specifications, and quote subject to import rules.
                </p>
              </article>
              <article className="card">
                <h3>Supplier Onboarding</h3>
                <p>
                  Producers and exporters can apply through our supplier registration portal for
                  commercial and compliance review.
                </p>
                <a className="card-link" href="/suppliers/register">
                  Register as a supplier &rarr;
                </a>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
