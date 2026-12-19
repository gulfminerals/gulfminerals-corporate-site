"use client";

import { useState } from "react";
import { TICKET_CATEGORIES } from "@/lib/catalog";

interface SupportFormProps {
  user?: {
    name: string;
    email: string;
  } | null;
}

export default function SupportForm({ user }: SupportFormProps) {
  const [contactName, setContactName] = useState(user?.name || "");
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<string>(TICKET_CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          contactName,
          contactEmail,
          subject,
          category,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create support ticket.");
      } else {
        setReference(data.reference);
      }
    } catch {
      setError("Network error while creating ticket. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (reference) {
    return (
      <div className="form-shell">
        <div className="alert success" style={{ marginTop: 0 }}>
          <strong>Support Ticket Logged</strong>
        </div>
        <h2 style={{ marginBottom: 12 }}>Reference: {reference}</h2>
        <p style={{ marginBottom: 20 }}>
          Your request regarding <strong>{subject}</strong> has been assigned to our support team.
          A confirmation has been sent to <strong>{contactEmail}</strong>.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setReference(null);
              setSubject("");
              setMessage("");
            }}
          >
            Open Another Ticket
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
      <div className="eyebrow">Customer Care</div>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>How can we help?</h1>
      <p style={{ marginBottom: 22 }}>
        Open a support ticket for quotation follow-ups, shipment tracking, or product
        documentation.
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
          <label htmlFor="sup-name">Full name *</label>
          <input
            id="sup-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="sup-email">Email address *</label>
          <input
            id="sup-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="formgrid">
        <div className="field">
          <label htmlFor="sup-subject">Subject *</label>
          <input
            id="sup-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your request"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="sup-category">Category</label>
          <select
            id="sup-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {TICKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="sup-message">Message *</label>
        <textarea
          id="sup-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Include your RFQ reference or shipment details if applicable..."
          required
        />
      </div>

      <button className="btn" type="submit" disabled={loading} style={{ marginTop: 10 }}>
        {loading ? "Submitting..." : "Create Support Ticket"}
      </button>
    </form>
  );
}
