import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Industries Served",
  description:
    "Industrial sectors served by Gulf Minerals: steel, ferroalloys, glass, foundry, agriculture, and chemical processing.",
};

const SECTORS = [
  {
    title: "Steel & Ferroalloy Smelters",
    commodities: "Chromite, Iron Ore, Manganese Ore",
    detail: "Metallurgical-grade ores sized and assayed to furnace and smelter feedstock requirements.",
  },
  {
    title: "Glass, Foundry & Filtration",
    commodities: "Silica Sand",
    detail: "Low-iron, washed, dried, and precision-screened silica sand grades.",
  },
  {
    title: "Agriculture & Fertilizer Blending",
    commodities: "Urea, Granular Sulphur",
    detail: "Prilled and granular urea (46% N) and bright yellow granular sulphur in bulk or bagged formats.",
  },
  {
    title: "Chemical & Industrial Manufacturing",
    commodities: "Granular Sulphur, Custom China Imports",
    detail: "Raw materials and manufactured industrial inputs sourced to technical drawings or chemical specs.",
  },
];

export default function IndustriesPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/banners/industrial-smelter.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Industries Served</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>
              Supporting core industrial supply chains.
            </h1>
            <p className="lead">
              Supplying manufacturers, processors, and commodity distributors across the UAE
              and international markets.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid">
              {SECTORS.map((s) => (
                <article className="card" key={s.title}>
                  <span className="category-tag">{s.commodities}</span>
                  <h3>{s.title}</h3>
                  <p>{s.detail}</p>
                  <a className="card-link" href="/quote">
                    Request sector quotation &rarr;
                  </a>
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
