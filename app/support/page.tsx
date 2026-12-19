import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import SupportForm from "@/components/SupportForm";
import { getSession } from "@/lib/auth";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Customer Support",
  description: "Contact Gulf Minerals customer care for quotation, shipment, or documentation support.",
};

export default async function SupportPage() {
  const user = await getSession();
  return (
    <>
      <SiteNav />
      <section className="hero" style={{ ...bannerStyle("/images/banners/sourcing-lab.jpg"), padding: "44px 0 38px" }}>
        <div className="container">
          <div className="eyebrow">Customer Care &amp; Documentation</div>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginBottom: 10 }}>
            Support &amp; Technical Requests
          </h1>
          <p className="lead">
            Open a tracked support ticket for quotation follow-ups, shipment milestones, or COA
            and assay documentation.
          </p>
        </div>
      </section>
      <main className="container">
        <SupportForm user={user} />
      </main>
      <Footer />
    </>
  );
}
