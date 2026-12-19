import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { db } from "@/lib/db";
import { bannerStyle, siteConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await db.product.findUnique({ where: { slug: params.slug } });
  if (!product) return { title: "Commodity Not Found" };
  return {
    title: `${product.name} (${product.formula}) — Specifications & Bulk Supply`,
    description: product.summary,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await db.product.findUnique({
    where: { slug: params.slug },
    include: {
      specifications: { orderBy: { sortOrder: "asc" } },
      documents: { where: { isPublic: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!product || !product.isActive) {
    notFound();
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: product.category,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    image: `${siteConfig.url}${product.imageUrl}`,
  };

  return (
    <>
      <SiteNav />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />

        <section className="hero" style={{ ...bannerStyle(product.imageUrl), padding: "52px 0 44px" }}>
          <div className="container">
            <div style={{ fontSize: 13, color: "#94A3B8", marginBottom: 14 }}>
              <a href="/">Home</a> / <a href="/products">Commodities</a> /{" "}
              <span style={{ color: "#FFFFFF" }}>{product.name}</span>
            </div>
            <div className="eyebrow">
              {product.category} &bull; {product.formula}
            </div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 50px)", marginBottom: 14 }}>
              {product.name}
            </h1>
            <p className="lead">{product.summary}</p>
            <div className="actions">
              <a
                className="btn"
                href={`/quote?product=${encodeURIComponent(product.name)}`}
              >
                Request Quote for {product.name}
              </a>
              <a
                className="btn ghost-light"
                href={`/support?category=${encodeURIComponent("Product Documentation / COA")}&subject=${encodeURIComponent(`Technical document request: ${product.name}`)}`}
              >
                Request Technical Documentation
              </a>
            </div>
          </div>
        </section>

        <section className="section compact">
          <div className="container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: 28,
                alignItems: "start",
              }}
            >
              <div>
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  width={800}
                  height={520}
                  style={{
                    width: "100%",
                    height: 320,
                    objectFit: "cover",
                    borderRadius: 10,
                    border: "1px solid var(--line)",
                  }}
                />
              </div>

              <div className="card">
                <div className="eyebrow">Commercial Overview</div>
                <h2 style={{ fontSize: 26, marginBottom: 10 }}>{product.name} Supply Profile</h2>
                <p style={{ marginBottom: 16 }}>{product.description}</p>
                <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                  <div>
                    <strong>Available Forms:</strong> {product.forms}
                  </div>
                  <div>
                    <strong>Packaging Options:</strong> {product.packagingOptions}
                  </div>
                  <div>
                    <strong>Minimum Order Quantity:</strong> {product.moq}
                  </div>
                  <div>
                    <strong>Loading / Origin Port:</strong>{" "}
                    {product.loadingPort || "Confirmed per verified supplier lot"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section band compact">
          <div className="container">
            <div className="section-head" style={{ marginBottom: 20 }}>
              <div className="eyebrow">Specification Parameters</div>
              <h2>Technical &amp; Chemical Parameters</h2>
              <p>
                Illustrative specification ranges are shown as commercial reference examples.
                Verified assay reports and Certificates of Analysis (COA) are issued per
                confirmed supplier lot prior to shipment.
              </p>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Specification Range</th>
                    <th>Unit</th>
                    <th>Data Basis</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {product.specifications.map((spec) => (
                    <tr key={spec.id}>
                      <td>
                        <strong>{spec.parameter}</strong>
                      </td>
                      <td>{spec.illustrativeRange}</td>
                      <td>{spec.unit || "—"}</td>
                      <td>
                        <span
                          className={`pill ${
                            spec.dataSource === "VERIFIED_SUPPLIER" ? "WON" : "QUALIFIED"
                          }`}
                        >
                          {spec.dataSource === "VERIFIED_SUPPLIER"
                            ? "Verified Supplier Data"
                            : "Illustrative Example"}
                        </span>
                      </td>
                      <td>{spec.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {product.documents.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <h3 style={{ marginBottom: 12 }}>Public Reference Documents</h3>
                <div className="grid">
                  {product.documents.map((doc) => (
                    <div className="card" key={doc.id}>
                      <span className="category-tag">{doc.docType}</span>
                      <strong>{doc.title}</strong>
                      <a className="btn sm secondary" href={`/api/documents/${doc.id}`}>
                        Download ({Math.max(1, Math.round(doc.sizeBytes / 1024))} KB)
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="section compact">
          <div className="container">
            <div
              className="card"
              style={{
                ...bannerStyle("/images/banners/logistics-corridor.jpg"),
                color: "#FFFFFF",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 20,
              }}
            >
              <div>
                <h3 style={{ color: "#FFFFFF", marginBottom: 6 }}>
                  Need a custom grade or bulk shipment of {product.name}?
                </h3>
                <p style={{ color: "#CBD5E1" }}>
                  Specify your target tonnage (MT), preferred packing, Incoterms, and discharge
                  port.
                </p>
              </div>
              <a
                className="btn"
                href={`/quote?product=${encodeURIComponent(product.name)}`}
              >
                Request {product.name} Quote
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
