import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle, siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "About Gulf Minerals & Company Profile",
  description:
    "Gulf Minerals is an international minerals and commodities sourcing and trading business operating across Oman, the UAE (Dubai), and China.",
};

export default function AboutPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/minerals/hero-port.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Company Profile</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>About Gulf Minerals</h1>
            <p className="lead">
              An international minerals and commodities sourcing and trading platform serving
              industrial buyers, manufacturers, traders, and distributors in the UAE and global
              markets.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container" style={{ display: "grid", gap: 28 }}>
            <div className="grid-3">
              <article className="card">
                <div className="eyebrow">Corridor 01</div>
                <h3>Oman</h3>
                <p>
                  Regional mineral origin access and bulk commodity export gateways supporting
                  metallurgical and industrial buyers.
                </p>
              </article>
              <article className="card">
                <div className="eyebrow">Corridor 02</div>
                <h3>Dubai, UAE</h3>
                <p>
                  Centralized commercial quotation desk, import/export coordination, port
                  handling, UAE distribution, and international re-export.
                </p>
              </article>
              <article className="card">
                <div className="eyebrow">Corridor 03</div>
                <h3>China</h3>
                <p>
                  On-demand manufacturer sourcing, technical specification verification, and
                  export coordination subject to import regulations.
                </p>
              </article>
            </div>

            <div className="card" style={{ maxWidth: 880 }}>
              <div className="eyebrow">Commercial Mandate</div>
              <h2 style={{ fontSize: 28, marginBottom: 12 }}>Transparent Specification-Led Trading</h2>
              <p style={{ marginBottom: 12 }}>
                {siteConfig.name} operates on verified buyer specifications rather than generic
                catalog claims. Every quotation is prepared against confirmed grade, chemical
                composition, sizing, tonnage, packing, and discharge port requirements.
              </p>
              <p>
                Whether procuring bulk chromite, iron ore, manganese ore, silica sand, urea, or
                granular sulphur — or sourcing industrial products from Chinese manufacturers on
                demand — our team coordinates supplier verification, documentation, and freight.
              </p>
              <div className="actions">
                <a className="btn" href="/quote">
                  Request a Quote
                </a>
                <a className="btn secondary" href="/products">
                  View Commodity Portfolio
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
