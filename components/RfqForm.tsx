"use client";

import { useState, useMemo } from "react";
import { ENQUIRY_TYPES, MAJOR_PRODUCTS } from "@/lib/catalog";

interface RfqFormProps {
  initialProduct?: string;
  user?: {
    name: string;
    email: string;
    company?: string | null;
    phone?: string | null;
  } | null;
}

export default function RfqForm({ initialProduct = "", user }: RfqFormProps) {
  const [product, setProduct] = useState(initialProduct);
  const [enquiryType, setEnquiryType] = useState<string>(ENQUIRY_TYPES[0]);
  const [quantity, setQuantity] = useState("");
  const [destination, setDestination] = useState("");
  const [loadingPort, setLoadingPort] = useState("");
  const [originCountry, setOriginCountry] = useState("");
  const [packaging, setPackaging] = useState("");
  const [requiredDate, setRequiredDate] = useState("");
  const [incoterms, setIncoterms] = useState("FOB");
  const [company, setCompany] = useState(user?.company || "");
  const [contactName, setContactName] = useState(user?.name || "");
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [contactPhone, setContactPhone] = useState(user?.phone || "");
  const [specifications, setSpecifications] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const matchedCommodity = useMemo(() => {
    const q = product.trim().toLowerCase();
    if (!q) return null;
    return MAJOR_PRODUCTS.find((p) => p.name.toLowerCase() === q || q.includes(p.name.toLowerCase()));
  }, [product]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          businessUnit: "Gulf Minerals",
          enquiryType,
          product,
          quantity,
          destination,
          loadingPort,
          originCountry,
          packaging,
          requiredDate,
          incoterms,
          company,
          contactName,
          contactEmail,
          contactPhone,
          specifications,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit quotation request. Please check your entries.");
      } else {
        setSubmittedRef(data.reference);
      }
    } catch {
      setError("Network error while submitting your enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submittedRef) {
    return (
      <div className="form-shell">
        <div className="alert success" style={{ marginTop: 0 }}>
          <strong>Quotation Request Received</strong>
        </div>
        <h2 style={{ marginBottom: 12 }}>Reference: {submittedRef}</h2>
        <p style={{ marginBottom: 20 }}>
          Thank you, {contactName}. Your enquiry for <strong>{product}</strong> ({quantity}) to{" "}
          <strong>{destination}</strong> has been logged with our Dubai trading desk. A confirmation
          has been sent to <strong>{contactEmail}</strong>.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSubmittedRef(null);
              setSpecifications("");
              setMessage("");
            }}
          >
            Submit Another Enquiry
          </button>
          {user ? (
            <a className="btn secondary" href="/dashboard">
              View in Buyer Portal
            </a>
          ) : (
            <a className="btn secondary" href="/">
              Return Home
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className="form-shell" onSubmit={handleSubmit}>
      <div className="eyebrow">Sales &amp; Sourcing Desk</div>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Request a quotation</h1>
      <p style={{ marginBottom: 22 }}>
        Provide your product grade, tonnage or unit count, packing preference, and destination
        port so our team can prepare an accurate quotation.
      </p>

      {error && <div className="alert error">{error}</div>}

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
          <label htmlFor="rfq-enquiry-type">Enquiry type</label>
          <select
            id="rfq-enquiry-type"
            value={enquiryType}
            onChange={(e) => setEnquiryType(e.target.value)}
          >
            {ENQUIRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="rfq-product">Product / commodity *</label>
          <input
            id="rfq-product"
            list="major-commodities"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="e.g. Chromite, Iron Ore, Silica Sand, Urea..."
            required
          />
          <datalist id="major-commodities">
            {MAJOR_PRODUCTS.map((p) => (
              <option key={p.slug} value={p.name} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="rfq-quantity">Quantity / tonnage &amp; packing *</label>
          <input
            id="rfq-quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 5,000 MT in bulk or 1,000 MT in jumbo bags"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-destination">Destination / discharge port *</label>
          <input
            id="rfq-destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Jebel Ali Port, UAE / Qingdao, China"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-loading-port">Preferred loading port (optional)</label>
          <input
            id="rfq-loading-port"
            value={loadingPort}
            onChange={(e) => setLoadingPort(e.target.value)}
            placeholder="e.g. Sohar, Qingdao, or Open"
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-origin">Preferred origin (optional)</label>
          <input
            id="rfq-origin"
            value={originCountry}
            onChange={(e) => setOriginCountry(e.target.value)}
            placeholder="e.g. Oman, China, Any"
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-packaging">Packaging / bulk handling (optional)</label>
          <input
            id="rfq-packaging"
            value={packaging}
            onChange={(e) => setPackaging(e.target.value)}
            placeholder="e.g. Bulk vessel, 1 MT jumbo bags, 50 kg bags"
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-date">Target delivery window</label>
          <input
            id="rfq-date"
            type="date"
            value={requiredDate}
            onChange={(e) => setRequiredDate(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-incoterms">Preferred Incoterms</label>
          <select
            id="rfq-incoterms"
            value={incoterms}
            onChange={(e) => setIncoterms(e.target.value)}
          >
            <option value="FOB">FOB (Free On Board)</option>
            <option value="CIF">CIF (Cost, Insurance &amp; Freight)</option>
            <option value="CFR">CFR (Cost &amp; Freight)</option>
            <option value="EXW">EXW (Ex Works)</option>
            <option value="DAP">DAP (Delivered at Place)</option>
            <option value="To be discussed">To be discussed</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="rfq-company">Company name</label>
          <input
            id="rfq-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Your organization"
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-name">Contact name *</label>
          <input
            id="rfq-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-email">Business email *</label>
          <input
            id="rfq-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="rfq-phone">Phone / WhatsApp</label>
          <input
            id="rfq-phone"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+971 ..."
          />
        </div>
      </div>

      {matchedCommodity && (
        <div className="alert info">
          <strong>{matchedCommodity.name} specification guide:</strong>{" "}
          {matchedCommodity.specPrompt}
        </div>
      )}

      <div className="field">
        <label htmlFor="rfq-specs">Technical specifications / grade / size / packaging *</label>
        <textarea
          id="rfq-specs"
          value={specifications}
          onChange={(e) => setSpecifications(e.target.value)}
          placeholder="Include grade, chemical purity %, particle/lump size, packaging, or product link/model number for China sourcing..."
          required
        />
      </div>

      <div className="field">
        <label htmlFor="rfq-message">Additional commercial notes</label>
        <textarea
          id="rfq-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Inspection requirements (e.g. SGS), payment terms, or recurring monthly volume..."
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginTop: 18 }}>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Submitting enquiry..." : "Submit Quotation Request"}
        </button>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          Submitting authorizes our trading team to contact you regarding this enquiry.
        </span>
      </div>
    </form>
  );
}
