import Image from "next/image";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { bannerStyle, siteConfig } from "@/lib/config";
import { QUOTATION_STEPS, TRADING_PILLARS } from "@/lib/catalog";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const INDUSTRIES = [
  {
    name: "Steel & Ferroalloys",
    detail: "Chromite, iron ore, and manganese ore feedstock for smelters and mills.",
  },
  {
    name: "Glass, Foundry & Filtration",
    detail: "Washed, dried, and precision-graded silica sand for industrial manufacturing.",
  },
  {
    name: "Agriculture & Fertilizers",
    detail: "Prilled and granular urea (46% N) and granular sulphur for blenders and distributors.",
  },
  {
    name: "Chemical & Industrial Processing",
    detail: "High-purity granular sulphur, industrial minerals, and on-demand China raw materials.",
  },
];

export default async function HomePage() {
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.contact.phone,
      email: siteConfig.contact.email,
      contactType: "sales",
    },
  };

  return (
    <>
      <SiteNav />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />

        <section
          className="hero"
          style={bannerStyle("/images/minerals/hero-port.jpg")}
        >
          <div className="container">
            <div className="eyebrow">Oman &bull; United Arab Emirates &bull; China</div>
            <h1>Bulk minerals and global commodity sourcing, coordinated through Dubai.</h1>
            <p className="lead">
              Gulf Minerals supplies industrial ores, minerals, and fertilizers alongside
              on-demand China manufacturer sourcing — with sea, road, and air freight
              arranged for UAE and international buyers.
            </p>
            <div className="actions">
              <a className="btn" href="/rfq">
                Request a Bulk Quotation
              </a>
              <a className="btn ghost-light" href="/products">
                Explore Commodities
              </a>
              <a className="btn ghost-light" href="/suppliers/register">
                Supplier Registration
              </a>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>6 Core Commodities</strong>
                <span>Chromite, Iron Ore, Manganese, Silica Sand, Urea &amp; Sulphur</span>
              </div>
              <div className="hero-metric">
                <strong>China On-Demand Sourcing</strong>
                <span>Manufacturer identification, spec checks &amp; import compliance</span>
              </div>
              <div className="hero-metric">
                <strong>Sea, Road &amp; Air Freight</strong>
                <span>Coordinated shipping to Dubai for UAE &amp; worldwide delivery</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="services">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">International Trading Scope</div>
              <h2>Built for industrial buyers and bulk commodity procurement.</h2>
              <p>
                From mineral origins in Oman and verified factories in China to our commercial
                hub in Dubai, every enquiry is handled with clear specifications and transparent
                logistics.
              </p>
            </div>

            <div className="grid-3">
              {TRADING_PILLARS.map((pillar) => (
                <article className="card" key={pillar.title}>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 20,
                marginTop: 28,
              }}
            >
              <div className="card" style={{ ...bannerStyle("/images/banners/logistics-corridor.jpg"), color: "#E2E8F0" }}>
                <div className="eyebrow">Trade Corridors</div>
                <h3 style={{ color: "#FFFFFF" }}>Oman &bull; UAE &bull; China</h3>
                {siteConfig.corridors.map((c) => (
                  <p key={c.region} style={{ color: "#CBD5E1", fontSize: 14 }}>
                    <strong style={{ color: "#FFFFFF" }}>{c.region}:</strong> {c.detail}
                  </p>
                ))}
                <a className="card-link" href="/trading" style={{ color: "var(--amber)" }}>
                  Explore international trading &rarr;
                </a>
              </div>

              <div className="card" style={{ background: "var(--surface-muted)" }}>
                <div className="eyebrow">Logistics Modes</div>
                <h3>Flexible Freight Coordination</h3>
                {siteConfig.freightModes.map((f) => (
                  <p key={f.mode} style={{ fontSize: 14 }}>
                    <strong style={{ color: "var(--ink)" }}>{f.mode}:</strong> {f.detail}
                  </p>
                ))}
                <a className="card-link" href="/logistics">
                  View logistics &amp; shipping &rarr;
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="section band" id="products">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">Major Products</div>
              <h2>Core minerals and industrial commodities.</h2>
              <p>
                Select any commodity to view illustrative specification parameters, packaging
                options, and submit a bulk quotation request. Verified assay certificates are
                issued per confirmed consignment.
              </p>
            </div>

            <div className="grid">
              {products.map((product) => (
                <article
                  className="card product-card"
                  key={product.id}
                  style={{ padding: 0, overflow: "hidden" }}
                >
                  <a href={`/products/${product.slug}`} style={{ display: "block" }}>
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={600}
                      height={360}
                      style={{
                        width: "100%",
                        height: 180,
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </a>
                  <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                    <div className="product-meta">
                      <span className="category-tag">{product.category}</span>
                      <span className="formula-tag">{product.formula}</span>
                    </div>
                    <h3>
                      <a href={`/products/${product.slug}`}>{product.name}</a>
                    </h3>
                    <p style={{ fontSize: 14 }}>{product.summary}</p>
                    <div style={{ display: "flex", gap: 10, marginTop: "auto", paddingTop: 10 }}>
                      <a className="btn sm secondary" href={`/products/${product.slug}`}>
                        Specifications
                      </a>
                      <a
                        className="btn sm"
                        href={`/rfq?product=${encodeURIComponent(product.name)}`}
                      >
                        Request Quote
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="industries">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">Industries Served</div>
              <h2>Supplying industrial manufacturers and global traders.</h2>
            </div>
            <div className="grid">
              {INDUSTRIES.map((ind) => (
                <article className="card" key={ind.name}>
                  <h3>{ind.name}</h3>
                  <p style={{ fontSize: 14 }}>{ind.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section band" id="how-it-works">
          <div className="container">
            <div className="section-head">
              <div className="eyebrow">How to Request a Quotation</div>
              <h2>Three steps from enquiry to delivery.</h2>
              <p>
                Provide complete technical and delivery details so our trading team can confirm
                availability, pricing, and shipping windows without delay.
              </p>
            </div>

            <div className="grid-3">
              {QUOTATION_STEPS.map((item) => (
                <article className="card" key={item.step}>
                  <span className="eyebrow" style={{ marginBottom: 4 }}>
                    Step {item.step}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>

            <div
              className="card"
              style={{
                ...bannerStyle("/images/banners/industrial-smelter.jpg"),
                marginTop: 32,
                color: "#FFFFFF",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 20,
              }}
            >
              <div>
                <h3 style={{ color: "#FFFFFF", marginBottom: 6 }}>
                  Ready to source bulk minerals or China imports?
                </h3>
                <p style={{ color: "#CBD5E1" }}>
                  Send your specification, tonnage, and destination port. Our Dubai desk will
                  respond with a tailored quotation.
                </p>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <a className="btn" href="/rfq">
                  Submit RFQ
                </a>
                <a className="btn ghost-light" href="/quality-assurance">
                  Quality &amp; Documentation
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
