"use client";

import { useState } from "react";
import { MAJOR_PRODUCTS } from "@/lib/catalog";
import { COUNTRIES } from "@/lib/countries";

const CATALOGUE_NAMES = MAJOR_PRODUCTS.map((p) => p.name);

const GRADE_OPTIONS = [
  "Industrial",
  "Agricultural",
  "Chemical",
  "Food",
  "Specific specification",
  "Not sure",
] as const;

const QUANTITY_RANGES = [
  "Below 25 MT",
  "25–100 MT",
  "100–500 MT",
  "500–1,000 MT",
  "1,000–5,000 MT",
  "Above 5,000 MT",
] as const;

const QUANTITY_UNITS = ["MT", "kg", "FCL Containers", "Units"] as const;

const FREQUENCY_OPTIONS = [
  "One-time purchase",
  "Monthly",
  "Quarterly",
  "Long-term contract",
] as const;

function resolveInitialProduct(initialProduct: string): {
  choice: string;
  custom: string;
} {
  if (!initialProduct) return { choice: CATALOGUE_NAMES[0], custom: "" };
  const exact = CATALOGUE_NAMES.find(
    (n) => n.toLowerCase() === initialProduct.trim().toLowerCase()
  );
  if (exact) return { choice: exact, custom: "" };
  return { choice: "Other", custom: initialProduct };
}

export default function QuoteForm({ initialProduct = "" }: { initialProduct?: string }) {
  const init = resolveInitialProduct(initialProduct);

  const [productChoice, setProductChoice] = useState(init.choice);
  const [customProduct, setCustomProduct] = useState(init.custom);
  const [grade, setGrade] = useState<string>(GRADE_OPTIONS[0]);
  const [customGrade, setCustomGrade] = useState("");
  const [quantityRange, setQuantityRange] = useState<string>(QUANTITY_RANGES[2]);
  const [quantityUnit, setQuantityUnit] = useState<string>(QUANTITY_UNITS[0]);
  const [purchaseFrequency, setPurchaseFrequency] = useState<string>(FREQUENCY_OPTIONS[0]);
  const [destination, setDestination] = useState("United Arab Emirates");
  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    reference: string;
    productName: string;
    quantityText: string;
    customerEmailSent: boolean;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const resolvedProduct =
      productChoice === "Other" ? customProduct.trim() : productChoice;
    if (!resolvedProduct) {
      setError("Please specify the mineral or commodity product required.");
      setLoading(false);
      return;
    }

    const resolvedGrade =
      grade === "Specific specification" && customGrade.trim()
        ? `Specific specification (${customGrade.trim()})`
        : grade;

    const resolvedQuantity =
      quantityUnit === "MT" ? quantityRange : `${quantityRange} (${quantityUnit})`;

    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          source: "simple_quote",
          enquiryType: "Bulk Quotation",
          product: resolvedProduct,
          grade: resolvedGrade,
          quantity: resolvedQuantity,
          purchaseFrequency,
          destination,
          company,
          contactName,
          contactEmail,
          message,
          specifications: message || `${resolvedProduct} — ${resolvedGrade}`,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check all required fields and try again.");
      } else {
        setConfirmation({
          reference: data.reference,
          productName: resolvedProduct,
          quantityText: resolvedQuantity,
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
          Thank you, {contactName}. Your enquiry for{" "}
          <strong>{confirmation.productName}</strong> ({confirmation.quantityText}) to{" "}
          <strong>{destination}</strong> has been saved and assigned reference{" "}
          <strong>{confirmation.reference}</strong>.
        </p>
        <p style={{ marginBottom: 22, fontSize: 14 }}>
          {confirmation.customerEmailSent
            ? `An acknowledgement email has been sent to ${contactEmail}. Our sales team will review your requirements and follow up directly.`
            : "Your enquiry is recorded in our system. Our Gulf Minerals sales team will follow up with you directly using your contact details."}
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setConfirmation(null);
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
      <div className="eyebrow">Simple Buyer Enquiry</div>
      <h2 style={{ fontSize: 28, marginBottom: 8 }}>Request a Quote</h2>
      <p style={{ marginBottom: 20 }}>
        Tell us what mineral product you need. Our sales team will contact you.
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
          <label htmlFor="quote-product">1. Product required *</label>
          <select
            id="quote-product"
            value={productChoice}
            onChange={(e) => setProductChoice(e.target.value)}
            required
          >
            {CATALOGUE_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="quote-grade">2. Required grade / specification *</label>
          <select
            id="quote-grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            required
          >
            {GRADE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {productChoice === "Other" && (
          <div className="field">
            <label htmlFor="quote-custom-product">Specify product *</label>
            <input
              id="quote-custom-product"
              value={customProduct}
              onChange={(e) => setCustomProduct(e.target.value)}
              placeholder="Enter mineral or commodity name"
              required
            />
          </div>
        )}

        {grade === "Specific specification" && (
          <div className="field">
            <label htmlFor="quote-custom-grade">Target specification (optional)</label>
            <input
              id="quote-custom-grade"
              value={customGrade}
              onChange={(e) => setCustomGrade(e.target.value)}
              placeholder="e.g. 42% Cr2O3 min, 0-10mm"
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="quote-quantity">3. Required quantity *</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 110px", gap: 8 }}>
            <select
              id="quote-quantity"
              value={quantityRange}
              onChange={(e) => setQuantityRange(e.target.value)}
              required
            >
              {QUANTITY_RANGES.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
            <select
              aria-label="Quantity unit"
              value={quantityUnit}
              onChange={(e) => setQuantityUnit(e.target.value)}
            >
              {QUANTITY_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="quote-frequency">4. Purchase frequency *</label>
          <select
            id="quote-frequency"
            value={purchaseFrequency}
            onChange={(e) => setPurchaseFrequency(e.target.value)}
            required
          >
            {FREQUENCY_OPTIONS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="quote-destination">5. Delivery destination *</label>
          <input
            id="quote-destination"
            list="quote-countries"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Search or select country..."
            required
          />
          <datalist id="quote-countries">
            {COUNTRIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label htmlFor="quote-company">6. Company name</label>
          <input
            id="quote-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Your company"
          />
        </div>

        <div className="field">
          <label htmlFor="quote-name">7. Contact person *</label>
          <input
            id="quote-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="quote-email">8. Business email *</label>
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
        <label htmlFor="quote-message">Additional message (optional)</label>
        <textarea
          id="quote-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Optional packaging notes, port name, or target specification..."
        />
      </div>

      <button className="btn" type="submit" disabled={loading} style={{ marginTop: 10 }}>
        {loading ? "Submitting..." : "Submit Quote Request"}
      </button>
    </form>
  );
}
