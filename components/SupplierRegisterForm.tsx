"use client";

import { useState } from "react";

export default function SupplierRegisterForm() {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [country, setCountry] = useState("");
  const [productsOffered, setProductsOffered] = useState("");
  const [originPorts, setOriginPorts] = useState("");
  const [capacityNotes, setCapacityNotes] = useState("");
  const [website, setWebsite] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/suppliers/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          contactEmail,
          contactPhone,
          country,
          productsOffered,
          originPorts,
          capacityNotes,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit supplier registration.");
      } else {
        setReference(data.reference);
      }
    } catch {
      setError("Network error while submitting registration.");
    } finally {
      setLoading(false);
    }
  }

  if (reference) {
    return (
      <div className="form-shell">
        <div className="alert success" style={{ marginTop: 0 }}>
          <strong>Supplier Application Logged</strong>
        </div>
        <h2 style={{ marginBottom: 12 }}>Reference: {reference}</h2>
        <p style={{ marginBottom: 20 }}>
          Thank you, {contactName}. Your supplier registration for <strong>{companyName}</strong>{" "}
          has been submitted for compliance and sourcing review.
        </p>
        <a className="btn" href="/">
          Return Home
        </a>
      </div>
    );
  }

  return (
    <form className="form-shell" onSubmit={handleSubmit}>
      <div className="eyebrow">Supplier Network</div>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Supplier Registration</h1>
      <p style={{ marginBottom: 22 }}>
        Producers, exporters, and manufacturers can apply to join the Gulf Minerals verified
        supplier network.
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
          <label htmlFor="supp-company">Company / producer name *</label>
          <input
            id="supp-company"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="supp-country">Country / origin *</label>
          <input
            id="supp-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="e.g. Oman, China, UAE..."
            required
          />
        </div>
        <div className="field">
          <label htmlFor="supp-name">Contact person *</label>
          <input
            id="supp-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="supp-email">Business email *</label>
          <input
            id="supp-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="supp-phone">Phone / WhatsApp</label>
          <input
            id="supp-phone"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="supp-ports">Loading / origin ports</label>
          <input
            id="supp-ports"
            value={originPorts}
            onChange={(e) => setOriginPorts(e.target.value)}
            placeholder="e.g. Sohar, Salalah, Qingdao, Jebel Ali"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="supp-products">Minerals / products supplied *</label>
        <input
          id="supp-products"
          value={productsOffered}
          onChange={(e) => setProductsOffered(e.target.value)}
          placeholder="e.g. Chromite (40-44% Cr2O3), Silica Sand, Granular Sulphur..."
          required
        />
      </div>

      <div className="field">
        <label htmlFor="supp-notes">Specifications, packing &amp; export readiness</label>
        <textarea
          id="supp-notes"
          value={capacityNotes}
          onChange={(e) => setCapacityNotes(e.target.value)}
          placeholder="Share typical grades, packaging capabilities, inspection readiness (SGS/COA), and export terms..."
        />
      </div>

      <button className="btn" type="submit" disabled={loading} style={{ marginTop: 10 }}>
        {loading ? "Submitting..." : "Submit Supplier Application"}
      </button>
    </form>
  );
}
