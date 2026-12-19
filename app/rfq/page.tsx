import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import RfqForm from "@/components/RfqForm";
import { getSession } from "@/lib/auth";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Request a Quotation (RFQ)",
  description:
    "Submit a mineral, commodity, or China on-demand sourcing quotation request to Gulf Minerals.",
};

export default async function RfqPage({
  searchParams,
}: {
  searchParams: { product?: string };
}) {
  const user = await getSession();
  return (
    <>
      <SiteNav />
      <section className="hero" style={{ ...bannerStyle("/images/minerals/hero-port.jpg"), padding: "44px 0 38px" }}>
        <div className="container">
          <div className="eyebrow">Commercial Desk</div>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginBottom: 10 }}>
            Bulk Commodity &amp; Sourcing Quotation
          </h1>
          <p className="lead">
            Submit your grade, tonnage, packing, and discharge port requirements for a tailored
            commercial offer.
          </p>
        </div>
      </section>
      <main className="container">
        <RfqForm initialProduct={searchParams.product || ""} user={user} />
      </main>
      <Footer />
    </>
  );
}
