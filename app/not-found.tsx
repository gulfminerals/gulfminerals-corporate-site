import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main className="container section" style={{ textAlign: "center", padding: "88px 24px" }}>
        <div className="eyebrow">404 — Page Not Found</div>
        <h1 style={{ fontSize: 38, marginBottom: 12 }}>The requested page could not be found.</h1>
        <p style={{ maxWidth: 520, margin: "0 auto 24px" }}>
          Return to the Gulf Minerals homepage, browse our commodity portfolio, or submit a
          quotation request.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a className="btn" href="/">
            Return Home
          </a>
          <a className="btn secondary" href="/rfq">
            Request a Quotation
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
