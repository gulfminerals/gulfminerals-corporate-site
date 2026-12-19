import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import ProductsCatalog from "@/components/ProductsCatalog";
import { db } from "@/lib/db";
import { bannerStyle } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Minerals & Commodities Catalogue",
  description:
    "Explore Gulf Minerals core commodities: chromite, iron ore, manganese ore, silica sand, urea, granular sulphur, and on-demand China sourcing.",
};

export default async function ProductsPage() {
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <SiteNav />
      <main>
        <section className="hero" style={{ ...bannerStyle("/images/banners/industrial-smelter.jpg"), padding: "56px 0 48px" }}>
          <div className="container">
            <div className="eyebrow">Commodity Portfolio</div>
            <h1 style={{ fontSize: "clamp(32px, 4.4vw, 48px)" }}>
              Minerals, industrial commodities &amp; on-demand sourcing.
            </h1>
            <p className="lead">
              Select any commodity to view illustrative specification ranges, packaging options,
              and request a formal quotation.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <ProductsCatalog products={products} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
