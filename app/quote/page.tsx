import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import QuoteForm from "@/components/QuoteForm";
import { bannerStyle } from "@/lib/config";

export const metadata: Metadata = {
  title: "Request a Quote",
  description:
    "Submit a quick bulk mineral or commodity quotation request to Gulf Minerals without registration.",
};

export default function QuotePage({
  searchParams,
}: {
  searchParams: { product?: string };
}) {
  return (
    <>
      <SiteNav />
      <section
        className="hero"
        style={{ ...bannerStyle("/images/minerals/hero-port.jpg"), padding: "44px 0 38px" }}
      >
        <div className="container">
          <div className="eyebrow">Gulf Minerals — Sales Desk</div>
          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", marginBottom: 10 }}>
            Request a Commodity Quote
          </h1>
          <p className="lead">
            Tell us your product, quantity, and destination. Our trading team will review your
            enquiry and respond directly.
          </p>
        </div>
      </section>
      <main className="container">
        <QuoteForm initialProduct={searchParams.product || ""} />
      </main>
      <Footer />
    </>
  );
}
