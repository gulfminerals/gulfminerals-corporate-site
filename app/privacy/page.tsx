import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import Footer from "@/components/Footer";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.name}.`,
};

export default function PrivacyPage() {
  return (
    <>
      <SiteNav />
      <main className="container section compact" style={{ maxWidth: 820 }}>
        <div className="eyebrow">Legal &amp; Compliance</div>
        <h1 style={{ fontSize: 34, marginBottom: 16 }}>Privacy Policy</h1>
        <p style={{ marginBottom: 16 }}>
          {siteConfig.name} respects the privacy of buyers, suppliers, and visitors using this
          platform. This policy explains what information we collect and how it is used to
          fulfill commodity trading and sourcing enquiries.
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>1. Information We Collect</h3>
        <p>
          When you submit a Request for Quotation (RFQ), open a support ticket, or register a
          buyer account, we collect your name, business email, company name, phone number,
          product specifications, and delivery details.
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>2. How We Use Information</h3>
        <p>
          We use your information solely to prepare commercial quotations, verify supplier
          availability, coordinate sea/road/air freight, respond to support requests, and
          maintain an audit trail of commercial communications.
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>3. Security &amp; Retention</h3>
        <p>
          Access to buyer enquiries and support records is restricted to authorized{" "}
          {siteConfig.name} personnel. Authentication uses salted password hashing and
          HTTP-only signed session cookies.
        </p>

        <h3 style={{ marginTop: 24, marginBottom: 8 }}>4. Contact</h3>
        <p>
          For privacy or data deletion requests, contact us at{" "}
          <a href={`mailto:${siteConfig.contact.email}`} style={{ color: "var(--amber-hover)" }}>
            {siteConfig.contact.email}
          </a>
          .
        </p>
      </main>
      <Footer />
    </>
  );
}
