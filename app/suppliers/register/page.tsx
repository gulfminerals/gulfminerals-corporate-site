import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import SupplierRegisterForm from "@/components/SupplierRegisterForm";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Supplier Registration",
  description:
    "Apply to become a verified mineral, commodity, or manufacturing supplier for Gulf Minerals.",
};

export default function SupplierRegisterPage() {
  return (
    <>
      <SiteNav />
      <section className="hero" style={{ ...bannerStyle("/images/banners/industrial-smelter.jpg"), padding: "44px 0 38px" }}>
        <div className="container">
          <div className="eyebrow">Global Supply Network</div>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginBottom: 10 }}>
            Supplier Onboarding &amp; Verification
          </h1>
          <p className="lead">
            Join our vetted network of mineral producers, exporters, and industrial
            manufacturers.
          </p>
        </div>
      </section>
      <main className="container">
        <SupplierRegisterForm />
      </main>
      <Footer />
    </>
  );
}
