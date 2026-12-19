"use client";

import { useState } from "react";
import { MAJOR_PRODUCTS } from "@/lib/catalog";

export default function QuoteForm({ initialProduct = "" }: { initialProduct?: string }) {
  const [product, setProduct] = useState(initialProduct);
  const [quantity, setQuantity] = useState("");
  const [destination, setDestination] = useState("");
  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    reference: string;
    customerEmailSent: boolean;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          source: "simple_quote",
          enquiryType: "Bulk Quotation",
          product,
          quantity,
          destination,
          company,
          contactName,
          contactEmail,
          message,
          specifications: message || `${product} — ${quantity} to ${destination}`,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check all required fields and try again.");
      } else {
        setConfirmation({
          reference: data.reference,
          customerEmailSent: Boolean(data.notifications?.customer?.sent),
        });
      }
    } catch {
      setError("Network error while submitting your quote request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (confirmation) {
    return (
      <div className="form-shell" role="status" aria-live="polite">
        <div className="alert success" style={{ marginTop: 0 }}>
          <strong>Quotation Request Received</strong>
        </div>
        <h2 style={{ marginBottom: 12 }}>Reference: {confirmation.reference}</h2>
        <p style={{ marginBottom: 14 }}>
          Thank you, {contactName}. Your enquiry for <strong>{product}</strong> ({quantity}) to{" "}
          <strong>{destination}</strong> has been saved and assigned reference{" "}
          <strong>{confirmation.reference}</strong>.
        </p>
        <p style={{ marginBottom: 22, fontSize: 14 }}>
          {confirmation.customerEmailSent
            ? `An acknowledgement email has been sent to ${contactEmail}. Our sales team will follow up directly.`
            : "Your enquiry is recorded in our system. Our Gulf Minerals sales team will follow up with you directly using your contact details."}
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setConfirmation(null);
              setQuantity("");
              setMessage("");
            }}
          >
            Submit Another Quote
          </button>
          <a className="btn secondary" href="/products">
            Browse Products
          </a>
        </div>
      </div>
    );
  }

  return (
    <form className="form-shell" onSubmit={handleSubmit} noValidate>
      <div className="eyebrow">Commercial Desk</div>
      <h2 style={{ fontSize: 28, marginBottom: 8 }}>Request a Quote</h2>
      <p style={{ marginBottom: 20 }}>
        Share your commodity, tonnage, and destination port. No account registration required.
      </p>

      {error && (
        <div className="alert error" role="alert" aria-live="assertive">
          {error}
        </div>
      )}

      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      <div className="formgrid">
        <div className="field">
          <label htmlFor="quote-product">Product *</label>
          <input
            id="quote-product"
            list="quote-commodities"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="e.g. Chromite, Iron Ore, Silica Sand, Urea..."
            required
          />
          <datalist id="quote-commodities">
            {MAJOR_PRODUCTS.map((p) => (
              <option key={p.slug} value={p.name} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="quote-quantity">Quantity *</label>
          <input
            id="quote-quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 5,000 MT"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="quote-destination">Destination *</label>
          <input
            id="quote-destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Jebel Ali Port, UAE"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="quote-company">Company name</label>
          <input
            id="quote-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Your company"
          />
        </div>

        <div className="field">
          <label htmlFor="quote-name">Contact name *</label>
          <input
            id="quote-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="quote-email">Email *</label>
          <input
            id="quote-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="quote-message">Optional message (grade, sizing, packing, delivery window)</label>
        <textarea
          id="quote-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Optional target grade, packaging, Incoterms, or delivery timeframe..."
        />
      </div>

      <button className="btn" type="submit" disabled={loading} style={{ marginTop: 10 }}>
        {loading ? "Submitting..." : "Submit Quote Request"}
      </button>
    </form>
  );
}
