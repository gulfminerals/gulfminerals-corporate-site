"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export interface StaffOption {
  id: string;
  name: string;
  role: string;
}

export interface AdminRfq {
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
  message: string | null;
  status: string;
  quotedAmount: string | null;
  currency: string | null;
  internalNotes: string | null;
  assignedToId: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  company: string | null;
  createdAt: string;
}

export interface AdminReply {
  id: string;
  author: string;
  message: string;
  internal: boolean;
  createdAt: string;
}

export interface AdminTicket {
  id: string;
  reference: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  priority: string;
  assignedToId: string | null;
  contactName: string;
  contactEmail: string;
  createdAt: string;
  replies: AdminReply[];
}

export interface AdminSupplier {
  id: string;
  reference: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  country: string;
  productsOffered: string;
  originPorts: string | null;
  capacityNotes: string | null;
  status: string;
  reviewNotes: string | null;
  reviewedBy: string | null;
  createdAt: string;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  formula: string;
  category: string;
  forms: string;
  packagingOptions: string;
  moq: string;
  isActive: boolean;
  specifications: {
    id: string;
    parameter: string;
    illustrativeRange: string;
    unit: string | null;
    dataSource: string;
    notes: string | null;
  }[];
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  product: string;
  quantity: string;
  dischargePort: string;
  vesselOrCarrier: string | null;
  trackingNumber: string | null;
  etaDate: string | null;
  status: string;
  createdAt: string;
}

export interface AdminDoc {
  id: string;
  title: string;
  docType: string;
  fileName: string;
  sizeBytes: number;
  uploadedBy: string;
  isPublic: boolean;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  company: string | null;
  role: string;
  createdAt: string;
}

export interface AuditRow {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
}

interface Props {
  currentUser: { id: string; name: string; role: string };
  staffList: StaffOption[];
  rfqs: AdminRfq[];
  tickets: AdminTicket[];
  suppliers: AdminSupplier[];
  products: AdminProduct[];
  orders: AdminOrder[];
  documents: AdminDoc[];
  users: AdminUserRow[];
  auditLogs: AuditRow[];
}

const RFQ_STATUSES = ["NEW", "QUALIFIED", "QUOTED", "NEGOTIATION", "WON", "LOST"] as const;
const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED", "CLOSED"] as const;
const TICKET_PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;
const SUPPLIER_STATUSES = ["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED"] as const;
const ORDER_STATUSES = [
  "CONFIRMED",
  "SOURCING",
  "LOADING",
  "IN_TRANSIT",
  "CUSTOMS_CLEARANCE",
  "DELIVERED",
  "CANCELLED",
] as const;
const USER_ROLES = ["ADMIN", "SALES", "SUPPORT", "CUSTOMER"] as const;

export default function AdminConsoleClient({
  currentUser,
  staffList,
  rfqs,
  tickets,
  suppliers,
  products,
  orders,
  documents,
  users,
  auditLogs,
}: Props) {
  const router = useRouter();
  const isAdmin = currentUser.role === "ADMIN";
  const [tab, setTab] = useState<
    "rfqs" | "orders" | "suppliers" | "tickets" | "cms" | "documents" | "analytics" | "users" | "audit"
  >("rfqs");

  // RFQs
  const [rfqQuery, setRfqQuery] = useState("");
  const [rfqFilter, setRfqFilter] = useState("ALL");
  const [selectedRfq, setSelectedRfq] = useState<AdminRfq | null>(rfqs[0] || null);
  const [rfqStatus, setRfqStatus] = useState(rfqs[0]?.status || "NEW");
  const [rfqAmount, setRfqAmount] = useState(rfqs[0]?.quotedAmount || "");
  const [rfqCurrency, setRfqCurrency] = useState(rfqs[0]?.currency || "USD");
  const [rfqNotes, setRfqNotes] = useState(rfqs[0]?.internalNotes || "");
  const [rfqAssignee, setRfqAssignee] = useState(rfqs[0]?.assignedToId || "");
  const [rfqSaving, setRfqSaving] = useState(false);
  const [rfqMsg, setRfqMsg] = useState<string | null>(null);

  // Tickets
  const [ticketQuery, setTicketQuery] = useState("");
  const [ticketFilter, setTicketFilter] = useState("ALL");
  const [selectedTicket, setSelectedTicket] = useState<AdminTicket | null>(tickets[0] || null);
  const [ticketStatus, setTicketStatus] = useState(tickets[0]?.status || "OPEN");
  const [ticketPriority, setTicketPriority] = useState(tickets[0]?.priority || "NORMAL");
  const [ticketAssignee, setTicketAssignee] = useState(tickets[0]?.assignedToId || "");
  const [ticketSaving, setTicketSaving] = useState(false);
  const [ticketReply, setTicketReply] = useState("");
  const [replyInternal, setReplyInternal] = useState(false);
  const [ticketMsg, setTicketMsg] = useState<string | null>(null);

  // Suppliers
  const [selectedSupplier, setSelectedSupplier] = useState<AdminSupplier | null>(suppliers[0] || null);
  const [suppStatus, setSuppStatus] = useState(suppliers[0]?.status || "PENDING");
  const [suppNotes, setSuppNotes] = useState(suppliers[0]?.reviewNotes || "");
  const [suppMsg, setSuppMsg] = useState<string | null>(null);

  // Orders
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(orders[0] || null);
  const [ordStatus, setOrdStatus] = useState(orders[0]?.status || "CONFIRMED");
  const [ordVessel, setOrdVessel] = useState(orders[0]?.vesselOrCarrier || "");
  const [ordTracking, setOrdTracking] = useState(orders[0]?.trackingNumber || "");
  const [ordEta, setOrdEta] = useState(orders[0]?.etaDate || "");
  const [ordLocation, setOrdLocation] = useState("");
  const [ordNotes, setOrdNotes] = useState("");
  const [ordMsg, setOrdMsg] = useState<string | null>(null);

  // Product Specs CMS
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(products[0] || null);
  const [specParam, setSpecParam] = useState("");
  const [specRange, setSpecRange] = useState("");
  const [specUnit, setSpecUnit] = useState("");
  const [specSource, setSpecSource] = useState("ILLUSTRATIVE_EXAMPLE");
  const [specNotes, setSpecNotes] = useState("");
  const [cmsMsg, setCmsMsg] = useState<string | null>(null);

  // Documents
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState("TECHNICAL_SPEC");
  const [docPublic, setDocPublic] = useState(false);
  const [docProductId, setDocProductId] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docMsg, setDocMsg] = useState<string | null>(null);

  const [userMsg, setUserMsg] = useState<string | null>(null);

  const staffNameMap = useMemo(() => {
    const m = new Map<string, string>();
    staffList.forEach((s) => m.set(s.id, s.name));
    return m;
  }, [staffList]);

  const filteredRfqs = useMemo(() => {
    const q = rfqQuery.trim().toLowerCase();
    return rfqs.filter((r) => {
      if (rfqFilter !== "ALL" && r.status !== rfqFilter) return false;
      if (!q) return true;
      return (
        r.reference.toLowerCase().includes(q) ||
        r.product.toLowerCase().includes(q) ||
        r.contactName.toLowerCase().includes(q) ||
        r.contactEmail.toLowerCase().includes(q) ||
        (r.company || "").toLowerCase().includes(q)
      );
    });
  }, [rfqs, rfqQuery, rfqFilter]);

  const filteredTickets = useMemo(() => {
    const q = ticketQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (ticketFilter !== "ALL" && t.status !== ticketFilter) return false;
      if (!q) return true;
      return (
        t.reference.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.contactName.toLowerCase().includes(q)
      );
    });
  }, [tickets, ticketQuery, ticketFilter]);

  const analytics = useMemo(() => {
    const byStatus: Record<string, number> = {};
    const byProduct: Record<string, number> = {};
    for (const r of rfqs) {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
      byProduct[r.product] = (byProduct[r.product] || 0) + 1;
    }
    return { byStatus, byProduct };
  }, [rfqs]);

  function selectRfq(r: AdminRfq) {
    setSelectedRfq(r);
    setRfqStatus(r.status);
    setRfqAmount(r.quotedAmount || "");
    setRfqCurrency(r.currency || "USD");
    setRfqNotes(r.internalNotes || "");
    setRfqAssignee(r.assignedToId || "");
    setRfqMsg(null);
  }

  function selectTicket(t: AdminTicket) {
    setSelectedTicket(t);
    setTicketStatus(t.status);
    setTicketPriority(t.priority);
    setTicketAssignee(t.assignedToId || "");
    setTicketReply("");
    setReplyInternal(false);
    setTicketMsg(null);
  }

  async function saveRfqUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRfq) return;
    setRfqSaving(true);
    setRfqMsg(null);
    const res = await fetch(`/api/admin/rfqs/${selectedRfq.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: rfqStatus,
        quotedAmount: rfqAmount,
        currency: rfqCurrency,
        internalNotes: rfqNotes,
        assignedToId: rfqAssignee || null,
      }),
    });
    const data = await res.json();
    setRfqSaving(false);
    setRfqMsg(res.ok ? "RFQ updated and logged." : data.error || "Update failed.");
    if (res.ok) router.refresh();
  }

  async function convertRfqToOrder() {
    if (!selectedRfq) return;
    setRfqSaving(true);
    setRfqMsg(null);
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rfqId: selectedRfq.id,
        customerEmail: selectedRfq.contactEmail,
        customerName: selectedRfq.contactName,
        company: selectedRfq.company || "",
        product: selectedRfq.product,
        quantity: selectedRfq.quantity,
        totalAmount: selectedRfq.quotedAmount || "",
        currency: selectedRfq.currency || "USD",
        incoterms: selectedRfq.incoterms || "",
        loadingPort: selectedRfq.loadingPort || "",
        dischargePort: selectedRfq.destination,
      }),
    });
    const data = await res.json();
    setRfqSaving(false);
    setRfqMsg(
      res.ok ? `Order ${data.order.orderNumber} created.` : data.error || "Failed to create order."
    );
    if (res.ok) router.refresh();
  }

  async function saveTicketMeta(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket) return;
    setTicketSaving(true);
    const res = await fetch(`/api/admin/tickets/${selectedTicket.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: ticketStatus,
        priority: ticketPriority,
        assignedToId: ticketAssignee || null,
      }),
    });
    const data = await res.json();
    setTicketSaving(false);
    setTicketMsg(res.ok ? "Ticket updated." : data.error || "Failed.");
    if (res.ok) router.refresh();
  }

  async function sendTicketReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket || !ticketReply.trim()) return;
    setTicketSaving(true);
    const res = await fetch(`/api/tickets/${selectedTicket.id}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: ticketReply, internal: replyInternal }),
    });
    const data = await res.json();
    setTicketSaving(false);
    if (res.ok) {
      setTicketReply("");
      setTicketMsg(replyInternal ? "Internal note added." : "Reply sent to customer.");
      router.refresh();
    } else {
      setTicketMsg(data.error || "Failed to post reply.");
    }
  }

  async function saveSupplierReview(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSupplier) return;
    const res = await fetch(`/api/admin/suppliers/${selectedSupplier.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: suppStatus, reviewNotes: suppNotes }),
    });
    const data = await res.json();
    setSuppMsg(res.ok ? "Supplier status updated." : data.error || "Failed.");
    if (res.ok) router.refresh();
  }

  async function saveOrderUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: ordStatus,
        vesselOrCarrier: ordVessel,
        trackingNumber: ordTracking,
        etaDate: ordEta,
        location: ordLocation,
        notes: ordNotes,
      }),
    });
    const data = await res.json();
    setOrdMsg(res.ok ? "Shipment milestone recorded." : data.error || "Failed.");
    if (res.ok) {
      setOrdLocation("");
      setOrdNotes("");
      router.refresh();
    }
  }

  async function addProductSpec(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) return;
    const res = await fetch(`/api/admin/products/${selectedProduct.id}/specs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        parameter: specParam,
        illustrativeRange: specRange,
        unit: specUnit,
        dataSource: specSource,
        notes: specNotes,
      }),
    });
    const data = await res.json();
    setCmsMsg(res.ok ? "Specification parameter added." : data.error || "Failed.");
    if (res.ok) {
      setSpecParam("");
      setSpecRange("");
      setSpecUnit("");
      setSpecNotes("");
      router.refresh();
    }
  }

  async function deleteProductSpec(productId: string, specId: string) {
    const res = await fetch(`/api/admin/products/${productId}/specs?specId=${specId}`, {
      method: "DELETE",
    });
    if (res.ok) router.refresh();
  }

  async function uploadAdminDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append("file", docFile);
    fd.append("title", docTitle || docFile.name);
    fd.append("docType", docType);
    fd.append("isPublic", String(docPublic));
    if (docProductId) fd.append("productId", docProductId);
    const res = await fetch("/api/documents", { method: "POST", body: fd });
    const data = await res.json();
    setDocMsg(res.ok ? "Document uploaded." : data.error || "Upload failed.");
    if (res.ok) {
      setDocTitle("");
      setDocFile(null);
      router.refresh();
    }
  }

  async function updateUserRole(userId: string, role: string) {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    setUserMsg(res.ok ? `Updated ${data.user.email} to ${data.user.role}.` : data.error || "Error");
    if (res.ok) router.refresh();
  }

  function exportRfqsCsv() {
    const header = ["Reference", "Date", "Buyer", "Email", "Company", "Product", "Quantity", "Destination", "Status", "Quoted"];
    const lines = rfqs.map((r) =>
      [
        r.reference,
        r.createdAt,
        r.contactName,
        r.contactEmail,
        r.company || "",
        r.product,
        r.quantity,
        r.destination,
        r.status,
        r.quotedAmount ? `${r.currency || "USD"} ${r.quotedAmount}` : "",
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gulf-minerals-rfqs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const openRfqs = rfqs.filter((r) => ["NEW", "QUALIFIED", "NEGOTIATION"].includes(r.status)).length;
  const openTickets = tickets.filter((t) => ["OPEN", "IN_PROGRESS", "WAITING_CUSTOMER"].includes(t.status)).length;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <div className="eyebrow">Operations Console</div>
        <h1 style={{ fontSize: 34 }}>Gulf Minerals — Trading, CRM &amp; Logistics Desk</h1>
        <p>
          Signed in as <strong>{currentUser.name}</strong> ({currentUser.role})
        </p>
      </div>

      <div className="grid" style={{ marginBottom: 28 }}>
        <div className="card">
          <span className="category-tag">Active RFQs</span>
          <h3 style={{ fontSize: 28 }}>{openRfqs}</h3>
          <p style={{ fontSize: 13 }}>{rfqs.length} total enquiries</p>
        </div>
        <div className="card">
          <span className="category-tag">Orders &amp; Shipments</span>
          <h3 style={{ fontSize: 28 }}>{orders.length}</h3>
          <p style={{ fontSize: 13 }}>Tracked consignments</p>
        </div>
        <div className="card">
          <span className="category-tag">Suppliers</span>
          <h3 style={{ fontSize: 28 }}>{suppliers.length}</h3>
          <p style={{ fontSize: 13 }}>
            {suppliers.filter((s) => s.status === "PENDING").length} pending review
          </p>
        </div>
        <div className="card">
          <span className="category-tag">Open Support Queue</span>
          <h3 style={{ fontSize: 28 }}>{openTickets}</h3>
          <p style={{ fontSize: 13 }}>{tickets.length} total tickets</p>
        </div>
      </div>

      <div className="tabs">
        <button type="button" className={`tab ${tab === "rfqs" ? "active" : ""}`} onClick={() => setTab("rfqs")}>
          RFQ Pipeline ({rfqs.length})
        </button>
        <button type="button" className={`tab ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
          Orders ({orders.length})
        </button>
        <button type="button" className={`tab ${tab === "suppliers" ? "active" : ""}`} onClick={() => setTab("suppliers")}>
          Suppliers ({suppliers.length})
        </button>
        <button type="button" className={`tab ${tab === "tickets" ? "active" : ""}`} onClick={() => setTab("tickets")}>
          Support ({tickets.length})
        </button>
        <button type="button" className={`tab ${tab === "cms" ? "active" : ""}`} onClick={() => setTab("cms")}>
          Catalogue CMS
        </button>
        <button type="button" className={`tab ${tab === "documents" ? "active" : ""}`} onClick={() => setTab("documents")}>
          Documents ({documents.length})
        </button>
        <button type="button" className={`tab ${tab === "analytics" ? "active" : ""}`} onClick={() => setTab("analytics")}>
          Analytics
        </button>
        {isAdmin && (
          <>
            <button type="button" className={`tab ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>
              Users ({users.length})
            </button>
            <button type="button" className={`tab ${tab === "audit" ? "active" : ""}`} onClick={() => setTab("audit")}>
              Audit ({auditLogs.length})
            </button>
          </>
        )}
      </div>

      {tab === "rfqs" && (
        <div style={{ display: "grid", gap: 20 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input
              style={{ flex: "1 1 240px", padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, font: "inherit" }}
              placeholder="Search reference, product, buyer, company..."
              value={rfqQuery}
              onChange={(e) => setRfqQuery(e.target.value)}
            />
            <select
              style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, font: "inherit" }}
              value={rfqFilter}
              onChange={(e) => setRfqFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {RFQ_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="button" className="btn sm secondary" onClick={exportRfqsCsv}>
              Export CSV
            </button>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Buyer</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Destination</th>
                  <th>Assignee</th>
                  <th>Quote</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRfqs.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => selectRfq(r)}
                    style={{ cursor: "pointer", background: selectedRfq?.id === r.id ? "var(--amber-soft)" : undefined }}
                  >
                    <td><strong>{r.reference}</strong></td>
                    <td>{r.contactName}<br /><span style={{ fontSize: 12, color: "var(--muted)" }}>{r.contactEmail}</span></td>
                    <td>{r.product}</td>
                    <td>{r.quantity}</td>
                    <td>{r.destination}</td>
                    <td>{r.assignedToId ? staffNameMap.get(r.assignedToId) || "Assigned" : "Unassigned"}</td>
                    <td>{r.quotedAmount ? `${r.currency || "USD"} ${r.quotedAmount}` : "—"}</td>
                    <td>
                      <span className={`pill ${r.status}`}>{r.status}</span>
                      {r.internalNotes?.includes("[Notification Alert]") && (
                        <div style={{ fontSize: 11, color: "var(--danger-text)", marginTop: 4 }}>
                          Email Alert
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedRfq && (
            <form className="card" onSubmit={saveRfqUpdate}>
              <div className="product-meta">
                <span className="category-tag">Manage RFQ</span>
                <div style={{ display: "flex", gap: 8 }}>
                  <a className="btn sm secondary" href={`/api/rfq/${selectedRfq.id}/pdf`}>
                    Download PDF
                  </a>
                  <button type="button" className="btn sm secondary" onClick={convertRfqToOrder} disabled={rfqSaving}>
                    Convert to Order
                  </button>
                </div>
              </div>
              <h3>{selectedRfq.reference} — {selectedRfq.product}</h3>
              <p style={{ fontSize: 14 }}>
                <strong>Buyer:</strong> {selectedRfq.contactName} ({selectedRfq.contactEmail})
                {selectedRfq.company ? ` • ${selectedRfq.company}` : ""}
                {selectedRfq.contactPhone ? ` • ${selectedRfq.contactPhone}` : ""}
              </p>
              <p style={{ fontSize: 14 }}>
                <strong>Qty:</strong> {selectedRfq.quantity} &bull; <strong>Port:</strong> {selectedRfq.destination} &bull; <strong>Loading:</strong> {selectedRfq.loadingPort || "TBD"} &bull; <strong>Packing:</strong> {selectedRfq.packaging || "TBD"}
              </p>
              <div style={{ padding: 12, background: "var(--surface-muted)", borderRadius: 6, fontSize: 14, whiteSpace: "pre-wrap" }}>
                {selectedRfq.specifications}
              </div>
              {rfqMsg && <div className="alert info">{rfqMsg}</div>}
              <div className="formgrid">
                <div className="field">
                  <label>Lead Status</label>
                  <select value={rfqStatus} onChange={(e) => setRfqStatus(e.target.value)}>
                    {RFQ_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Assign To Staff</label>
                  <select value={rfqAssignee} onChange={(e) => setRfqAssignee(e.target.value)}>
                    <option value="">Unassigned</option>
                    {staffList.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Quoted Amount</label>
                  <input value={rfqAmount} onChange={(e) => setRfqAmount(e.target.value)} placeholder="e.g. 145.00 / MT" />
                </div>
                <div className="field">
                  <label>Currency</label>
                  <select value={rfqCurrency} onChange={(e) => setRfqCurrency(e.target.value)}>
                    <option value="USD">USD</option>
                    <option value="AED">AED</option>
                    <option value="EUR">EUR</option>
                    <option value="CNY">CNY</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Internal Trading Notes</label>
                <textarea value={rfqNotes} onChange={(e) => setRfqNotes(e.target.value)} />
              </div>
              <div>
                <button className="btn sm" type="submit" disabled={rfqSaving}>
                  {rfqSaving ? "Saving..." : "Save RFQ Update"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {tab === "orders" && (
        <div style={{ display: "grid", gap: 20 }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Buyer</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Discharge Port</th>
                  <th>Vessel / Tracking</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => {
                      setSelectedOrder(o);
                      setOrdStatus(o.status);
                      setOrdVessel(o.vesselOrCarrier || "");
                      setOrdTracking(o.trackingNumber || "");
                      setOrdEta(o.etaDate || "");
                      setOrdMsg(null);
                    }}
                    style={{ cursor: "pointer", background: selectedOrder?.id === o.id ? "var(--amber-soft)" : undefined }}
                  >
                    <td><strong>{o.orderNumber}</strong></td>
                    <td>{o.customerName}</td>
                    <td>{o.product}</td>
                    <td>{o.quantity}</td>
                    <td>{o.dischargePort}</td>
                    <td>{o.vesselOrCarrier || "—"} {o.trackingNumber ? `(${o.trackingNumber})` : ""}</td>
                    <td><span className={`pill ${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedOrder && (
            <form className="card" onSubmit={saveOrderUpdate}>
              <h3>Update Shipment — {selectedOrder.orderNumber}</h3>
              {ordMsg && <div className="alert info">{ordMsg}</div>}
              <div className="formgrid">
                <div className="field">
                  <label>Order Status</label>
                  <select value={ordStatus} onChange={(e) => setOrdStatus(e.target.value)}>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Current Location *</label>
                  <input value={ordLocation} onChange={(e) => setOrdLocation(e.target.value)} placeholder="e.g. Sohar Port / Jebel Ali Terminal" required />
                </div>
                <div className="field">
                  <label>Vessel / Carrier</label>
                  <input value={ordVessel} onChange={(e) => setOrdVessel(e.target.value)} />
                </div>
                <div className="field">
                  <label>BL / Tracking Number</label>
                  <input value={ordTracking} onChange={(e) => setOrdTracking(e.target.value)} />
                </div>
                <div className="field">
                  <label>Estimated Arrival (ETA)</label>
                  <input type="date" value={ordEta} onChange={(e) => setOrdEta(e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Milestone Notes</label>
                <input value={ordNotes} onChange={(e) => setOrdNotes(e.target.value)} placeholder="Customs cleared, vessel departed..." />
              </div>
              <button className="btn sm" type="submit">Record Shipment Milestone</button>
            </form>
          )}
        </div>
      )}

      {tab === "suppliers" && (
        <div style={{ display: "grid", gap: 20 }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Company</th>
                  <th>Country</th>
                  <th>Products Offered</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => {
                      setSelectedSupplier(s);
                      setSuppStatus(s.status);
                      setSuppNotes(s.reviewNotes || "");
                      setSuppMsg(null);
                    }}
                    style={{ cursor: "pointer", background: selectedSupplier?.id === s.id ? "var(--amber-soft)" : undefined }}
                  >
                    <td><strong>{s.reference}</strong></td>
                    <td>{s.companyName}<br /><span style={{ fontSize: 12, color: "var(--muted)" }}>{s.contactEmail}</span></td>
                    <td>{s.country}</td>
                    <td>{s.productsOffered}</td>
                    <td><span className={`pill ${s.status}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedSupplier && (
            <form className="card" onSubmit={saveSupplierReview}>
              <h3>Review Supplier — {selectedSupplier.companyName}</h3>
              <p style={{ fontSize: 14 }}>
                <strong>Contact:</strong> {selectedSupplier.contactName} ({selectedSupplier.contactEmail}) &bull; <strong>Ports:</strong> {selectedSupplier.originPorts || "N/A"}
              </p>
              {selectedSupplier.capacityNotes && <p style={{ fontSize: 14 }}>{selectedSupplier.capacityNotes}</p>}
              {suppMsg && <div className="alert info">{suppMsg}</div>}
              <div className="field">
                <label>Review Status</label>
                <select value={suppStatus} onChange={(e) => setSuppStatus(e.target.value)}>
                  {SUPPLIER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Review Notes</label>
                <textarea value={suppNotes} onChange={(e) => setSuppNotes(e.target.value)} />
              </div>
              <button className="btn sm" type="submit">Save Supplier Decision</button>
            </form>
          )}
        </div>
      )}

      {tab === "tickets" && (
        <div style={{ display: "grid", gap: 20 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input
              style={{ flex: "1 1 240px", padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, font: "inherit" }}
              placeholder="Search reference, subject, customer..."
              value={ticketQuery}
              onChange={(e) => setTicketQuery(e.target.value)}
            />
            <select
              style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, font: "inherit" }}
              value={ticketFilter}
              onChange={(e) => setTicketFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {TICKET_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Assignee</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => selectTicket(t)}
                    style={{ cursor: "pointer", background: selectedTicket?.id === t.id ? "var(--amber-soft)" : undefined }}
                  >
                    <td><strong>{t.reference}</strong></td>
                    <td>{t.contactName}<br /><span style={{ fontSize: 12, color: "var(--muted)" }}>{t.contactEmail}</span></td>
                    <td>{t.subject}</td>
                    <td>{t.assignedToId ? staffNameMap.get(t.assignedToId) || "Assigned" : "Unassigned"}</td>
                    <td><span className={`pill ${t.priority}`}>{t.priority}</span></td>
                    <td><span className={`pill ${t.status}`}>{t.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedTicket && (
            <div className="card">
              <h3>{selectedTicket.reference} — {selectedTicket.subject}</h3>
              <div style={{ padding: 12, background: "var(--surface-muted)", borderRadius: 6, fontSize: 14, whiteSpace: "pre-wrap" }}>
                {selectedTicket.message}
              </div>
              {ticketMsg && <div className="alert info">{ticketMsg}</div>}
              <form onSubmit={saveTicketMeta} className="formgrid" style={{ alignItems: "end" }}>
                <div className="field">
                  <label>Status</label>
                  <select value={ticketStatus} onChange={(e) => setTicketStatus(e.target.value)}>
                    {TICKET_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Priority</label>
                  <select value={ticketPriority} onChange={(e) => setTicketPriority(e.target.value)}>
                    {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Assign To</label>
                  <select value={ticketAssignee} onChange={(e) => setTicketAssignee(e.target.value)}>
                    <option value="">Unassigned</option>
                    {staffList.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
                  </select>
                </div>
                <div>
                  <button className="btn sm secondary" type="submit" disabled={ticketSaving}>Update Ticket</button>
                </div>
              </form>

              {selectedTicket.replies.map((rep) => (
                <div key={rep.id} style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: rep.internal ? "var(--amber-soft)" : "#FFF", fontSize: 13 }}>
                  <strong>{rep.author} {rep.internal ? "(Internal)" : ""}</strong> — {new Date(rep.createdAt).toLocaleString()}
                  <p style={{ color: "var(--ink)" }}>{rep.message}</p>
                </div>
              ))}

              <form onSubmit={sendTicketReply}>
                <div className="field">
                  <label>Reply / Note</label>
                  <textarea value={ticketReply} onChange={(e) => setTicketReply(e.target.value)} required />
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 10 }}>
                  <input type="checkbox" checked={replyInternal} onChange={(e) => setReplyInternal(e.target.checked)} />
                  Internal staff note only
                </label>
                <button className="btn sm" type="submit" disabled={ticketSaving}>Post Reply</button>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === "cms" && (
        <div style={{ display: "grid", gap: 20 }}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Commodity</th>
                  <th>Formula</th>
                  <th>Category</th>
                  <th>Specs Count</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => { setSelectedProduct(p); setCmsMsg(null); }}
                    style={{ cursor: "pointer", background: selectedProduct?.id === p.id ? "var(--amber-soft)" : undefined }}
                  >
                    <td><strong>{p.name}</strong></td>
                    <td>{p.formula}</td>
                    <td>{p.category}</td>
                    <td>{p.specifications.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedProduct && (
            <div className="card">
              <h3>Specification Database — {selectedProduct.name}</h3>
              {cmsMsg && <div className="alert info">{cmsMsg}</div>}
              <div className="table-wrap" style={{ marginBottom: 16 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Range</th>
                      <th>Unit</th>
                      <th>Source</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProduct.specifications.map((sp) => (
                      <tr key={sp.id}>
                        <td><strong>{sp.parameter}</strong></td>
                        <td>{sp.illustrativeRange}</td>
                        <td>{sp.unit || "—"}</td>
                        <td><span className="pill">{sp.dataSource}</span></td>
                        <td>
                          <button type="button" className="btn sm secondary" onClick={() => deleteProductSpec(selectedProduct.id, sp.id)}>
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form onSubmit={addProductSpec}>
                <strong style={{ fontSize: 14 }}>Add Specification Parameter</strong>
                <div className="formgrid">
                  <div className="field">
                    <label>Parameter *</label>
                    <input value={specParam} onChange={(e) => setSpecParam(e.target.value)} placeholder="e.g. Cr2O3 Content" required />
                  </div>
                  <div className="field">
                    <label>Range / Value *</label>
                    <input value={specRange} onChange={(e) => setSpecRange(e.target.value)} placeholder="e.g. 42% min" required />
                  </div>
                  <div className="field">
                    <label>Unit</label>
                    <input value={specUnit} onChange={(e) => setSpecUnit(e.target.value)} placeholder="%, mm, mesh" />
                  </div>
                  <div className="field">
                    <label>Data Source</label>
                    <select value={specSource} onChange={(e) => setSpecSource(e.target.value)}>
                      <option value="ILLUSTRATIVE_EXAMPLE">Illustrative Example</option>
                      <option value="VERIFIED_SUPPLIER">Verified Supplier Data</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Notes</label>
                  <input value={specNotes} onChange={(e) => setSpecNotes(e.target.value)} />
                </div>
                <button className="btn sm" type="submit">Add Parameter</button>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === "documents" && (
        <div style={{ display: "grid", gap: 20 }}>
          <form className="card" onSubmit={uploadAdminDoc} style={{ maxWidth: 640 }}>
            <h3>Upload Assay Report, COA, or Technical Spec</h3>
            {docMsg && <div className="alert info">{docMsg}</div>}
            <div className="formgrid">
              <div className="field">
                <label>Title</label>
                <input value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="e.g. Silica Sand Typical Spec Sheet" />
              </div>
              <div className="field">
                <label>Document Type</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                  <option value="TECHNICAL_SPEC">Technical Spec</option>
                  <option value="ASSAY_REPORT">Assay Report</option>
                  <option value="COA">COA</option>
                  <option value="PURCHASE_REQUIREMENT">Purchase Requirement</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="field">
                <label>Attach to Commodity (optional)</label>
                <select value={docProductId} onChange={(e) => setDocProductId(e.target.value)}>
                  <option value="">None</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>File *</label>
                <input type="file" onChange={(e) => setDocFile(e.target.files?.[0] || null)} required />
              </div>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 12 }}>
              <input type="checkbox" checked={docPublic} onChange={(e) => setDocPublic(e.target.checked)} />
              Publish on public commodity page
            </label>
            <button className="btn sm" type="submit">Upload Document</button>
          </form>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Uploaded By</th>
                  <th>Visibility</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.title}</strong></td>
                    <td><span className="pill">{d.docType}</span></td>
                    <td>{d.uploadedBy}</td>
                    <td>{d.isPublic ? "Public" : "Private"}</td>
                    <td><a className="btn sm secondary" href={`/api/documents/${d.id}`}>Download</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "analytics" && (
        <div className="grid">
          <div className="card">
            <div className="eyebrow">Pipeline Breakdown</div>
            <h3>RFQs by Status</h3>
            {RFQ_STATUSES.map((st) => (
              <div key={st} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "4px 0", borderBottom: "1px solid var(--line)" }}>
                <span>{st}</span>
                <strong>{analytics.byStatus[st] || 0}</strong>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="eyebrow">Demand Distribution</div>
            <h3>RFQs by Commodity</h3>
            {Object.entries(analytics.byProduct).map(([prod, cnt]) => (
              <div key={prod} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "4px 0", borderBottom: "1px solid var(--line)" }}>
                <span>{prod}</span>
                <strong>{cnt}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && isAdmin && (
        <div style={{ display: "grid", gap: 16 }}>
          {userMsg && <div className="alert info">{userMsg}</div>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.company || "—"}</td>
                    <td>
                      <select
                        value={u.role}
                        disabled={u.id === currentUser.id}
                        onChange={(e) => updateUserRole(u.id, e.target.value)}
                        style={{ padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 6, font: "inherit" }}
                      >
                        {USER_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                      </select>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "audit" && isAdmin && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Entity ID</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                  <td>{log.actor}</td>
                  <td><span className="pill">{log.action}</span></td>
                  <td>{log.entity}</td>
                  <td style={{ fontFamily: "monospace", fontSize: 12 }}>{log.entityId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
