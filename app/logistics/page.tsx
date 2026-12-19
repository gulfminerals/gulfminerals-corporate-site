import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle, siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Logistics & Shipping",
  description:
    "Sea freight, road freight, and air freight coordination for bulk minerals and industrial commodities.",
};

export default function LogisticsPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/banners/logistics-corridor.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Logistics &amp; Shipping</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>
              Sea, road, and air freight coordinated to your port or site.
            </h1>
            <p className="lead">
              From bulk vessels and FCL containers to GCC road transport and urgent air cargo,
              we align freight schedules with your delivery window and Incoterms.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid-3">
              {siteConfig.freightModes.map((f) => (
                <article className="card" key={f.mode}>
                  <h3>{f.mode}</h3>
                  <p>{f.detail}</p>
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
