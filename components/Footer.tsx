import BrandMark from "@/components/BrandMark";
import { siteConfig } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <BrandMark size={28} />
              <strong style={{ fontSize: 19, color: "#FFFFFF" }}>{siteConfig.name}</strong>
            </div>
            <p style={{ maxWidth: 340 }}>
              International sourcing and commodity trading across Oman, the United Arab Emirates,
              and China — supplying bulk minerals, industrial commodities, and on-demand imports
              via Dubai to buyers worldwide.
            </p>
          </div>

          <div>
            <h4>Commodities</h4>
            <div className="footer-links">
              <a href="/products/chromite">Chromite</a>
              <a href="/products/iron-ore">Iron Ore</a>
              <a href="/products/manganese-ore">Manganese Ore</a>
              <a href="/products/silica-sand">Silica Sand</a>
              <a href="/products/urea">Urea</a>
              <a href="/products/granular-sulphur">Granular Sulphur</a>
              <a href="/products/other-commodities">Other Commodities</a>
            </div>
          </div>

          <div>
            <h4>Company &amp; Trade</h4>
            <div className="footer-links">
              <a href="/about">About Gulf Minerals</a>
              <a href="/sourcing">Sourcing &amp; Procurement</a>
              <a href="/trading">International Trading</a>
              <a href="/logistics">Logistics &amp; Shipping</a>
              <a href="/quality-assurance">Quality &amp; Documentation</a>
              <a href="/industries">Industries Served</a>
              <a href="/suppliers/register">Supplier Registration</a>
              <a href="/rfq">Request a Quotation</a>
              <a href="/support">Customer Support</a>
              <a href="/contact">Contact</a>
            </div>
          </div>

          <div>
            <h4>Trading Desk</h4>
            <p>{siteConfig.contact.location}</p>
            <p style={{ marginTop: 8 }}>
              <strong style={{ color: "#FFFFFF" }}>{siteConfig.contact.phone}</strong>
            </p>
            <p>
              <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
            </p>
            <p>{siteConfig.contact.website}</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </span>
          <div style={{ display: "flex", gap: 18 }}>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Trade</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
