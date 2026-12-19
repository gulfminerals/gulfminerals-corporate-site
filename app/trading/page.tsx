import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle, siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "International Trading",
  description:
    "Cross-border commodity trading across Oman, the United Arab Emirates, China, and global buyer destinations.",
};

export default function TradingPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/minerals/hero-port.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">International Trading</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>
              Cross-border commodity execution via Dubai.
            </h1>
            <p className="lead">
              We coordinate import/export documentation, Incoterms structuring, and multi-modal
              delivery for UAE domestic buyers and international importers.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid-3">
              {siteConfig.corridors.map((c) => (
                <article className="card" key={c.region}>
                  <div className="eyebrow">{c.role}</div>
                  <h3>{c.region}</h3>
                  <p>{c.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
