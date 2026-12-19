"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface DashboardRfq {
  id: string;
  reference: string;
  enquiryType: string;
  product: string;
  specifications: string;
  quantity: string;
  destination: string;
  loadingPort: string | null;
  packaging: string | null;
  requiredDate: string | null;
  incoterms: string | null;
  status: string;
  quotedAmount: string | null;
  currency: string | null;
  createdAt: string;
}

export interface DashboardReply {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface DashboardTicket {
  id: string;
  reference: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  priority: string;
  createdAt: string;
  replies: DashboardReply[];
}

export interface DashboardOrder {
  id: string;
  orderNumber: string;
  product: string;
  quantity: string;
  totalAmount: string | null;
  currency: string;
  incoterms: string | null;
  loadingPort: string | null;
  dischargePort: string;
  vesselOrCarrier: string | null;
  trackingNumber: string | null;
  status: string;
  etaDate: string | null;
  createdAt: string;
  events: {
    id: string;
    status: string;
    location: string;
    notes: string | null;
    createdAt: string;
  }[];
}

export interface DashboardDoc {
  id: string;
  title: string;
  docType: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
}

interface Props {
  user: {
    name: string;
    email: string;
    company: string | null;
    phone: string | null;
  };
  rfqs: DashboardRfq[];
  tickets: DashboardTicket[];
  orders: DashboardOrder[];
  documents: DashboardDoc[];
}

export default function CustomerDashboardClient({
  user,
  rfqs,
  tickets,
  orders,
  documents,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"rfqs" | "orders" | "tickets" | "documents" | "profile">("rfqs");
  const [selectedRfqId, setSelectedRfqId] = useState<string | null>(rfqs[0]?.id || null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(tickets[0]?.id || null);

  const [replyText, setReplyText] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState("PURCHASE_REQUIREMENT");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docUploading, setDocUploading] = useState(false);
  const [docMsg, setDocMsg] = useState<string | null>(null);

  const [name, setName] = useState(user.name);
  const [company, setCompany] = useState(user.company || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const selectedRfq = rfqs.find((r) => r.id === selectedRfqId) || null;
  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || null;

  async function handleTicketReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setReplyLoading(true);
    setReplyError(null);
    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReplyError(data.error || "Unable to send reply.");
      } else {
        setReplyText("");
        router.refresh();
      }
    } catch {
      setReplyError("Network error while sending reply.");
    } finally {
      setReplyLoading(false);
    }
  }

  async function handleDocUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!docFile) return;
    setDocUploading(true);
    setDocMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", docFile);
      fd.append("title", docTitle || docFile.name);
      fd.append("docType", docType);
      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setDocMsg(data.error || "Upload failed.");
      } else {
        setDocTitle("");
        setDocFile(null);
        setDocMsg("Document uploaded securely.");
        router.refresh();
      }
    } catch {
      setDocMsg("Network error while uploading document.");
    } finally {
      setDocUploading(false);
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg(data.error || "Failed to update profile.");
      } else {
        setProfileMsg("Profile updated.");
        router.refresh();
      }
    } catch {
      setProfileMsg("Network error while updating profile.");
    } finally {
      setProfileLoading(false);
    }
  }

  const quotedCount = rfqs.filter((r) => r.status === "QUOTED" || r.status === "WON").length;
  const openTickets = tickets.filter((t) => t.status !== "CLOSED" && t.status !== "RESOLVED").length;

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <div className="eyebrow">Buyer Portal</div>
          <h1 style={{ fontSize: 34 }}>Welcome, {user.name}</h1>
          <p>{user.company ? `${user.company} • ${user.email}` : user.email}</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="btn sm" href="/rfq">
            New Quotation Request
          </a>
          <a className="btn sm secondary" href="/support">
            Open Support Ticket
          </a>
        </div>
      </div>

      <div className="grid" style={{ marginBottom: 32 }}>
        <div className="card">
          <span className="category-tag">Total RFQs</span>
          <h3 style={{ fontSize: 30 }}>{rfqs.length}</h3>
        </div>
        <div className="card">
          <span className="category-tag">Quoted / Won</span>
          <h3 style={{ fontSize: 30 }}>{quotedCount}</h3>
        </div>
        <div className="card">
          <span className="category-tag">Active Orders</span>
          <h3 style={{ fontSize: 30 }}>{orders.length}</h3>
        </div>
        <div className="card">
          <span className="category-tag">Open Tickets</span>
          <h3 style={{ fontSize: 30 }}>{openTickets}</h3>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab ${tab === "rfqs" ? "active" : ""}`}
          onClick={() => setTab("rfqs")}
        >
          Quotations &amp; RFQs ({rfqs.length})
        </button>
        <button
          type="button"
          className={`tab ${tab === "orders" ? "active" : ""}`}
          onClick={() => setTab("orders")}
        >
          Orders &amp; Shipments ({orders.length})
        </button>
        <button
          type="button"
          className={`tab ${tab === "tickets" ? "active" : ""}`}
          onClick={() => setTab("tickets")}
        >
          Support Tickets ({tickets.length})
        </button>
        <button
          type="button"
          className={`tab ${tab === "documents" ? "active" : ""}`}
          onClick={() => setTab("documents")}
        >
          Documents ({documents.length})
        </button>
        <button
          type="button"
          className={`tab ${tab === "profile" ? "active" : ""}`}
          onClick={() => setTab("profile")}
        >
          Account Profile
        </button>
      </div>

      {tab === "rfqs" && (
        <div style={{ display: "grid", gap: 20 }}>
          {rfqs.length === 0 ? (
            <div className="card">
              <h3>No quotation requests yet</h3>
              <p>Submit your first RFQ to receive pricing and freight options from our trading desk.</p>
              <div>
                <a className="btn sm" href="/rfq">
                  Request a Quotation
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Destination</th>
                      <th>Quote</th>
                      <th>Status</th>
                      <th>PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rfqs.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setSelectedRfqId(r.id)}
                        style={{
                          cursor: "pointer",
                          background: selectedRfqId === r.id ? "var(--amber-soft)" : undefined,
                        }}
                      >
                        <td>
                          <strong>{r.reference}</strong>
                        </td>
                        <td>{r.product}</td>
                        <td>{r.quantity}</td>
                        <td>{r.destination}</td>
                        <td>
                          {r.quotedAmount
                            ? `${r.currency || "USD"} ${r.quotedAmount}`
                            : "Pending"}
                        </td>
                        <td>
                          <span className={`pill ${r.status}`}>{r.status}</span>
                        </td>
                        <td>
                          <a
                            className="btn sm secondary"
                            href={`/api/rfq/${r.id}/pdf`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            PDF
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedRfq && (
                <div className="card">
                  <div className="product-meta">
                    <span className="category-tag">Selected Enquiry</span>
                    <span className={`pill ${selectedRfq.status}`}>{selectedRfq.status}</span>
                  </div>
                  <h3>
                    {selectedRfq.reference} — {selectedRfq.product}
                  </h3>
                  <p style={{ fontSize: 14 }}>
                    <strong>Type:</strong> {selectedRfq.enquiryType} &bull;{" "}
                    <strong>Quantity:</strong> {selectedRfq.quantity} &bull;{" "}
                    <strong>Destination:</strong> {selectedRfq.destination} &bull;{" "}
                    <strong>Incoterms:</strong> {selectedRfq.incoterms || "N/A"} &bull;{" "}
                    <strong>Target Date:</strong> {selectedRfq.requiredDate || "Flexible"}
                  </p>
                  {selectedRfq.quotedAmount && (
                    <div className="alert success" style={{ margin: "6px 0" }}>
                      <strong>Commercial Offer:</strong> {selectedRfq.currency || "USD"}{" "}
                      {selectedRfq.quotedAmount}
                    </div>
                  )}
                  <div style={{ marginTop: 6 }}>
                    <strong style={{ fontSize: 13 }}>Specifications</strong>
                    <p style={{ fontSize: 14, whiteSpace: "pre-wrap" }}>
                      {selectedRfq.specifications}
                    </p>
                  </div>
                  <div>
                    <a className="btn sm" href={`/api/rfq/${selectedRfq.id}/pdf`}>
                      Download Quotation PDF
                    </a>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === "orders" && (
        <div style={{ display: "grid", gap: 20 }}>
          {orders.length === 0 ? (
            <div className="card">
              <h3>No active orders or shipments</h3>
              <p>Confirmed contracts and shipment tracking milestones will appear here.</p>
            </div>
          ) : (
            orders.map((ord) => (
              <div className="card" key={ord.id}>
                <div className="product-meta">
                  <span className="category-tag">{ord.orderNumber}</span>
                  <span className={`pill ${ord.status}`}>{ord.status}</span>
                </div>
                <h3>
                  {ord.product} ({ord.quantity})
                </h3>
                <p style={{ fontSize: 14 }}>
                  <strong>Discharge Port:</strong> {ord.dischargePort} &bull;{" "}
                  <strong>Loading Port:</strong> {ord.loadingPort || "TBD"} &bull;{" "}
                  <strong>Vessel / Carrier:</strong> {ord.vesselOrCarrier || "Pending"} &bull;{" "}
                  <strong>Tracking:</strong> {ord.trackingNumber || "—"} &bull;{" "}
                  <strong>ETA:</strong> {ord.etaDate || "TBD"}
                </p>
                {ord.events.length > 0 && (
                  <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                    <strong style={{ fontSize: 13 }}>Shipment Milestones</strong>
                    {ord.events.map((ev) => (
                      <div
                        key={ev.id}
                        style={{
                          padding: 10,
                          borderLeft: "3px solid var(--amber)",
                          background: "var(--surface-muted)",
                          fontSize: 13,
                        }}
                      >
                        <strong>{ev.status}</strong> — {ev.location} (
                        {new Date(ev.createdAt).toLocaleString()})
                        {ev.notes && <div style={{ color: "var(--muted)" }}>{ev.notes}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "tickets" && (
        <div style={{ display: "grid", gap: 20 }}>
          {tickets.length === 0 ? (
            <div className="card">
              <h3>No support tickets</h3>
              <p>Need assistance with an order, quotation, or product documentation?</p>
              <div>
                <a className="btn sm" href="/support">
                  Open Support Ticket
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Subject</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((t) => (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTicketId(t.id)}
                        style={{
                          cursor: "pointer",
                          background: selectedTicketId === t.id ? "var(--amber-soft)" : undefined,
                        }}
                      >
                        <td>
                          <strong>{t.reference}</strong>
                        </td>
                        <td>{t.subject}</td>
                        <td>{t.category}</td>
                        <td>
                          <span className={`pill ${t.priority}`}>{t.priority}</span>
                        </td>
                        <td>
                          <span className={`pill ${t.status}`}>{t.status}</span>
                        </td>
                        <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedTicket && (
                <div className="card">
                  <div className="product-meta">
                    <span className="category-tag">{selectedTicket.category}</span>
                    <span className={`pill ${selectedTicket.status}`}>{selectedTicket.status}</span>
                  </div>
                  <h3>
                    {selectedTicket.reference} — {selectedTicket.subject}
                  </h3>
                  <div
                    style={{
                      padding: 14,
                      background: "var(--surface-muted)",
                      borderRadius: 8,
                      fontSize: 14,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {selectedTicket.message}
                  </div>

                  {selectedTicket.replies.length > 0 && (
                    <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                      <strong style={{ fontSize: 13 }}>Conversation</strong>
                      {selectedTicket.replies.map((rep) => (
                        <div
                          key={rep.id}
                          style={{
                            padding: 12,
                            border: "1px solid var(--line)",
                            borderRadius: 8,
                            fontSize: 14,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 12,
                              color: "var(--muted)",
                              marginBottom: 4,
                            }}
                          >
                            <strong>{rep.author}</strong>
                            <span>{new Date(rep.createdAt).toLocaleString()}</span>
                          </div>
                          <p style={{ whiteSpace: "pre-wrap", color: "var(--ink)" }}>
                            {rep.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedTicket.status !== "CLOSED" && (
                    <form onSubmit={handleTicketReply} style={{ marginTop: 12 }}>
                      {replyError && <div className="alert error">{replyError}</div>}
                      <div className="field">
                        <label htmlFor="customer-reply">Add a reply</label>
                        <textarea
                          id="customer-reply"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a follow-up message to our support team..."
                          required
                        />
                      </div>
                      <button className="btn sm" type="submit" disabled={replyLoading}>
                        {replyLoading ? "Sending..." : "Send Reply"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === "documents" && (
        <div style={{ display: "grid", gap: 20 }}>
          <form className="card" onSubmit={handleDocUpload} style={{ maxWidth: 620 }}>
            <h3>Upload Technical Specification or Purchase Requirement</h3>
            <p style={{ fontSize: 14 }}>
              Accepted formats: PDF, PNG, JPG, WEBP, CSV, XLSX, DOCX.
            </p>
            {docMsg && <div className="alert info">{docMsg}</div>}
            <div className="formgrid">
              <div className="field">
                <label>Document Title</label>
                <input
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Chromite Target Assay Spec"
                />
              </div>
              <div className="field">
                <label>Document Type</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                  <option value="PURCHASE_REQUIREMENT">Purchase Requirement</option>
                  <option value="TECHNICAL_SPEC">Technical Specification</option>
                  <option value="ASSAY_REPORT">Assay Report</option>
                  <option value="COA">Certificate of Analysis (COA)</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>File *</label>
              <input
                type="file"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                required
              />
            </div>
            <button className="btn sm" type="submit" disabled={docUploading}>
              {docUploading ? "Uploading..." : "Upload Document"}
            </button>
          </form>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>File</th>
                  <th>Size</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.title}</strong>
                    </td>
                    <td>
                      <span className="pill">{d.docType}</span>
                    </td>
                    <td>{d.fileName}</td>
                    <td>{Math.max(1, Math.round(d.sizeBytes / 1024))} KB</td>
                    <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                    <td>
                      <a className="btn sm secondary" href={`/api/documents/${d.id}`}>
                        Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "profile" && (
        <form className="card" onSubmit={handleProfileSave} style={{ maxWidth: 560 }}>
          <h3>Account Details</h3>
          {profileMsg && <div className="alert info">{profileMsg}</div>}
          <div className="field">
            <label htmlFor="prof-name">Full name</label>
            <input
              id="prof-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
            />
          </div>
          <div className="field">
            <label htmlFor="prof-company">Company</label>
            <input
              id="prof-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="prof-phone">Phone / WhatsApp</label>
            <input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input value={user.email} disabled />
          </div>
          <button className="btn sm" type="submit" disabled={profileLoading}>
            {profileLoading ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </div>
  );
}
